#!/usr/bin/env node
// sync.mjs — 一条命令对接「工作目录里的 deepseek-harness git 仓」与三个输出面，
// 产出「哪些文档/skill 需要改」的更新计划。零依赖，只用 node 内置 + git。
//
// 为什么需要它：本知识库跨线维护的真实成本不在写字，在**定位**——每次上游发版要回答
// 四个问题：①仓在哪 ②基线是哪一版 ③这一段的哪些面真的变了 ④变了之后改哪个文件的哪段。
// 前三个问题纯机械，人工每次重复且容易漏（0.2.3-alpha.1 的 `ctx.root` → `ctx[Context.root]`
// 和 primitives 的 `rankByName` 移除，就是人工过一遍时漏掉的两条）。
//
// 设计纪律：
//   1. **按内容认仓，不按目录名**：当前工作区（2027-01-02，远程 Linux）上游仓在
//      `<ws>/repos/deepseek-harness`。判据 = 有 .git 且（package.json name 含 dsh-root，
//      或含闸门文件，或 origin remote URL 含 deepseek-harness——最后一条用于部分克隆
//      工作树空壳时兜底），多个候选非 shallow 优先、tag 多者优先。
//   2. **基线从输出侧读，不从参数猜**：输出仓 `source-analysis/v*` 目录就是「已登记的版本事实」；
//      技能仓 anchor-map 的基线行是「已复核的锚点」。取二者与 git tag 的交集里最高者。
//   3. **判据只看 blob / 真文件**，不看官方指南目录名（目录名 = 变更所属版本，落地常在下一车）。
//   4. **本脚本只读不写**：产出计划文本/JSON，落盘由人（或调用它的 agent）决定。
//
// 用法：
//   node sync.mjs                          # 全自动：找仓 → 定基线/目标 → 出计划
//   node sync.mjs --check                  # CI 用：有缺口或有关键面变化 → exit 2
//   node sync.mjs --json                   # 机器可读
//   node sync.mjs --baseline dsh-v0.2.2-rc.5 --target dsh-v0.2.3-alpha.2   # 回放指定区间
//   node sync.mjs --repo <path> --workspace <path> --out plan.md
//
// 自证：加完/改完一个 surface，用 `--baseline <已知有变化的老 tag> --target <新 tag>` 回放，
//       它必须在那个区间报红——否则这条探针是死的。

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { factsForCar, renderFacts } from './facts-render.mjs'

/* ──────────────────────────── 基础设施 ──────────────────────────── */

const argv = process.argv.slice(2)
const arg = (name, fallback) => {
  const i = argv.indexOf(`--${name}`)
  return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : fallback
}
const flag = (name) => argv.includes(`--${name}`)

const FAILS = []
const fail = (msg) => FAILS.push(msg)

const git = (repo, ...args) => {
  const res = spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (res.error) return { ok: false, error: String(res.error.message ?? res.error) }
  return { ok: res.status === 0, out: res.stdout ?? '', code: res.status }
}
const blob = (repo, tag, p) => {
  const r = git(repo, 'rev-parse', '-q', '--verify', `${tag}:${p}`)
  return r.ok ? r.out.trim() : undefined
}
const show = (repo, tag, p) => {
  const r = git(repo, 'show', `${tag}:${p}`)
  return r.ok ? r.out : undefined
}
const lsTree = (repo, tag, p) => {
  const r = git(repo, 'ls-tree', '-r', '--name-only', tag, '--', p)
  return r.ok ? r.out.split('\n').filter(Boolean) : []
}

/* semver：支持 x.y.z(-prerelease)；无 prerelease 的版本高于任何 prerelease */
const parseVer = (v) => {
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-(.+))?$/.exec(v.trim())
  if (m === null) return undefined
  return { core: [Number(m[1]), Number(m[2]), Number(m[3])], pre: m[4] === undefined ? [] : m[4].split('.') }
}
const cmpVer = (a, b) => {
  for (let i = 0; i < 3; i += 1) if (a.core[i] !== b.core[i]) return a.core[i] - b.core[i]
  if (a.pre.length === 0 && b.pre.length === 0) return 0
  if (a.pre.length === 0) return 1
  if (b.pre.length === 0) return -1
  const n = Math.max(a.pre.length, b.pre.length)
  for (let i = 0; i < n; i += 1) {
    const x = a.pre[i]
    const y = b.pre[i]
    if (x === undefined) return -1
    if (y === undefined) return 1
    const nx = /^\d+$/.test(x)
    const ny = /^\d+$/.test(y)
    if (nx && ny) {
      if (Number(x) !== Number(y)) return Number(x) - Number(y)
    } else if (x !== y) return x < y ? -1 : 1
  }
  return 0
}
const tagToVer = (tag) => tag.replace(/^dsh-v/, '')

/* ─────────────────────── ① 找 harness git 仓 ─────────────────────── */

const isHarnessRepo = (dir) => {
  if (!fs.existsSync(path.join(dir, '.git'))) return false
  const pkgPath = path.join(dir, 'package.json')
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
      if (typeof pkg.name === 'string' && pkg.name.includes('dsh-root')) return true
    } catch { /* 坏 package.json：继续用文件判据 */ }
  }
  // 工作树可能是老版本（闸门文件路径存在即认）
  if (fs.existsSync(path.join(dir, 'packages', 'boot', 'app-boot', 'src', 'plugin-compatibility.ts'))) return true
  // 工作树可能是空壳（blob:none / depth=1 部分克隆，或未 checkout）：文件判据失效，
  // 降级用 remote URL——origin 指向 deepseek-harness 即认。
  // 2027-01-02 实测：远程工作区 repos/deepseek-harness 是 blob:none + shallow
  // 部分克隆、工作树为空，只有 remote URL 判据能认出它。
  const remote = git(dir, 'remote', 'get-url', 'origin')
  if (remote.ok && remote.out.includes('deepseek-harness')) return true
  return false
}

const walkDirs = (root, maxDepth) => {
  const found = []
  const skip = new Set(['node_modules', '.git', 'dist', 'lib', 'out', '.next', 'target', '__pycache__', '.venv'])
  const go = (dir, depth) => {
    if (depth > maxDepth) return
    let entries
    try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const e of entries) {
      if (!e.isDirectory() || skip.has(e.name)) continue
      found.push(path.join(dir, e.name))
      go(path.join(dir, e.name), depth + 1)
    }
  }
  go(root, 1)
  return found
}

const tagCount = (repo) => {
  const r = git(repo, 'tag', '--list', 'dsh-v*')
  return r.ok ? r.out.split('\n').filter(Boolean).length : 0
}

