// check-fact-drift.mjs — facts.json 一致性闸：同一事实在全部 feed 位置的取值必须一致。
//
// 为什么需要它：rc 车次的事实（缝计数、默认值、sha、npm 通道值）被手写 5–10 遍，
// 现有三道闸（verify-layout / check-anchor-map / sync.mjs）只验结构、存在性与路径，
// 没有一道验「内容取值」，于是漏改能长期存活（见 findings §3/§4）。
// 本闸只做机械判据：① feed 的 path 存在 ② 该文件有 anchor 标题 ③ 该 anchor 节内出现 expect。
//
// 指针语法（spec 附录 B）——只用于数值/命令体，路径从所在仓根算起，锚按标题文本匹配（不按行号）：
//   见 `dsh-docs-deliverables/plugin-framework/v0.3.0-migration.md` §十九
//   见 `references/settings-surface-wiring.md` §4.6
// pointerRe: 抓「见 `<path>` §<anchor>」，anchor 段可 `§1/§4/§5` 连写，检查前再按 `/` 切分。
const pointerRe = /见\s*`([^`]+)`\s*§\s*([^。\n，,；;|、`）)\]】]+)/g

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const docsRoot = path.join(root, '..', 'dsh-docs-deliverables')
const factsPath = path.join(root, 'maintenance', 'facts.json')
const fail = []
const skipped = []

const REPO_BASE = { skill: root, docs: docsRoot }

/** 指针文本 → [{ path, anchors }]：anchor 段按 `/` 切开、去掉二次 `§`、去尾部标点。 */
const parsePointers = (text) => {
  const out = []
  for (const m of text.matchAll(pointerRe)) {
    // 锚只取标题里的第一个词（「§二十一 的 rc.3 段命令块」→「二十一」），标题匹配按子串
    const anchors = m[2].split('/').map((s) => s.replace(/^§\s*/, '').trim().split(/\s+/)[0]).filter(Boolean)
    out.push({ path: m[1].trim(), anchors })
  }
  return out
}

const headings = (text) => {
  const out = []
  const re = /^(#{1,6})\s+(.*?)\s*$/gm
  let m
  while ((m = re.exec(text)) !== null) out.push({ level: m[1].length, title: m[2], index: m.index })
  return out
}

/** anchor 标题 → 该标题下的正文（到下一个层级 <= 自身的标题为止）。找不到返回 undefined。 */
const sectionOf = (text, anchor) => {
  const list = headings(text)
  const hit = list.findIndex((h) => h.title.includes(anchor))
  if (hit === -1) return undefined
  const start = list[hit]
  const end = list.slice(hit + 1).find((h) => h.level <= start.level)
  return text.slice(start.index, end === undefined ? text.length : end.index)
}

/** 解析 feed/primary 的 path：先按声明的 repo，再退化到兄弟仓与当前文件目录（skill 分片互引）。 */
const resolvePath = (repo, rel, fromFile) => {
  const candidates = []
  if (REPO_BASE[repo]) candidates.push(path.join(REPO_BASE[repo], rel))
  candidates.push(path.join(root, rel), path.join(docsRoot, rel), path.join(docsRoot, 'plugin-framework', rel))
  if (fromFile) candidates.push(path.join(path.dirname(fromFile), rel))
  // skill 名互引（「见 `dsh-plugin-dev` §2」）→ 该 skill 的 SKILL.md；分片短名 → 同 skill 目录下的分片
  candidates.push(path.join(root, 'skills', rel, 'SKILL.md'))
  for (const dir of fs.existsSync(path.join(root, 'skills')) ? fs.readdirSync(path.join(root, 'skills')) : []) {
    candidates.push(path.join(root, 'skills', dir, rel))
  }
  return candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile())
}

let docsFeedSkipped = 0

const checkFeed = (fact, feed, kind) => {
  const label = `${fact.id} · ${kind}`
  // 单仓 checkout（CI）无兄弟仓：docs 侧 feed 无处可查，skip 而非误报（沿用 verify-layout D5）
  if (feed?.repo === 'docs' && !fs.existsSync(docsRoot)) { docsFeedSkipped += 1; return undefined }
  if (typeof feed?.path !== 'string' || typeof feed?.anchor !== 'string') {
    fail.push(`${label}: feed 结构不合法（需 path + anchor${kind === 'feed' ? ' + expect' : ''}）`)
    return
  }
  const file = resolvePath(feed.repo, feed.path, feed._from)
  if (file === undefined) {
    fail.push(`${label}: path 不存在 → [${feed.repo}] ${feed.path}`)
    return
  }
  const section = sectionOf(fs.readFileSync(file, 'utf8'), feed.anchor)
  if (section === undefined) {
    fail.push(`${label}: 找不到 anchor 标题「${feed.anchor}」→ ${feed.path}`)
    return
  }
  if (kind === 'primary') return file
  if (typeof feed.expect !== 'string' || !section.includes(feed.expect)) {
    fail.push(`${label}: 「${feed.anchor}」节内缺 expect「${feed.expect}」→ ${feed.path}（${feed.repo}）`)
  }
  return file
}

