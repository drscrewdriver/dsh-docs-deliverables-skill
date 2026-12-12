# outputs-registry —— 三个输出面的文件级职责表

> 为什么需要这张表：`sync.mjs` 告诉你「哪个面变了」，但「改到哪一段」需要知道每个文件的**职责边界**。
> 本表是 `SURFACES[].outputs` 的人读镜像，两边必须一致。
> 路径相对各自仓根；`<ws>` = 工作区根（可移植占位）。

## A. 技能侧 —— `dsh-docs-deliverables-skill`（4+1 个 skill）

| 文件 | 管什么面 | 改它的触发条件 |
|---|---|---|
| `skills/dsh-plugin-peer-adapt/SKILL.md` | 症状路由表 + 核心定论 + 边界 | 新断开面 / 闸门换挡 / 新宿主线 |
| `skills/dsh-plugin-peer-adapt/references/version-delta-ledger.md` | **VD 卡主台账**（一变化一卡） | 任何 `break` 档事实变化 |
| `skills/dsh-plugin-peer-adapt/references/host-matrix.yaml` | 宿主线 × 5 列矩阵 + tag 探针 | 新 tag / 缝族 / 包名变化 |
| `skills/dsh-plugin-dev/references/three-generation-settings-waist.md` | 设置面三代 waist | settings 核心 API |
| `skills/dsh-plugin-dev/SKILL.md` | 双半架构 / 设置面速查 / 5+3 铁律 / 10 语 / 禁则 | 设置面、locale、Node 地板、包路径、DOM 锚 |
| `skills/dsh-plugin-dev/references/settings-surface-wiring.md` | 设置面接线 7 铁律 + 样式全素三因 | 设置面 / 插件详情页 DOM |
| `skills/dsh-plugin-dev/references/locale-rollout-9-lang.md` | 10 语规范 + 宿主语言事实 + **§0 泛语言适配（运行时语言判定）** | `LOCALE_IDS` / `SHIPPED_LOCALE_IDS` / `package-meta` / `<html lang>` 写入时机 |
| `skills/dsh-plugin-dev/references/family-tab-contract.md` | 家族节契约（席位拓扑） | slot 增删改名 |
| `skills/dsh-host-internals/SKILL.md` | 12 篇 digest 路由 + 代际/漂移公告 | 大版本迁址 |
| `skills/dsh-host-internals/references/anchors.md` | 100 条 `file:line` 锚 + 漂移对照表 | 任何路径/行号漂移 |
| `skills/dsh-host-internals/references/routing.md` | 读者路由（要加什么能力碰哪个面） | 新子系统 / 工具目录 |
| `skills/dsh-plugin-release/references/registry-and-dist-tag.md` | registry 双钉 / dist-tag / 通道快照 | npm 通道态变化 |
| `maintenance/skill-anchor-map.yaml` | **锚点唯一闸**（claim → 源码证据 → 状态） | 每条新断言的落档（不许只在正文写） |

## B. 数据层 —— `dsh-docs-deliverables`

| 文件 | 管什么面 | 改它的触发条件 |
|---|---|---|
| `source-analysis/v<版本>/README.md` | **该版本的断代数据层**（八块骨架：数据源 / 关键事实零 diff 表 / 核心变更分层 / 行为对照 / 即时含义 / 未核实项 / 复核命令 / 时间线） | 每个新 tag 都要一个目录 |
| `source-analysis/README.md` | 版本矩阵 + Breaking Changes 速查 + 覆盖/未覆盖三元组 + footer 轮次 | 新 tag 登记 |
| `plugin-framework/v<线>-migration.md` | **插件作者面向的跨线迁移总览** | 新版本线开线 / 线内断裂面 |
| `plugin-framework/compatibility-guide.md` | 逐版本接缝速查（§二十二…§二十七…§二十九…**§三十**） | 每个有接缝变化的版本 |
| `plugin-framework/i18n-multilingual-guide.md` | 多语言（含 `meta` 显示元数据 + **§10 泛语言适配**） | locale 面 |
| `plugin-framework/README.md` | 文档目录登记 + footer 轮次 | 新增/改篇 |
| `README.md`（根） | 四大板块 + 目录树 + 增量批次记录 + 推荐路径 | 新增/改目录 |
| `official-repo/docs/**` | 官方文档镜像（**基线滞后，非逐版同步**） | 仅镜像刷新轮次 |

## C. 已部署副本 —— `~/.agents/skills/`

| 关系 | 纪律 |
|---|---|
| `~/.agents/skills/<skill>/` | 必须与仓内 `skills/<skill>/` **逐文件内容一致**（CRLF 差异不算） |
| 何时同步 | 每次改完仓内技能后 |
| 校验 | `for f in $(find skills/<skill> -type f); do diff <(tr -d '\r' < "$f") <(tr -d '\r' < "$HOME/.agents/skills/${f#skills/}"); done` |
| 陷阱 | 该目录里可能还有**别的来源**的同名技能（旧版/实验版）——同步前先看它是不是本包产物 |

## D. 三个 repo 的提交纪律

| 仓 | 提交前必过 | 备注 |
|---|---|---|
| `dsh-docs-deliverables-skill` | `node scripts/verify-layout.mjs`；`node scripts/check-anchor-map.mjs` | 内容型包：四处版本登记（见 SKILL §5 第 4 步） |
| `dsh-docs-deliverables` | 无机械闸；靠「source-analysis 目录 ↔ tag 存在性」自查 | 常与仓主其它未提交改动并存 → **按路径 add**，别 `git add -A` |
| `~/.agents/skills` | 不是 git 仓（或独立仓） | 只做内容同步，不提交 |

## E. 一行速查：某个面变了先看哪

| 面 | 第一站 | 第二站 |
|---|---|---|
| `gate` / `engines` / 枚举 | peer-adapt SKILL 核心定论（含第 8 条：**闸门零 diff ≠ peer 不用动**） | host-matrix 新线卡片 |
| `slots` / `seams` | version-delta-ledger 新卡 | host-internals anchors 漂移表 |
| `settings` / `plugin-manager-dom` | plugin-dev SKILL §2/§3 | settings-surface-wiring |
| `locale` | plugin-dev SKILL §5 | locale-rollout-9-lang（§0 泛语言适配）+ i18n 指南 §10 |
| `primitives` / `cordis-root` | version-delta-ledger | host-internals anchors |
| `persistence` / `errors` | version-delta-ledger | migration 总览 |
| `layout` / `guides` | host-internals anchors 漂移对照 | migration + source-analysis |
| 命名空间改名（0.3.0-alpha.1 型：`environment*`→`exec-host*`、state 面→`sessionData`、创建面→`agents`、活动面→`sessionPanelActivities`） | peer-adapt SKILL 核心定论第 8 条 | migration 总览 + host-internals anchors 该线漂移段 |