const discoverRepo = (ws, explicit) => {
  if (explicit !== undefined) {
    const abs = path.resolve(ws, explicit)
    if (!fs.existsSync(abs)) { fail(`--repo 不存在：${abs}`); return undefined }
    return abs
  }
  const candidates = []
  if (isHarnessRepo(ws)) candidates.push(ws)
  for (const d of walkDirs(ws, 4)) if (isHarnessRepo(d)) candidates.push(d)
  const external = process.env.DSH_UPSTREAM_REPO || path.resolve(ws, '..', 'rewrite-agently-external', 'deepseek-harness')
  if (isHarnessRepo(external)) candidates.push(external)
  if (candidates.length === 0) {
    fail('工作目录内找不到 deepseek-harness 的 git 仓（判据：有 .git 且 package.json name 含 dsh-root，或含 packages/boot/app-boot/src/plugin-compatibility.ts）。用 --repo <path> 指定。')
    return undefined
  }
  const isShallow = (dir) => {
    const r = git(dir, 'rev-parse', '--is-shallow-repository')
    return r.ok && r.out.trim() === 'true'
  }
  // 优先级：非 shallow > tag 多 > 浅 > 路径短。
  // **shallow 必须排后**：浅克隆缺 object，会让「这个 blob 在不在历史里」的判断系统性假阴性
  // ——实测 dsh-repo 是 shallow + 缺 0.2.0 线 tag，曾据此误判一个 8/8 命中的快照「不落在任何 tag」。
  const scored = candidates
    .map((dir) => ({ dir, tags: tagCount(dir), shallow: isShallow(dir), external: dir === external, depth: dir.split(path.sep).length }))
    .sort((a, b) => Number(b.external) - Number(a.external) || Number(a.shallow) - Number(b.shallow) || b.tags - a.tags || a.depth - b.depth)
  return scored[0].dir
}

/* ───────────────────── ② 找三个输出面 ───────────────────── */

// 备份/扫描副本会同名，必须排后面——否则会把闸门跑在 .release-backup 上（假绿）。
const BACKUP_MARKERS = ['backup', '_bak', 'review-scan', 'temp-flod', 'purge-test', '副本', 'archive']

const findNamedDir = (ws, name, maxDepth) => {
  const hits = walkDirs(ws, maxDepth).filter((d) => path.basename(d) === name)
  if (hits.length === 0) return undefined
  const scored = hits
    .map((dir) => {
      const segs = dir.slice(ws.length).split(path.sep).filter(Boolean)
      const suspicious = segs.some((s) => BACKUP_MARKERS.some((m) => s.toLowerCase().includes(m)))
      // 正经仓：有 git 或有内容锚（package.json + 至少一个 skill/SKILL.md）
      const real = fs.existsSync(path.join(dir, 'package.json'))
      return { dir, suspicious, real, depth: segs.length }
    })
    .sort((a, b) => Number(a.suspicious) - Number(b.suspicious)
      || Number(b.real) - Number(a.real)
      || a.depth - b.depth
      || a.dir.length - b.dir.length)
  return scored[0].dir
}

const discoverOutputs = (ws) => {
  const skillRepo = findNamedDir(ws, 'dsh-docs-deliverables-skill', 4)
  const docsRepo = findNamedDir(ws, 'dsh-docs-deliverables', 4)
  if (skillRepo === undefined) fail('找不到 dsh-docs-deliverables-skill 仓（技能侧输出面）')
  if (docsRepo === undefined) fail('找不到 dsh-docs-deliverables 仓（数据层输出面）')
  const deployed = path.join(os.homedir(), '.agents', 'skills')
  return {
    skillRepo,
    docsRepo,
    deployed: fs.existsSync(deployed) ? deployed : undefined,
  }
}

/* ───────────── ②b 非 git 快照核对（常见陷阱：源码树不是 git 仓） ─────────────
 * 本工作区同时存在两种「harness 源码」：
 *   - dsh-repo            有 .git、29 个 tag → 唯一能做 tag 间 diff 的
 *   - deepseek-harness    无 .git、无根 package.json、缺 docs/ 与 packages/boot/
 *                         → 部分源码快照，**只能当引用坐标，不能当 diff 基线**
 * 而文档长期把后者写成「MAIN 基线 @0.2.0-rc.2」。所以这里做一个诚实的核对：
 * 拿快照里的文件 hash 去问 git「它到底像哪个 tag」，并找出「任何一个提交里都不存在」的 blob
 * （= 本地手改或来自未拉取的分支）。结论不许猜。
 */

const SNAPSHOT_MARKERS = ['pnpm-workspace.yaml']

const isHarnessSnapshot = (dir) =>
  !fs.existsSync(path.join(dir, '.git'))
  && SNAPSHOT_MARKERS.every((m) => fs.existsSync(path.join(dir, m)))
  && fs.existsSync(path.join(dir, 'packages'))
  && fs.existsSync(path.join(dir, 'vendor'))

const discoverSnapshots = (ws, explicit) => {
  if (explicit === 'off') return []
  if (explicit !== undefined) {
    const abs = path.resolve(ws, explicit)
    return fs.existsSync(abs) ? [abs] : []
  }
  const hits = walkDirs(ws, 4).filter(isHarnessSnapshot)
  return hits.sort((a, b) => a.length - b.length)
}

const hashFile = (abs) => {
  const r = spawnSync('git', ['hash-object', abs], { encoding: 'utf8' })
  return r.status === 0 ? r.stdout.trim() : undefined
}

// 判断某 blob 是否出现在仓库历史里（该路径下）。找不到 = 本地改动或未拉取分支。
const blobInHistory = (repo, blob, p) => {
  const r = spawnSync('git', ['-C', repo, 'log', '--all', '--find-object', blob, '--format=%h', '--', p],
    { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 })
  return r.status === 0 && r.stdout.trim() !== ''
}

