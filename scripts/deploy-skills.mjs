// deploy-skills.mjs — 仓内 `skills/*` ↔ `~/.agents/skills/<name>` 逐文件比对 / 同步（EOL 不敏感）。
//
// 为什么不反向清点部署目录：`~/.agents/skills` 里还有别的来源的 skill（本仓只拥有 5 个目录名）。
// 主键永远是**仓内 `skills/` 的目录名**——仓里没有的，一律不管；部署目录多出来的，一律不删。
//
// 用法：
//   node scripts/deploy-skills.mjs --check     # 无差异 exit 0；有差异 exit 1 并列出文件名
//   node scripts/deploy-skills.mjs --apply     # 把仓内版本覆盖到部署副本
//   node scripts/deploy-skills.mjs --check --deployed <path>   # 指定部署根（自证用）
// 部署根缺失 / 其中没有任何本仓管理的技能 → `--check` skip 并打印原因（CI 与别人机器上不误报）；
// `--require` 让 skip 变红；`--apply` 不跳过，仍把 5 个 skill 全量写入部署根。

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const argv = process.argv.slice(2)
const flag = (n) => argv.includes(`--${n}`)
const arg = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : undefined }

const skillsRoot = path.join(root, 'skills')
const deployedRoot = arg('deployed') ?? path.join(os.homedir(), '.agents', 'skills')
const apply = flag('apply')
const require = flag('require')

if (!fs.existsSync(skillsRoot)) { console.error(`deploy-skills: 缺 ${skillsRoot}`); process.exit(1) }
const names = fs.readdirSync(skillsRoot, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
if (names.length === 0) { console.error(`deploy-skills: ${skillsRoot} 下没有 skill 目录`); process.exit(1) }

const norm = (buf) => buf.toString('utf8').replace(/\r\n/g, '\n')

/** 递归列仓内文件的相对路径（部署根只按这些名字去找，不做反向扫描）。 */
const walk = (dir, rel = '') => {
  const out = []
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const r = rel === '' ? e.name : `${rel}/${e.name}`
    if (e.isDirectory()) out.push(...walk(path.join(dir, e.name), r))
    else out.push(r)
  }
  return out.sort()
}

if (!fs.existsSync(deployedRoot)) {
  const msg = `deploy-skills: skip — 部署根不存在（${deployedRoot}）`
  if (require) { console.error(msg.replace('skip — ', '')); process.exit(1) }
  console.log(`${msg}；主键仍为仓内 ${names.length} 个 skill`)
  process.exit(0)
}

// 部署根可能只装着别家的技能（例如只有全局 codeplan）。一个本仓管理的目录都没有时，
// `--check` 与“根不存在”同义：没有可校验的已部署副本，skip；`--apply` 仍走全量复制。
const present = names.filter((n) => fs.existsSync(path.join(deployedRoot, n)))
if (!apply && present.length === 0) {
  const msg = `deploy-skills: skip — 部署根存在但未安装本仓管理的技能（${deployedRoot}）`
  if (require) { console.error(msg.replace('skip — ', '')); process.exit(1) }
  console.log(`${msg}；主键仍为仓内 ${names.length} 个 skill`)
  process.exit(0)
}

const missing = names.filter((n) => !fs.existsSync(path.join(deployedRoot, n)))
const drift = []
const absent = []
let compared = 0
for (const n of names) {
  const src = path.join(skillsRoot, n)
  const dst = path.join(deployedRoot, n)
  for (const rel of walk(src)) {
    const target = path.join(dst, rel)
    if (!fs.existsSync(target)) { absent.push(`${n}/${rel}`); continue }
    compared += 1
    if (norm(fs.readFileSync(path.join(src, rel))) !== norm(fs.readFileSync(target))) drift.push(`${n}/${rel}`)
  }
}

const total = missing.length + absent.length + drift.length
if (apply) {
  let copied = 0
  for (const n of names) {
    const src = path.join(skillsRoot, n)
    const dst = path.join(deployedRoot, n)
    for (const rel of walk(src)) {
      const target = path.join(dst, rel)
      const want = norm(fs.readFileSync(path.join(src, rel)))
      if (fs.existsSync(target) && norm(fs.readFileSync(target)) === want) continue
      fs.mkdirSync(path.dirname(target), { recursive: true })
      fs.writeFileSync(target, want)
      copied += 1
    }
  }
  console.log(`deploy-skills: applied — 覆盖 ${copied} 个文件（${missing.length} 个 skill 目录此前缺失）`)
  process.exit(0)
}

for (const m of missing) console.log(`  - 缺目录：${m}`)
for (const a of absent) console.log(`  - 缺文件：${a}`)
for (const d of drift) console.log(`  - 内容不同：${d}`)
if (total > 0) {
  console.error(`deploy-skills: FAILED — ${names.length} 个 skill / ${compared} 个文件比对，${total} 处差异（--apply 可覆盖）`)
  process.exit(1)
}
console.log(`deploy-skills OK: ${names.length} 个 skill / ${compared} 个文件逐字一致（EOL 不敏感）`)