// ── ① facts.json 结构 ─────────────────────────────────────────────────────────
const factsDoc = JSON.parse(fs.readFileSync(factsPath, 'utf8'))
if (!Array.isArray(factsDoc.facts) || factsDoc.facts.length === 0) fail.push('facts.json: facts[] 缺失或为空')
const seen = new Set()
const filesTouched = new Set()
for (const fact of factsDoc.facts ?? []) {
  if (!/^(?:rc[0-9]+|[ab][0-9]+)-[a-z0-9]+(-[a-z0-9]+)*$/.test(fact.id ?? '')) { fail.push(`fact id 不合法（<car>-<slug>，car ∈ rcN|aN|bN）: ${fact.id}`); continue }
  if (!fact.id.startsWith(`${fact.car}-`)) fail.push(`${fact.id}: car 与 id 前缀不一致（${fact.car}）`)
  if (seen.has(fact.id)) fail.push(`fact id 重复: ${fact.id}`)
  seen.add(fact.id)
  if (typeof fact.claim !== 'string') fail.push(`${fact.id}: 缺 claim（孤儿闸：每条 fact 必须认领一个 anchor-map claim）`)
  if (!fact.values || Object.keys(fact.values).length === 0) fail.push(`${fact.id}: values{} 为空`)
  const primaryFile = checkFeed(fact, fact.primary ?? {}, 'primary')
  let distinctFeeds = 0
  if (primaryFile) filesTouched.add(primaryFile)
  for (const feed of fact.feeds ?? []) {
    if (feed?.repo === 'docs' && !fs.existsSync(docsRoot)) { distinctFeeds += 1; continue }
    const f = checkFeed({ ...fact, feeds: undefined }, feed, 'feed')
    if (f) filesTouched.add(f)
    // A docs-side primary is skipped in a single-repo checkout (primaryFile === undefined).
    // A real feed that still resolved (e.g. the skill ledger) must count as the covering
    // feed, otherwise docs-primary facts fail the "empty gate" check in CI even though
    // their local feed is present and verified.
    if (f && (primaryFile === undefined || path.resolve(f) !== path.resolve(primaryFile) || feed.anchor !== fact.primary?.anchor)) {
      distinctFeeds += 1
    }
  }
  if (distinctFeeds === 0) fail.push(`${fact.id}: 没有任何「主位以外」的 feed，闸形同空转`)
}

// ── ② 指针语法：只在 facts 触及的文件上校验（rc 车次面），避免历史文档噪声 ──────────
if (!fs.existsSync(docsRoot)) {
  skipped.push('兄弟仓 dsh-docs-deliverables 不存在（单仓 checkout）→ 跨仓路径与 docs 指针校验跳过')
} else {
  let pointers = 0
  for (const file of filesTouched) {
    for (const p of parsePointers(fs.readFileSync(file, 'utf8'))) {
      pointers += 1
      const target = resolvePath(undefined, p.path, file)
      if (target === undefined) { fail.push(`指针路径不可达: 「${p.path}」（出处在 ${path.relative(root, file)}）`); continue }
      const text = fs.readFileSync(target, 'utf8')
      for (const anchor of p.anchors) {
        if (sectionOf(text, anchor) === undefined) {
          fail.push(`指针锚未命中: 「${p.path}」§${anchor}（出处在 ${path.relative(root, file)}）`)
        }
      }
    }
  }
  skipped.push(`指针校验覆盖 ${filesTouched.size} 个 facts 触及文件、${pointers} 条指针`)
}

if (docsFeedSkipped > 0) skipped.push(`${docsFeedSkipped} 条 docs 侧 feed 跳过（无兄弟仓）`)
for (const note of skipped) console.log(`check-fact-drift: skip — ${note}`)
if (fail.length) {
  console.error('check-fact-drift FAILED:\n  ' + fail.join('\n  '))
  process.exit(1)
}
console.log(`check-fact-drift OK: ${factsDoc.facts.length} facts / ${factsDoc.facts.reduce((n, f) => n + (f.feeds?.length ?? 0), 0)} feeds 一致`)

export { pointerRe, parsePointers }