const probeSnapshot = (repo, snapDir, tags, versionFromDocs) => {
  const candidates = []
  for (const surface of SURFACES) {
    if (surface.tree !== undefined || surface.paths === undefined) continue
    for (const p of surface.paths) candidates.push(p)
  }
  // 高价值样本优先：闸门/会话格式/设置面/cordis/primitives
  const PRIORITY = ['gate', 'session-format', 'settings', 'cordis-root', 'primitives', 'locale', 'errors']
  const ordered = []
  for (const id of PRIORITY) {
    const s = SURFACES.find((x) => x.id === id)
    if (s?.paths !== undefined) for (const p of s.paths) ordered.push(p)
  }
  for (const p of candidates) if (!ordered.includes(p)) ordered.push(p)

  const readable = []
  for (const p of ordered) {
    const abs = path.join(snapDir, p)
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) continue
    const blob = hashFile(abs)
    if (blob !== undefined) readable.push({ p, abs, blob })
    if (readable.length >= 12) break
  }
  if (readable.length === 0) {
    return { dir: snapDir, sampled: 0, note: '快照里没有任何受监视面的文件可读（可能是极旧版本或裁剪过多）' }
  }

  const scored = []
  for (const tag of tags) {
    let hit = 0
    for (const f of readable) if (blob(repo, tag, f.p) === f.blob) hit += 1
    if (hit > 0) scored.push({ tag, hit })
  }
  scored.sort((a, b) => b.hit - a.hit || cmpVer(parseVer(tagToVer(b.tag)), parseVer(tagToVer(a.tag))))

  // 「任何提交里都不存在」的样本 → 本地改动 / 非上游内容
  const shallow = (() => { const r = git(repo, 'rev-parse', '--is-shallow-repository'); return r.ok && r.out.trim() === 'true' })()
  const unknown = []
  for (const f of readable.slice(0, 5)) {
    if (!blobInHistory(repo, f.blob, f.p)) unknown.push(f.p)
  }

  const claimedTag = versionFromDocs === undefined ? undefined : `dsh-v${versionFromDocs}`
  const claimedTagExists = claimedTag === undefined ? undefined : tags.includes(claimedTag)

  return {
    dir: snapDir,
    sampled: readable.length,
    claimedTagExists,
    repoTags: tags.length,
    best: scored.slice(0, 3),
    exact: scored.length > 0 && scored[0].hit === readable.length ? scored[0].tag : undefined,
    unknown,
    unknownChecked: Math.min(5, readable.length),
    repoShallow: shallow,
    claimedByDocs: versionFromDocs,
    samples: readable.map((f) => f.p),
  }
}

/* ────────────────── ③ 已登记版本（基线） ────────────────── */

// 从技能仓 anchor-map 里读文档声称的 MAIN 基线版本（用来和快照实际内容对账）
const plan_claimedBaseline = (outputs) => {
  if (outputs.skillRepo === undefined) return undefined
  const f = path.join(outputs.skillRepo, 'maintenance', 'skill-anchor-map.yaml')
  if (!fs.existsSync(f)) return undefined
  const text = fs.readFileSync(f, 'utf8')
  const hit = /main:\s*\{[^}]*?version:\s*([0-9][\w.-]*)/.exec(text)
  return hit === null ? undefined : hit[1]
}

const registeredTags = (repo, outputs) => {
  const tags = new Set()
  if (outputs.docsRepo !== undefined) {
    const sa = path.join(outputs.docsRepo, 'source-analysis')
    if (fs.existsSync(sa)) {
      for (const d of fs.readdirSync(sa, { withFileTypes: true })) {
        if (!d.isDirectory() || !/^v\d/.test(d.name)) continue
        const tag = `dsh-${d.name}`
        if (blob(repo, tag, 'package.json') !== undefined) tags.add(tag)
      }
    }
  }
  return [...tags]
}

const allTags = (repo) => {
  const r = git(repo, 'tag', '--list', 'dsh-v*', '--sort=v:refname')
  if (!r.ok) { fail('git tag 读取失败'); return [] }
  return r.out.split('\n').filter(Boolean).filter((t) => parseVer(tagToVer(t)) !== undefined)
}

/* ────────────────── ④ surface 探针表 ──────────────────
 * 每行 = 一个「会喂给输出侧」的宿主面。
 *   paths      : 判据文件（blob 比对）
 *   extract    : 从内容里抽「事实」（可选，用于把 blob 变化翻译成人话）
 *   outputs    : 变化后要改的输出文件 + 该改哪段
 *   severity   : break = 作者面向断裂（必改）；note = 只需刷新锚点/行号；data = 只进数据层
 */

