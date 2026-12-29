// facts-render.mjs — 把 maintenance/facts.json 渲染成「本车事实清单」段（sync.mjs 的一个小外挂）。
//
// 为什么单独一个文件：sync.mjs 已 983 行，本仓硬规是单文件 ≤1000 行（npm run check:size）。
// 本模块只做两件事：① tag → car 归一 ② 取该车 facts 并渲染 id / 主位 / feeds 三列。
//
// 车（car）命名沿用 spec 附录 C：`<car>-<slug>`，car ∈ rc1|rc2|rc3|a1|b2 …（rc/alpha/beta + 序号）。

import fs from 'node:fs'
import path from 'node:path'

/** tag 或版本串 → car id（`dsh-v0.3.0-rc.3` → `rc3`；`dsh-v0.3.0-alpha.1` → `a1`）。判不出返回 undefined。 */
export const carOfTag = (tag) => {
  if (typeof tag !== 'string') return undefined
  const m = /-(rc|alpha|beta)\.([0-9]+)$/.exec(tag.trim())
  if (m === null) return undefined
  const p = m[1] === 'rc' ? 'rc' : m[1] === 'alpha' ? 'a' : 'b'
  return `${p}${m[2]}`
}

/** 读 facts.json；缺失/坏 JSON 一律返回 { ok:false, reason }（降级为提示，不抛）。 */
export const loadFacts = (skillRepo) => {
  if (typeof skillRepo !== 'string') return { ok: false, reason: '未找到技能侧输出目录' }
  const file = path.join(skillRepo, 'maintenance', 'facts.json')
  if (!fs.existsSync(file)) return { ok: false, reason: `缺 ${path.join('maintenance', 'facts.json')}` }
  try {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (!Array.isArray(doc.facts)) return { ok: false, reason: 'facts.json 没有 facts[]' }
    return { ok: true, file, facts: doc.facts }
  } catch (e) {
    return { ok: false, reason: `facts.json 解析失败：${e.message}` }
  }
}

/** 取目标车 facts：{ status:'ok'|'missing'|'degraded', car, reason?, facts[] } */
export const factsForCar = (skillRepo, tag) => {
  const car = carOfTag(tag)
  if (car === undefined) return { status: 'degraded', car: undefined, reason: `目标 \`${tag}\` 解不出车号`, facts: [] }
  const doc = loadFacts(skillRepo)
  if (!doc.ok) return { status: 'degraded', car, reason: doc.reason, facts: [] }
  // 车号只含预发布序号（rc1/a1），不同 minor 线会撞车：0.3.0-rc.1 与 0.4.0-rc.1 都解成 `rc1`。
  // 因此按 `line`（版本线，如 `0.4.0`）再过滤一次；早期没有 line 字段的 facts 归属默认线。
  const line = lineOfTag(tag)
  const facts = doc.facts.filter((f) => f?.car === car && (f.line ?? LEGACY_LINE[car] ?? line) === line)
  return facts.length === 0
    ? { status: 'missing', car, reason: `facts.json 未登记 \`${car}\` 车`, facts: [] }
    : { status: 'ok', car, reason: undefined, facts }
}

/** tag → 版本线（`dsh-v0.4.0-rc.1` → `0.4.0`）。判不出返回 undefined。 */
export const lineOfTag = (tag) => {
  if (typeof tag !== 'string') return undefined
  const m = /^dsh-v([0-9]+\.[0-9]+\.[0-9]+)-/.exec(tag.trim())
  return m === null ? undefined : m[1]
}

/** `line` 字段出现前的存量 facts 所属线（2026-12-27 前登记的只有 0.3.0-rc.* 与 0.4.0-alpha.1）。 */
export const LEGACY_LINE = { rc1: '0.3.0', rc2: '0.3.0', rc3: '0.3.0', rc4: '0.3.0', rc5: '0.3.0', a1: '0.4.0' }

const feedLabel = (f) => {
  const p = String(f?.path ?? '?').split('/').pop()
  return `${p} §${String(f?.anchor ?? '?').split(' ')[0]}`
}

/** 往计划里追加「本车事实清单」段；返回渲染出的行数（便于自证）。 */
export const renderFacts = (P, facts, tag) => {
  P('')
  P('## ⑤ 本车事实清单（`maintenance/facts.json`）')
  P('')
  if (facts === undefined || facts.status === 'degraded' || facts.status === 'missing') {
    P(`> 本车无 facts 登记（${facts?.reason ?? 'facts 未取到'}）——**降级为提示，不报错**：本轮按面级清单走，不要求主位/指针。目标 \`${tag}\` 登记后可回填。`)
    return 4
  }
  const feedCount = facts.facts.reduce((n, f) => n + (f?.feeds?.length ?? 0), 0)
  P(`> 车 \`${facts.car}\`：**${facts.facts.length} 条事实 / ${feedCount} 条 feed**（主位 1 处 + 指针 N 处：本轮要改的位置数可数）。`)
  P('')
  P('| fact id | 主位（唯一详述处） | feeds（其余位置） |')
  P('|---|---|---|')
  for (const f of facts.facts) {
    const pri = f?.primary ?? {}
    const feeds = (f?.feeds ?? []).map(feedLabel).join(' / ')
    P(`| \`${f.id}\` | [${pri.repo}] \`${pri.path}\` §${pri.anchor} | ${feeds === '' ? '—' : feeds} |`)
  }
  return facts.facts.length + 6
}