const SURFACES = [
  {
    id: 'gate',
    title: '兼容性闸门 plugin-compatibility.ts',
    paths: ['packages/boot/app-boot/src/plugin-compatibility.ts'],
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/references/host-matrix.yaml', why: 'gate_peer_range_semantics 列 / 新线卡片' },
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/SKILL.md', why: '核心定论（闸门时代与 blob 连续性）' },
      { repo: 'docs', path: 'plugin-framework/v0.2.3-migration.md', why: 'peer 纪律段' },
    ],
    severity: 'break',
  },
  {
    id: 'session-format',
    title: '会话格式版本 SESSION_FORMAT_VERSION',
    paths: ['packages/core/session/src/types.ts'],
    extract: (m) => {
      const v = /SESSION_FORMAT_VERSION\s*=\s*(\d+)/.exec(m.get('packages/core/session/src/types.ts') ?? '')
      return { SESSION_FORMAT_VERSION: v === null ? '?' : v[1] }
    },
    outputs: [
      { repo: 'skill', path: 'skills/dsh-host-internals/references/anchors.md', why: '会话格式锚点' },
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/references/version-delta-ledger.md', why: '卡内证据行' },
    ],
    severity: 'break',
  },
  {
    id: 'errors',
    title: '错误码表 packages/llm/llm/src/error.ts',
    paths: ['packages/llm/llm/src/error.ts'],
    extract: (m) => {
      const text = m.get('packages/llm/llm/src/error.ts') ?? ''
      const codes = new Set()
      for (const line of text.split('\n')) {
        const hit = /^\s{2}([A-Z][A-Z0-9_]{3,}):/.exec(line)
        if (hit !== null) codes.add(hit[1])
      }
      return { codes: [...codes].sort() }
    },
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/references/version-delta-ledger.md', why: '新错误码 → 新卡（按错误码分类的插件必须加分支）' },
    ],
    severity: 'break',
  },
  {
    id: 'seams',
    title: '能力缝表 docs/capability-seams.md',
    paths: ['docs/capability-seams.md'],
    extract: (m) => {
      const text = m.get('docs/capability-seams.md') ?? ''
      const seams = new Set()
      for (const hit of text.matchAll(/\bctx\.((?:connection\.)?[a-z][A-Za-z0-9]*(?:\.[a-zA-Z0-9]+)?)/g)) seams.add(hit[1])
      return { seams: [...seams].sort() }
    },
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/references/host-matrix.yaml', why: 'key_package_names / 新缝卡片' },
      { repo: 'skill', path: 'skills/dsh-host-internals/references/anchors.md', why: '缝表锚点' },
      { repo: 'docs', path: 'plugin-framework/v0.2.3-migration.md', why: '新缝族段（加性/破坏性）' },
    ],
    severity: 'note',
  },
  {
    id: 'slots',
    title: '槽目录 slot-catalog.ts',
    paths: ['packages/extensions/cordis-client-runner/src/client/slot-catalog.ts'],
    extract: (m) => {
      const text = m.get('packages/extensions/cordis-client-runner/src/client/slot-catalog.ts') ?? ''
      const keys = new Set()
      // 条目形状：`key: 'a.b.c',` 紧跟 `kind: 'single'`（4 空格缩进）；另兼容一行式 `'a.b': { kind: …`
      for (const hit of text.matchAll(/^\s{4}key: '([^']+)',\n\s{4}kind: /gm)) keys.add(hit[1])
      for (const hit of text.matchAll(/'([a-z][\w]*(?:\.[\w]+)+)':\s*\{\s*kind:/g)) keys.add(hit[1])
      return { slots: [...keys].sort() }
    },
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/references/version-delta-ledger.md', why: '新槽/改名卡（旧名注入静默失效）' },
      { repo: 'skill', path: 'skills/dsh-plugin-dev/references/family-tab-contract.md', why: '席位拓扑' },
      { repo: 'skill', path: 'skills/dsh-host-internals/references/anchors.md', why: '槽目录路径与行号' },
    ],
    severity: 'break',
  },
  {
    id: 'persistence',
    title: '持久化契约 docs/persistence-catalog.md',
    paths: ['docs/persistence-catalog.md'],
    extract: (m) => {
      const text = m.get('docs/persistence-catalog.md') ?? ''
      const events = new Set()
      for (const hit of text.matchAll(/event:([A-Za-z][\w/.-]*)/g)) events.add(hit[1])
      return { events: [...events].sort() }
    },
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/references/version-delta-ledger.md', why: 'event SHA 重算卡（解析 JSONL 的工具按 SHA 分支）' },
      { repo: 'docs', path: 'plugin-framework/v0.2.3-migration.md', why: '持久化段' },
    ],
    severity: 'break',
  },
  {
    id: 'settings',
    title: '设置面 packages/settings/settings/src/index.ts',
    paths: ['packages/settings/settings/src/index.ts'],
    extract: (m) => {
      const text = m.get('packages/settings/settings/src/index.ts') ?? ''
      const legacyRoot = (text.match(/ctx\.root\b/g) ?? []).length
      const symbolRoot = (text.match(/ctx\[(?:Context\.root|symbols\.root)\]/g) ?? []).length
      return { legacyCtxRootUses: legacyRoot, symbolCtxRootUses: symbolRoot }
    },
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-dev/SKILL.md', why: '§2 设置面速查表 / §3 铁律' },
      { repo: 'skill', path: 'skills/dsh-plugin-dev/references/settings-surface-wiring.md', why: '写路径与 describe 语义' },
      { repo: 'skill', path: 'skills/dsh-plugin-dev/references/three-generation-settings-waist.md', why: '三代 waist' },
    ],
    severity: 'break',
  },
  {
    id: 'plugin-manager-dom',
    title: '插件详情页 DOM 锚（data-plugin-config）',
    paths: [
      'packages/client/ui-plugin-manager/src/client/PluginManagerPage.tsx',
      'packages/client/ui-plugin-manager/src/client/PluginManagerPage.module.css',
    ],
    extract: (m) => {
      const tsx = m.get('packages/client/ui-plugin-manager/src/client/PluginManagerPage.tsx') ?? ''
      const anchors = []
      tsx.split('\n').forEach((line, i) => { if (line.includes('data-plugin-config')) anchors.push(i + 1) })
      return { dataPluginConfigLines: anchors }
    },
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-dev/SKILL.md', why: '§3 调顺序（CSS order 手法）+ 实测锚行号' },
      { repo: 'skill', path: 'skills/dsh-plugin-dev/references/settings-surface-wiring.md', why: '§4 样式全素与容器判定' },
    ],
    severity: 'note',
  },
  {
    id: 'locale',
    title: '语言面（可切语言 + 实发语集）',
    paths: [
      'packages/client/locale/src/locale-settings.ts',
      'scripts/shipped-locales.ts',
      'packages/boot/app-boot/src/package-meta.ts',
    ],
    extract: (m) => ({
      LOCALE_IDS: (/LOCALE_IDS\s*=\s*\[([^\]]*)\]/.exec(m.get('packages/client/locale/src/locale-settings.ts') ?? '') ?? [, '?'])[1].replace(/\s/g, ''),
      SHIPPED_LOCALE_IDS: (/SHIPPED_LOCALE_IDS\s*=\s*\[([^\]]*)\]/.exec(m.get('scripts/shipped-locales.ts') ?? '') ?? [, '?'])[1].replace(/\s/g, ''),
    }),
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-dev/SKILL.md', why: '§5 10 语清单 + 宿主事实（发 8 语 / 可切 2 语）+ 泛语言适配（渲染时判定）' },
      { repo: 'skill', path: 'skills/dsh-plugin-dev/references/locale-rollout-9-lang.md', why: '§0 泛语言适配（运行时语言判定通道）+ 宿主事实段 + package-meta 行号' },
      { repo: 'docs', path: 'plugin-framework/i18n-multilingual-guide.md', why: '§9 实测补充 + §10 泛语言适配' },
    ],
    severity: 'note',
  },
  {
    id: 'primitives',
    title: '客户端 primitives 导出面',
    // ⚠ 路径换代（0.2.3-alpha.3）：包根 src/index.ts 已删，值导出迁 src/client/index.ts。
    // 只监视新路径——旧路径在 ≥alpha.3 上恒缺失，留着会每轮误报「迁址或删除」（假阳性闸比没有闸更坏）。
    paths: ['packages/client/ui-primitives/src/client/index.ts'],
    extract: (m) => {
      const text = m.get('packages/client/ui-primitives/src/client/index.ts') ?? ''
      const names = new Set()
      for (const hit of text.matchAll(/^export (?:type )?\{([^}]+)\}/gm)) {
        for (const raw of hit[1].split(',')) {
          const n = raw.trim().split(/\s+as\s+/).pop()?.trim()
          if (n !== undefined && n !== '') names.add(n)
        }
      }
      return { exports: [...names].sort() }
    },
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/references/version-delta-ledger.md', why: '导出面移除/新增卡（tsc 能过的静默崩溃）' },
      { repo: 'docs', path: 'plugin-framework/v0.2.2-migration.md', why: 'primitives 导出面实测表' },
    ],
    severity: 'break',
  },
  {
    id: 'cordis-root',
    title: 'cordis 根上下文访问方式 ctx.root',
    paths: ['vendor/cordis/src/context.ts'],
    extract: (m) => {
      const text = m.get('vendor/cordis/src/context.ts') ?? ''
      const symbolForm = /\[symbols\.root\]/.test(text) || /static readonly root: unique symbol/.test(text)
      const propForm = /^\s{2}root:\s*this/m.test(text)
      return { form: symbolForm ? (propForm ? 'both' : 'symbol-only (ctx[Context.root])') : (propForm ? 'property (ctx.root)' : '?') }
    },
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/references/version-delta-ledger.md', why: '宿主内部 API 断裂卡（读 ctx.root 的插件静默失效）' },
      { repo: 'skill', path: 'skills/dsh-host-internals/references/anchors.md', why: 'cordis 层锚点' },
    ],
    severity: 'break',
  },
  {
    id: 'engines',
    title: '宿主运行时地板 engines.node',
    paths: ['package.json'],
    extract: (m) => {
      try {
        const pkg = JSON.parse(m.get('package.json') ?? '{}')
        return { node: pkg.engines?.node ?? '?' }
      } catch { return { node: '?' } }
    },
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/references/version-delta-ledger.md', why: 'Node 地板卡（部署/CI 面）' },
      { repo: 'skill', path: 'skills/dsh-plugin-dev/SKILL.md', why: '§7 禁则（别把宿主地板当插件声明面）' },
      { repo: 'docs', path: 'plugin-framework/compatibility-guide.md', why: '接缝速查表' },
    ],
    severity: 'break',
  },
  {
    id: 'layout',
    title: '包结构（packages/**/package.json 清单）',
    tree: 'packages',
    filter: (p) => /^packages\/[^/]+\/package\.json$/.test(p) || /^packages\/[^/]+\/[^/]+\/package\.json$/.test(p),
    extract: (m) => ({ packageManifests: m.get('@tree') ?? [] }),
    outputs: [
      { repo: 'skill', path: 'skills/dsh-host-internals/references/anchors.md', why: '「漂移对照」表（迁址/删除包）' },
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/references/version-delta-ledger.md', why: '包重组迁址卡' },
      { repo: 'skill', path: 'skills/dsh-plugin-dev/SKILL.md', why: '§7 禁则（别 import 内部包路径）' },
    ],
    severity: 'note',
  },
  {
    id: 'guides',
    title: '官方升级指南 docs/upgrade-guide',
    tree: 'docs/upgrade-guide',
    filter: (p) => p.endsWith('guide.md'),
    extract: (m) => ({ guides: m.get('@tree') ?? [] }),
    outputs: [
      { repo: 'skill', path: 'skills/dsh-plugin-peer-adapt/references/version-delta-ledger.md', why: '新指南 = 官方承认的行为变更，逐篇归档成卡' },
      { repo: 'docs', path: 'official-repo/docs/upgrade-guide', why: '官方文档镜像同步（可选，镜像有基线滞后）' },
    ],
    severity: 'note',
  },
  {
    id: 'tool-catalog',
    title: '工具目录 docs/tool-catalog.md',
    paths: ['docs/tool-catalog.md'],
    outputs: [
      { repo: 'docs', path: 'official-repo/docs/tool-catalog.md', why: '工具目录镜像' },
      { repo: 'skill', path: 'skills/dsh-host-internals/references/routing.md', why: '工具注册面起点' },
    ],
    severity: 'data',
  },
  {
    id: 'skill-seam',
    title: '技能缝 packages/skill/skill/src/index.ts',
    paths: ['packages/skill/skill/src/index.ts'],
    outputs: [
      { repo: 'skill', path: 'skills/dsh-host-internals/references/anchors.md', why: 'ctx.skills 注册面' },
    ],
    severity: 'note',
  },
]

/* ──────────── ④b 版本登记面（与「哪个面变了」无关，每个新 tag 必落）────────────
 * 为什么单列：SURFACES 回答「这次变了什么」，但一轮同步里**每登记一个版本都要动**
 * 的台账文件不属于任何单个面——版本断代目录、版本矩阵、迁移总览、接缝速查、
 * 文档目录登记、根 README 索引、锚点台账。此前它们只写在 references/outputs-registry.md
 * 里靠人记，于是 2026-12-16 复查就查出漏登（rc.2 只建了 source-analysis 目录，
 * 版本矩阵与根 README 的「最新版本」指针仍指 rc.1）。现在按目标版本算出来并随计划打印。
 * 占位符：<ver> = 目标版本号（如 0.3.0-rc.3）、<line> = 版本线（如 0.3.0）。
 * 注：模板项用 pathTemplate 而不是 path，D5 闸据此区分「现在就该存在」与「本轮要新建」。
 */
const LEDGER_OUTPUTS = (ver) => {
  const line = ver.replace(/-(?:alpha|beta|rc)\.\d+$/, '')
  const rows = [
    { repo: 'docs', pathTemplate: 'source-analysis/v<ver>/README.md', why: '本版本断代数据层（八块骨架；目录名 = 登记基线，本轮要新建）' },
    { repo: 'docs', path: 'source-analysis/README.md', why: '版本矩阵 + Breaking Changes 速查 + footer 轮次' },
    { repo: 'docs', pathTemplate: 'plugin-framework/v<line>-migration.md', why: '该线迁移总览追加本节（线内断裂面上行）' },
    { repo: 'docs', path: 'plugin-framework/compatibility-guide.md', why: '接缝速查追加 §N（新缝/新槽/新错误码）' },
    { repo: 'docs', path: 'plugin-framework/README.md', why: '文档目录登记 + footer 更新轮次' },
    { repo: 'docs', path: 'README.md', why: '根 README：目录树 + 增量批次记录 + 「最新版本」索引指针' },
    { repo: 'skill', path: 'maintenance/skill-anchor-map.yaml', why: '锚点台账：新断言落档 + 基准 tag 抬到目标版本' },
  ]
  return rows.map((o) => ({
    repo: o.repo,
    path: (o.path ?? o.pathTemplate).replace('<ver>', ver).replace('<line>', line),
    why: o.why,
    template: o.path === undefined,
  }))
}

/* ───────────────────── ⑤ 逐面比对 ───────────────────── */

const diffSet = (a, b) => ({
  added: b.filter((x) => !a.includes(x)),
  removed: a.filter((x) => !b.includes(x)),
})

const evalSurface = (repo, surface, fromTag, toTag) => {
  const result = { id: surface.id, title: surface.title, severity: surface.severity, changed: false, kind: 'files', detail: {}, outputs: surface.outputs }

  const getSnapshot = (tag) => {
    if (surface.tree !== undefined) {
      let list = lsTree(repo, tag, surface.tree)
      if (surface.filter !== undefined) list = list.filter(surface.filter)
      return { '@tree': list }
    }
    const map = new Map()
    const blobs = {}
    for (const p of surface.paths) {
      const b = blob(repo, tag, p)
      blobs[p] = b
      if (b !== undefined) map.set(p, show(repo, tag, p) ?? '')
    }
    map.set('@blobs', blobs)
    return map
  }

  const a = getSnapshot(fromTag)
  const b = getSnapshot(toTag)

  if (surface.tree !== undefined) {
    const listA = a['@tree']
    const listB = surface.filter === undefined ? b['@tree'] : b['@tree'].filter(surface.filter)
    const d = diffSet(listA, listB)
    result.changed = d.added.length > 0 || d.removed.length > 0
    result.detail = { added: d.added.length, removed: d.removed.length, sampleAdded: d.added.slice(0, 6), sampleRemoved: d.removed.slice(0, 6) }
    result.detail.counts = { from: listA.length, to: listB.length }
    result.signal = result.changed ? 'list' : 'none'
    return result
  }

  const blobsA = a.get('@blobs') ?? {}
  const blobsB = b.get('@blobs') ?? {}
  const changedFiles = []
  const missing = []
  for (const p of surface.paths) {
    if (blobsB[p] === undefined) missing.push(p)
    if (blobsA[p] !== blobsB[p]) changedFiles.push(p)
  }
  result.changed = changedFiles.length > 0 || missing.length > 0
  result.detail.changedFiles = changedFiles
  if (missing.length > 0) result.detail.missingAtTarget = missing

  if (surface.extract !== undefined) {
    const factA = surface.extract(a)
    const factB = surface.extract(b)
    result.detail.facts = { from: factA, to: factB }
    let factChanged = false
    for (const key of Object.keys(factB)) {
      const x = factA[key]
      const y = factB[key]
      if (Array.isArray(x) && Array.isArray(y)) {
        const d = diffSet(x, y)
        if (d.added.length > 0 || d.removed.length > 0) {
          factChanged = true
          result.detail[`${key}Diff`] = { added: d.added.slice(0, 12), removed: d.removed.slice(0, 12), addedCount: d.added.length, removedCount: d.removed.length }
        }
      } else if (JSON.stringify(x) !== JSON.stringify(y)) {
        factChanged = true
      }
    }
    // blob 变了但抽取的事实没变 = 源码漂移（注释/重构/无关改动）。这种不该报断裂，
    // 否则每轮都是「一轮红」，人开始忽略输出——本脚本设计纪律第 3 条的对偶。
    if (result.changed && !factChanged && surface.tree === undefined) {
      result.signal = 'blob-only'
      result.severity = 'note'
      result.detail.note = '文件 blob 变化，但受监视事实未变（源码漂移/无关重构）——只需确认行号锚点，不必新卡'
    }
  }
  if (result.signal === undefined) result.signal = result.changed ? 'fact' : 'none'
  return result
}

/* ───────────────────── ⑥ 渲染计划 ───────────────────── */

const renderText = (plan) => {
  const L = []
  const P = (s = '') => L.push(s)
  P('# DSH 版本 → 文档/skill 更新计划')
  P()
  P(`生成：${plan.generatedAt}　工作目录：\`${plan.workspace}\``)
  P()
  P('## ① 对接结果')
  P()
  P('| 项 | 值 |')
  P('|---|---|')
  P(`| harness git 仓 | \`${plan.repo}\`（${plan.repoTags} 个 dsh-v* tag${plan.repoShallow ? '，**⚠ shallow 浅克隆**' : ''}） |`)
  P(`| 技能侧输出 | \`${plan.outputs.skillRepo ?? '未找到'}\` |`)
  P(`| 数据层输出 | \`${plan.outputs.docsRepo ?? '未找到'}\` |`)
  P(`| 已部署技能 | \`${plan.outputs.deployed ?? '未找到'}\` |`)
  P(`| 已登记基线 | \`${plan.baseline ?? '未识别'}\` |`)
  P(`| 目标版本 | \`${plan.target ?? '未识别'}\` |`)
  P(`| 缺口 | ${plan.gap.length === 0 ? '无（输出侧已跟上目标版本）' : `**${plan.gap.length} 个版本未登记**`} |`)
  P()
  if (plan.gap.length > 0) {
    P(`未登记版本（按发布序）：${plan.gap.map((t) => `\`${tagToVer(t)}\``).join(' → ')}`)
    P()
  }

  if (plan.snapshots !== undefined && plan.snapshots.length > 0) {
    P('### ①b 非 git 快照核对（源码树 ≠ git 仓）')
    P()
    P('工作区里这些目录**长得像 harness 源码但没有 `.git`**——不能做 tag 间 diff，只能当引用坐标。')
    P('拿文件 hash 去问「它实际像哪个 tag」，结论如下（**不猜**）：')
    P()
    for (const sn of plan.snapshots) {
      P(`**\`${sn.dir}\`**`)
      P()
      if (sn.sampled === 0) { P(`- ${sn.note}`); P(); continue }
      const claimNote = sn.claimedByDocs === undefined
        ? ''
        : sn.claimedTagExists === false
          ? `；文档声称基线 = \`${sn.claimedByDocs}\`，但**本仓没有该 tag**（只拉了 ${sn.repoTags} 个）→ 该声称无法在此验证`
          : `；文档声称基线 = \`${sn.claimedByDocs}\``
      P(`- 抽样 ${sn.sampled} 个受监视面文件${claimNote}`)
      if (sn.best !== undefined && sn.best.length > 0) {
        P(`- 哈希命中：${sn.best.map((b) => `\`${tagToVer(b.tag)}\` ${b.hit}/${sn.sampled}`).join('　')}`)
      } else {
        P('- 哈希命中：**没有任何 tag** —— 与所有已拉取的版本都不同')
      }
      if (sn.exact !== undefined) {
        P(`- ✅ 完整命中 \`${tagToVer(sn.exact)}\`：这是一份干净的该版本导出`)
      } else if (sn.best !== undefined && sn.best.length > 0) {
        P('- ⚠ **不是任何单一 tag 的完整导出**（只有部分文件命中）——混合树或裁剪树；引用其内容时必须标明实际命中情况，不能当版本事实')
      }
      if (sn.repoShallow === true) {
        P('- ℹ 本仓是 **shallow 浅克隆** → 「blob 在不在历史里」不可判（缺 object 会系统性假阴性），本段不做该判断；要判请用完整克隆')
      } else if (sn.unknown !== undefined && sn.unknown.length > 0) {
        P(`- ⚠ ${sn.unknown.length}/${sn.unknownChecked} 个抽样文件的 blob **在完整仓的任何提交里都不存在**——本地手改，或来自上游已删除的历史：`)
        for (const u of sn.unknown) P(`  - \`${u}\``)
      } else if (sn.unknownChecked !== undefined && sn.unknownChecked > 0) {
        P(`- ✅ 抽查 ${sn.unknownChecked} 个文件全部能在仓历史里追到 blob（说明内容是上游某个状态）`)
      }
      P()
    }
    P('处置：diff 一律用上表 ① 的 git 仓；快照只在「要指线下代码坐标」时用，且引用时注明它不是 tag。')
    P()
  }

  const changed = plan.surfaces.filter((s) => s.changed)
  const untouched = plan.surfaces.filter((s) => !s.changed)
  P('## ② 变化面（按严重度）')
  P()
  if (changed.length === 0) {
    P('本区间内**没有任何受监视面发生变化**——纯 bump 车，输出侧只需补一行版本登记。')
    P()
  } else {
    const order = { break: 0, note: 1, data: 2 }
    const label = { break: '🔴 作者面向断裂', note: '🟡 需刷新锚点', data: '⚪ 仅数据层' }
    for (const s of changed.slice().sort((x, y) => order[x.severity] - order[y.severity])) {
      P(`### ${label[s.severity]} · ${s.title}　\`${s.id}\``)
      P()
      if (s.detail.changedFiles !== undefined && s.detail.changedFiles.length > 0) {
        P(`- 变更文件：${s.detail.changedFiles.map((f) => `\`${f}\``).join('、')}`)
      }
      if (s.detail.missingAtTarget !== undefined) {
        P(`- ⚠ 目标版本已无此路径（迁址或删除）：${s.detail.missingAtTarget.map((f) => `\`${f}\``).join('、')}`)
      }
      if (s.detail.facts !== undefined) {
        const keys = Object.keys(s.detail.facts.to)
        for (const k of keys) {
          const a = s.detail.facts.from[k]
          const b = s.detail.facts.to[k]
          if (Array.isArray(a) && Array.isArray(b)) continue
          if (JSON.stringify(a) !== JSON.stringify(b)) P(`- \`${k}\`：\`${String(a)}\` → \`${String(b)}\``)
        }
      }
      for (const [k, v] of Object.entries(s.detail)) {
        if (!k.endsWith('Diff')) continue
        const name = k.slice(0, -'Diff'.length)
        P(`- \`${name}\`：+${v.addedCount} / −${v.removedCount}`)
        if (v.added.length > 0) P(`  - 新增：${v.added.map((x) => `\`${x}\``).join('、')}${v.addedCount > v.added.length ? ' …' : ''}`)
        if (v.removed.length > 0) P(`  - 移除：${v.removed.map((x) => `\`${x}\``).join('、')}${v.removedCount > v.removed.length ? ' …' : ''}`)
      }
      if (s.detail.added !== undefined) {
        P(`- 清单增删：+${s.detail.added} / −${s.detail.removed}`)
      }
      if (s.detail.note !== undefined) P(`- ℹ ${s.detail.note}`)
      if (s.detail.sampleAdded !== undefined && s.detail.sampleAdded.length > 0) P(`  - 新增样例：${s.detail.sampleAdded.map((x) => `\`${x}\``).join('、')}`)
      if (s.detail.sampleRemoved !== undefined && s.detail.sampleRemoved.length > 0) P(`  - 移除样例：${s.detail.sampleRemoved.map((x) => `\`${x}\``).join('、')}`)
      if (s.detail.counts !== undefined) P(`- 数量：${s.detail.counts.from} → ${s.detail.counts.to}`)
      P()
      P('  要改：')
      for (const o of s.outputs) {
        const target = o.repo === 'skill' ? plan.outputs.skillRepo : o.repo === 'docs' ? plan.outputs.docsRepo : plan.outputs.deployed
        P(`  - [${o.repo}] \`${path.join(target ?? '<missing>', o.path)}\` — ${o.why}`)
      }
      P()
    }
  }

  if (plan.ledger !== undefined && plan.ledger.length > 0) {
    P('### ②b 版本登记面（无关于「哪个面变了」——只要缺口非空，这些就得跟着落）')
    P()
    P(`目标版本 \`${tagToVer(plan.target)}\` 未登记 → 下列 ${plan.ledger.length} 处是本轮**必改**，与上面命中的面叠加：`)
    P()
    for (const o of plan.ledger) {
      const target2 = o.repo === 'skill' ? plan.outputs.skillRepo : o.repo === 'docs' ? plan.outputs.docsRepo : plan.outputs.deployed
      P(`- [${o.repo}] \`${path.join(target2 ?? '<missing>', o.path)}\` — ${o.why}${o.create ? '（**本轮新建**）' : ''}`)
    }
    P()
  }

  P('## ③ 未变化面（免改，可作为「零 diff 证据」写进卡片）')
  P()
  if (untouched.length === 0) P('（无）')
  else P(untouched.map((s) => `\`${s.id}\``).join('、'))
  P()

  P('## ④ 按输出仓汇总的动作清单')
  P()
  const byRepo = new Map()
  for (const s of changed) {
    for (const o of s.outputs) {
      const key = `${o.repo}:${o.path}`
      if (!byRepo.has(key)) byRepo.set(key, { repo: o.repo, path: o.path, whys: [], surfaces: [] })
      const hit = byRepo.get(key)
      hit.whys.push(o.why)
      hit.surfaces.push(s.id)
    }
  }
  for (const o of plan.ledger ?? []) {
    const key = `${o.repo}:${o.path}`
    if (!byRepo.has(key)) byRepo.set(key, { repo: o.repo, path: o.path, whys: [], surfaces: [] })
    const hit = byRepo.get(key)
    hit.whys.push(o.why)
    if (!hit.surfaces.includes('版本登记')) hit.surfaces.push('版本登记')
  }
  if (byRepo.size === 0) P('无需改动任何输出文件。')
  else {
    P('| 输出仓 | 文件 | 因哪些面 |')
    P('|---|---|---|')
    for (const v of [...byRepo.values()].sort((a, b) => a.repo.localeCompare(b.repo) || a.path.localeCompare(b.path))) {
      P(`| ${v.repo} | \`${v.path}\` | ${[...new Set(v.surfaces)].join(', ')} |`)
    }
  }
  P()

  renderFacts(P, plan.facts, plan.target)

  P('## ⑥ 收尾闸（改完必须逐条过）')
  P()
  P('```bash')
  if (plan.outputs.skillRepo !== undefined) {
    P(`cd "${plan.outputs.skillRepo}"`)
    P('node scripts/verify-layout.mjs      # 结构 + 内容漂移 + 绝对路径泄漏')
    P('node scripts/check-anchor-map.mjs   # 锚点台账：真实 YAML 解析 + claim 结构')
  }
  P('# 台账/技能改了内容 → 同步三处：package.json version / 各 SKILL.md contentVersion / CHANGELOG 首节')
  P('# 部署副本与仓内必须逐文件一致（EOL 不敏感比对）：')
  P('#   for f in $(find skills/<name> -type f); do diff <(tr -d "\\r" < "$f") <(tr -d "\\r" < "$HOME/.agents/skills/${f#skills/}"); done')
  P('```')
  P()

  P('## ⑥ 纪律提醒（每轮都适用）')
  P()
  P('- **删除边界看真文件，不看指南目录名**：官方指南放在「变更所属版本」目录，落地常在下一车（`useAnchoredPosition` 删于 0.2.2-rc.2，指南挂 `v0.2.2-alpha.2/`；Node 地板在 0.2.3-alpha.1，指南挂 `alpha.2`）。')
  P('- **两处同源**：技能卡（`dsh-plugin-peer-adapt` 的 VD 卡）与数据层（`dsh-docs-deliverables` 的 `source-analysis/`、`plugin-framework/` 迁移篇）是同一事实的两个形态，改一处必须改另一处。')
  P('- **未复跑项照实记**：探针口径跑不出来就记 PENDING，不编数。')
  P('- **枚举式 `engines.dsh` 必须覆盖每个 tag**（alpha 车同样换 runtime 字符串）；caret 免动。')
  P()
  if (FAILS.length > 0) {
    P('## ⚠ 失败项')
    P()
    for (const f of FAILS) P(`- ${f}`)
    P()
  }
  return L.join('\n')
}

/* ───────────────────── ⑦ main ───────────────────── */

const main = () => {
  const ws = path.resolve(arg('workspace', process.cwd()))
  const repo = discoverRepo(ws, arg('repo', undefined))
  if (repo === undefined) return finish(undefined)

  const repoDir = path.resolve(repo)
  const repoShallow = (() => { const r = git(repoDir, 'rev-parse', '--is-shallow-repository'); return r.ok && r.out.trim() === 'true' })()
  const outputs = discoverOutputs(ws)

  const versions = allTags(repoDir)
  if (versions.length === 0) { fail('该仓没有 dsh-v* tag，无法判定区间'); return finish(undefined) }

  const registered = registeredTags(repoDir, outputs)
  const registeredSorted = registered.slice().sort((a, b) => cmpVer(parseVer(tagToVer(a)), parseVer(tagToVer(b))))

  const target = arg('target', undefined) ?? versions[versions.length - 1]
  const baseline = arg('baseline', undefined) ?? (registeredSorted.length > 0 ? registeredSorted[registeredSorted.length - 1] : versions[versions.length - 2])
  if (baseline === undefined) { fail('无法确定基线'); return finish(undefined) }

  const vb = parseVer(tagToVer(baseline))
  const vt = parseVer(tagToVer(target))
  if (vb === undefined || vt === undefined) { fail(`tag 解析失败：${baseline} / ${target}`); return finish(undefined) }
  if (cmpVer(vb, vt) > 0) { fail(`基线 ${baseline} 高于目标 ${target}`); return finish(undefined) }

  const gap = versions.filter((t) => {
    const v = parseVer(tagToVer(t))
    return cmpVer(v, vb) > 0 && cmpVer(v, vt) <= 0
  })

  const surfaces = SURFACES.map((s) => evalSurface(repoDir, s, baseline, target))

  // 版本登记面：只在有缺口时列（已登记的区间不需要再建断代目录）
  // `create` 只对模板项、且该文件此刻确实不存在时才为真（迁移篇这类可能早已在本线存在）
  const ledger = gap.length > 0
    ? LEDGER_OUTPUTS(tagToVer(target)).map((o) => {
        const base = o.repo === 'skill' ? outputs.skillRepo : o.repo === 'docs' ? outputs.docsRepo : outputs.deployed
        const exists = base !== undefined && fs.existsSync(path.join(base, o.path))
        return { ...o, create: o.template === true && !exists }
      })
    : []

  // 快照核对（不影响 diff，只回答「工作区里那个非 git 的 harness 目录算什么」）
  const snapshots = discoverSnapshots(ws, arg('snapshot', undefined))
    .map((dir) => probeSnapshot(repoDir, dir, versions, plan_claimedBaseline(outputs)))

  const plan = {
    generatedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    workspace: ws,
    repo: repoDir,
    repoTags: versions.length,
    repoShallow,
    outputs,
    registered: registeredSorted,
    baseline,
    target,
    facts: factsForCar(outputs.skillRepo, target),
    gap,
    ledger,
    surfaces,
    snapshots,
    fails: FAILS.slice(),
  }

  const out = arg('out', undefined)
  if (flag('json')) {
    const text = JSON.stringify(plan, null, 2)
    if (out !== undefined) fs.writeFileSync(out, `${text}\n`, 'utf8')
    else console.log(text)
  } else {
    const text = renderText(plan)
    if (out !== undefined) { fs.writeFileSync(out, `${text}\n`, 'utf8'); console.log(`plan → ${out}`) }
    else console.log(text)
  }
  return finish(plan)
}

const finish = (plan) => {
  if (FAILS.length > 0) {
    for (const f of FAILS) console.error(`✖ ${f}`)
    process.exit(1)
  }
  if (flag('check') && plan !== undefined) {
    if (plan.facts?.status === 'missing') {
      console.error(`✖ check 未通过：${plan.facts.reason}（目标车 \`${plan.facts.car}\` 缺 facts，先回填 maintenance/facts.json）`)
      process.exit(2)
    }

    const critical = plan.surfaces.filter((s) => s.changed && s.severity === 'break')
    if (plan.gap.length > 0 || critical.length > 0) {
      console.error(`✖ check 未通过：缺口 ${plan.gap.length} 个版本，作者面向断裂面 ${critical.length} 个（${critical.map((s) => s.id).join(', ')}）`)
      process.exit(2)
    }
    console.error('✔ check 通过：输出侧已跟上目标版本，且无未处理的断裂面')
  }
  process.exit(0)
}

main()
