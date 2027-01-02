# Changelog

本包是**内容型**包（零运行时依赖、无 build 步骤）：版本号记录的是**技能内容**的修订，
不是代码行为。可追溯轴有两条：

1. **包版本 / 技能 `contentVersion`** —— 回答「装的是哪一版内容」；
2. **`maintenance/skill-anchor-map.yaml` 的锚点** —— 回答「这条结论对不对、宿主升级后还成不成立」。

`npm run verify` 会同时校验这两条轴的结构完整性（`scripts/verify-layout.mjs` 的 drift 段 +
`scripts/check-anchor-map.mjs`）。

---

## [0.4.6] - 2027-01-02（0.4.1-alpha.2 登记车：首个官方永久删除 API + primitives +3 + Cordis 4.3.1-alpha.3 八篇族；总 175 卡）

- **`package.json`**：`version` 0.4.5 → **0.4.6**。
- **数据源与口径**：上游仓 `<ws>/repos/deepseek-harness`（blob:none+shallow 部分克隆）；`dsh-v0.4.1-alpha.2`（`361c7c02`，npm 2027-01-01 18:23:36 +08）经 `git fetch --depth=1 origin tag` 拉取，tree 级 diff 2033 files 精确、行数未考。npm 2027-01-02 实测：`alpha`=0.4.1-alpha.2、`latest`=`next`=0.4.0-rc.2。
- **新增 4 卡（`version-delta-ledger.md` §23；总 175 卡 / VERIFIED 169）**：
  - **`VD-030-041-16`** **首个官方永久删除 API**：`IWorkspaces.deleteSession(sessionId)` + `WorkspaceSnapshot`/`WorkspaceBaseline` 必填 `capabilities.sessionDelete` 与 `deletingSessionIds`（`WorkspaceSessionDeleteError`）；指南挂 `v0.4.1-alpha.1/` 目录、a2 车落地（a1 树零命中归属实测）；实现者/测试替身 TS 拒收直至补齐，只读客户端免改。
  - **`VD-030-041-17`** primitives 导出 229→232（+`webImagePreviews`/`WebSourceImageView`/`WebImagePreview`，WebBlock 图片预览族，加性零删）。
  - **`VD-030-041-18`** Cordis `4.3.1-alpha.1→4.3.1-alpha.3`（vendor 41 files）八篇指南族：class dispatch 改 effect 构造 + `isConstructor` 移除、`Plugin`→`Component`、fiber thenable + 精确 reject、`ctx.get` 去 `strict`、listener 返 `Disposable<void>`、注册表迁 symbol keys、`fiber.inject`→`setInject()`。
  - **`VD-030-041-19`** `api-session/removed` 语义改「对客户端不存在」；MCP instructions 超限截断（`MCP_INSTRUCTIONS_TOO_LARGE` 移除，errors 监视面外）；web_search 图搜（`type`/`image`）；包 460→461（+`dsh-file-lock`）。
- **锚点刷新**：`dsh-host-internals/references/anchors.md` 新增「附：0.4.1-alpha.2 漂移对照」段；`routing.md` +2 路由行；`skill-anchor-map.yaml` +2 claims（workspace-session-delete-api-041a2 / primitives-web-image-previews-041a2）、baselines.main 路径迁 `<ws>/repos/`；闸门 blob 第 **24** 连续、会话格式 4、缝 149/槽 163 不变、errors/persistence/DOM 锚/locale/skill 缝零 diff。
- **数据层（`dsh-docs-deliverables`）**：新增 `source-analysis/v0.4.1-alpha.2/README.md`；`source-analysis/README.md` 矩阵 +1 行、Breaking 速查 +1 行、footer 第十七轮；`plugin-framework/v0.4.1-migration.md` §十七；`compatibility-guide.md` §四十二；`plugin-framework/README.md`、根 `README.md` 目录/指针/批次；`v0.2.2-migration.md` 一之再补（primitives +3）。
- **技能 contentVersion**：`dsh-plugin-peer-adapt` 0.2.18→0.2.19、`dsh-plugin-dev` 0.2.16→0.2.17；`dsh-version-docs-sync` 0.1.6（路径修正车 0.4.5 已登记）。

## [0.4.5] - 2027-01-02（路径修正车：工作区迁至远程 Linux，上游仓与输出仓统一到 `<ws>/repos/`；dsh-version-docs-sync contentVersion 0.1.6）

- **`package.json`**：`version` 0.4.4 → **0.4.5**。
- **`skills/dsh-version-docs-sync`**：路径修正——上游仓规范位置现为 `<ws>/repos/deepseek-harness`（2027-01-02 实测：blob:none + shallow 部分克隆，工作树空壳；tag 按需 `git fetch --depth=1 origin tag <tag>` 拉取，blob 由 promisor 懒取）；两个输出仓为 `<ws>/repos/dsh-docs-deliverables-skill`（技能侧）与 `<ws>/repos/dsh-docs-deliverables`（数据层）。sync.mjs 的 `isHarnessRepo` 增「按 origin remote URL 认仓」判据；§1 路径注、§2 实际值表（基线 `dsh-v0.4.1-alpha.1` / 目标 `dsh-v0.4.1-alpha.2`）与 description 随之刷新。旧外置根 `<ws>/../rewrite-agently-external/deepseek-harness` 只保留为兜底候选。

## [0.4.4] - 2026-12-31（CI 单仓校验修复：check-fact-drift 不再把 docs-primary 事实误判为空闸）

- **`package.json`**：`version` 0.4.3 → **0.4.4**；`engines.dsh` 保持。技能内容与 0.4.3 相同，仅修校验脚本。
- **根因**：`check-fact-drift.mjs` 的 `distinctFeeds` 要求 `primaryFile` 存在才计数。单仓 checkout（GitHub Actions 无兄弟仓 `dsh-docs-deliverables`）时，`rc1-guide-dir` / `rc2-guide-dir` 的 docs 侧 primary 被合法跳过，但它们各自的 skill 台账 feed 已解析成功，却仍被判「没有任何主位以外的 feed」而失败，`release.yml` 的 npm publish 因此被门禁拦住。
- **修复**：primary 被跳过（`primaryFile === undefined`）时，已成功解析的 feed 计为覆盖；双仓本地与单仓隔离的环境均验证通过。
- **发布说明**：`v0.4.3` 的 tag 工作流在门禁步骤失败、未 publish npm，也未创建 Release；该 tag 不复用。`v0.4.4` 为实际发布版本。

## [0.4.3] - 2026-12-31（0.4.1 导航对齐：路由补齐 16 卡 / 计数基线刷新 / 双 README 纠偏 / fresh-clone deploy gate 修复）

- **`package.json`**：`version` 0.4.2 → **0.4.3**；`engines.dsh` 保持 `>=0.1.0-rc.8 <0.5.0-0`。本次只同步两仓的入口导航、元数据与校验脚本，**不新增或改动 171 张 VD 卡的宿主技术事实**。
- **F1（`dsh-plugin-peer-adapt`，contentVersion 0.2.17 → 0.2.18）**：症状路由表补入 `VD-030-040-30` 与 `VD-030-041-01`～`15` 共 16 行，修复新增卡片首屏不可达。
- **F2 同上 SKILL**：描述改“十三线”含 0.4.1；探针范围写 58 个 `dsh-v*` tag（到 `0.4.1-alpha.1`）；卡数 155 → **171** 并补 §18～§22 目录；旧 npm 快照标“历史/非当前状态”；数据层指针补 `v0.4.0-rc.2`、`v0.4.1-alpha.1`。
- **F3（`dsh-host-internals`，contentVersion 0.2.7 → 0.2.8）**：补充 rc.2 / 0.4.1-alpha.1 公告并更新基线范围到 0.4.1-alpha.1；`references/routing.md` 与 `anchors.md` 已先落盘，本次补齐 SKILL 首屏。
- **F4（`host-matrix.yaml`）**：`meta.baselines.MAIN` 从“rc.4 / 51 tag”更新到覆盖 rc.5、0.4.0 线 alpha.1..rc.2、0.4.1-alpha.1；`git ls-remote` 实测 58 个 `dsh-v*` tag。
- **F5 / F6（双 README）**：修正五技能目录、十三线、171 卡、四态标签、内容快照日期与证据等级口径；删除已不成立的“发布前补 repository”待办。
- **F7（`dsh-docs-deliverables`）**：根 README 三处“最新”统一指向 `v0.4.1-alpha.1`，`v0.4.0-rc.1` 改称“0.4.0 线最终 RC”。
- **F8（`scripts/deploy-skills.mjs`）**：`--check` 在部署根存在但不含任何受管技能目录时 skip；部分部署缺文件/漂移仍失败；`--require` 仍变红；`--apply` 仍全量复制。修复 fresh clone 上 `npm run verify` 的环境误报。

## [0.4.2] - 2026-12-30（0.4.0-rc.2 维护车 + 0.4.1-alpha.1 开线车：槽 +2 / primitives +5 / 缝 +2 / Cordis 4.3.1-alpha.1 fiber 生命周期 / writeText 必填 FsWriteOptions / 默认 ptc；VD-030-040-30、VD-030-041-01 ~ -15）

- **`package.json`**：`version` 0.4.1 → **0.4.2**；`engines.dsh` 保持 `>=0.1.0-rc.8 <0.5.0-0`（0.4.0-rc.2 与 0.4.1-alpha.1 均覆盖）。
- **数据源与口径**：外置 clone 是 shallow 且经代理 `git fetch` 拉不到新 tag；经 127.0.0.1:7897 从 codeload 下载 rc.1 / rc.2 / 0.4.1-alpha.1 官方 tarball、解包建快照仓（`<外置根>/_tmp-dsh-041/repo`）后用 sync.mjs 逐面比对。**commit 数不可考；文件级事实来自官方 tag tarball**。npm 2026-12-30 实测：`latest`=`next`=0.4.0-rc.2、`alpha`=0.4.1-alpha.1。
- **新增 16 卡（`version-delta-ledger.md` §21 = rc.1→rc.2 1 卡、§22 = rc.2→alpha.1 15 卡；总 171 卡 / VERIFIED 165）**：
  - **`VD-030-040-30`**（rc.2 维护车）POSIX 上 `write`/`apply_patch`/`ctx.fs.writeText` 新建文本文件默认 mode `0600`→**`0644`**（替换已有文件保留 rwx 位；敏感文件 `umask 077` 或 `mkdir -m 700` 私有目录）；指南 +1 `v0.4.0-rc.2/new-text-file-permissions`；其余 14 面零 diff（闸门 blob 第 22 连续、会话格式 4、缝 147、槽 161、event 66 SHA 全不变、primitives 224、errors 54、包 457、vendor 零 diff）。
  - **`VD-030-041-01`**（a1 数据面）槽 161→**163**（+`permission.confirmation.content`、+`tool.call.annotation`）；primitives 导出 224→**229**（+`DisclosureAccessoryProvider`、+`DisclosureAccessoryProviderProps`、+`PermissionIconAutoReviewOffMedium`、+`PermissionIconAutoReviewOffRegular`、+`RiskConfirmationRemember`）；缝 147→**149**（+`cuaTools`、+`deepseekAccountNotifications`）；包 457→**460**（+`deepseek-account-notifications`/`tool-cua`/`shell-local`）；指南 336→**353**（+17 全挂 0.4.1-alpha.1）；工具目录变；闸门 blob 第 23 连续、errors/persistence/DOM 锚/locale/skill 缝零 diff。
  - **`VD-030-041-02`**（Cordis `4.3.1-alpha.1`，vendor 61 files 实改）`CordisError`→`FiberError`（跨 copy `FiberError.is`）；`INACTIVE_EFFECT` 拆 `NOT_LIVE`/`DISPOSED`；`fiber.uid`→`fiber.id`、`assertActive`→`assertLive`、`runtime.fibers` 变 Set、`ctx.bail/serial` 遇 `false` 即停、`isBailed`→`!isNullable`、live fiber signal 进 `UNLOADING` 同步 abort。
  - **`VD-030-041-03`** `agentPresets.recompose`→`agentPresets.select(agent,id)`（自动记 `agent-preset/selected`；`agent-preset/locked`）。
  - **`VD-030-041-04`** 原生 CUA 改 preset opt-in：显式挂 `@deepseek-ai/dsh-tool-cua`；Minimal 默认无 `cua_run_code`。
  - **`VD-030-041-05`** Web/Desktop 默认 Agent Mode（`ptc`）、`standard`→Legacy、`minimal` 隐藏、内置 Creator（`cordis`）移除。
  - **`VD-030-041-06`** `writeText`/`writeBytes` 第三参必填 `FsWriteOptions { createMode, expected? }`（缺省 `FS_INVALID_ARGUMENT`）；SSH protocol 4 + `helperHash`、exec host protocol 2.0。
  - **`VD-030-041-07`** `SessionSnapshot.pendingSubmissions`→`inbox: InboxDisplay`、`PendingSubmissionPlacement` 去 `'transcript'`、`ChatFlowOwnerProps.admittingInputs` 必填。
  - **`VD-030-041-08`** `dsh-bash-local`/`dsh-pwsh-local` 需 peer `dsh-shell-local`；删 `assertServiceable*Config` → `ctx.shell.resolve()`。
  - **`VD-030-041-09`** DeepSeek 账号服务收敛：`resolveRequestCredential`/`openChatHistoryExport`/通知三方法移出 `ctx.deepseekAccount`；通知走 `ctx.deepseekAccountNotifications` + 浏览器 `remote.accountNotifications`。
  - **`VD-030-041-10`** Auto 按 response 整体 review；**`-11`** 浏览器 unary Remote 二进制改 `Blob`；**`-12`** pi-ai 1.12.0 目录删 22 模型；**`-13`** `SourceErrorCode` 去 `SOURCE_DISPOSAL_FAILED`；**`-14`** 侧栏文本预览走 Code viewer；**`-15`** `IWorkspaces.insideInstallationDirectory` + `workspace/installation-directory`。
- **数据层（`dsh-docs-deliverables`）**：新增 `source-analysis/v0.4.0-rc.2/README.md`、`source-analysis/v0.4.1-alpha.1/README.md`；`source-analysis/README.md` 版本矩阵 +2 行、Breaking 速查 +2 行（并修好 3 条旧坏行）+ 轮次注；`plugin-framework/v0.4.0-migration.md` 追加 §二十；新增 `plugin-framework/v0.4.1-migration.md`；`compatibility-guide.md` 追加 §四十（rc.2）/ §四十一（a1）；`plugin-framework/README.md`、根 `README.md` 目录/指针/批次；`v0.2.2-migration.md`（primitives +5）、`v0.2.3-migration.md`（缝 149）各补记。
- **技能侧**：`dsh-plugin-peer-adapt` SKILL（contentVersion 0.2.16 → **0.2.17**；contentUpdated 2026-12-30；新增 rc.2/a1 两条要点、description 与台账引用更新）；`host-matrix.yaml` 新增 `dsh-0.4.0-rc.2` / `dsh-0.4.1-alpha.1` 两条目；`dsh-host-internals/references/anchors.md` 追加两段漂移对照、`routing.md` 追加 6 行；`dsh-plugin-dev` SKILL（contentVersion 0.2.15 → **0.2.16**；§2 新锚、§7 新增 5 条禁则）与 `references/family-tab-contract.md` §14、`settings-surface-wiring.md` / `three-generation-settings-waist.md` 补记。
- **台账**：`maintenance/skill-anchor-map.yaml` 新增 5 claims（`text-file-permissions-040rc2`、`zero-fact-diff-040rc2`、`contract-facts-041a1`、`slots-primitives-seams-041a1`、`cordis-fiber-041a1`）→ 85 claims；`maintenance/facts.json` 新增 9 facts（rc2 2 + a1 7，`line` 分别 0.4.0 / 0.4.1）→ 52 facts / 184 feeds；`check-fact-drift` 通过。
- **部署对齐**：`node scripts/deploy-skills.mjs --apply` 后 `--check` 通过。

## [0.4.1] - 2026-12-27（0.4.0 线三车同步：0.4.0-alpha.2 功能面大车 / 0.4.0-alpha.3 类型面收口 / 0.4.0-rc.1 零动作车；VD-030-040-15 ~ -29）

- **`package.json`**：`version` 0.4.0 → **0.4.1**；`engines.dsh` 保持 `>=0.1.0-rc.8 <0.5.0-0`（0.4.0 线各 tag 均覆盖）。
- **新增 15 卡（`version-delta-ledger.md` §18 = alpha.1→alpha.2 10 卡、§19 = alpha.2→alpha.3 3 卡、§20 = alpha.3→rc.1 2 卡；总 155 卡 / VERIFIED 149）**：
  - **`VD-030-040-15`**（alpha.2）Cordis `4.2.2-alpha.4`：Timer 服务键 `timer` → **`std:timer`**（读 `ctx.std.timer`，`ctx.timer` 消失；`inject: ['timer']` 不激活；`ctx.timeout/interval/throttle/debounce/setTimeout/setInterval` 仍挂 `ctx` 但须 inject `std:timer`）；加性 `ctx.std` / `ctx.reflect.namespace()` / `ctx.fiber.signal|task`。
  - **`VD-030-040-16`**（alpha.2）Forge 拆六子服务 `ctx.forge.{status,actions,code,review,discussion,viewer}`（+6 缝），六处改名（`readReview→review.read` 等），`findByHead` 改 resolve `ForgeFailure`（`FORGE_PROVIDER_UNAVAILABLE` / `FORGE_INVALID_ARGUMENT`）。
  - **`VD-030-040-17`**（alpha.2）新缝 `ctx.sessionSearch` + 新包 `dsh-session-search`/`-sqlite`；删一元 `session/search` → 流式 `session/searchStream`；`session_search`/`session_event_search` 删 `availability`/`event_types`/`event_surfaces`/`surfaces` 加 `fields`。
  - **`VD-030-040-18`**（alpha.2）Node PTC 只留 `scoped-repl`：删 `executionMode`/`scriptPersistence`/`replScoped` 与 `./configuration`；`CuaAccess.ptcConfiguration()` 去 `writable`。
  - **`VD-030-040-19`**（alpha.2）`ctx.agentLoop.create()` 删 → `ctx.agents.create({ sessionId, agentOptions, meta })` 返回 `AgentHandle`（`handle.agent`）。
  - **`VD-030-040-20`**（alpha.2）Workspace Files 六 RPC 改 `(sessionId, { path, hostId? }, ...)`、`WorkspaceFileScope.workspaceRoot` 删改 `roots`；`workspace/session-stop` 改 `{ sessionIds }`、job kill 理由 `session stopped`。
  - **`VD-030-040-21`**（alpha.2）Subagent 本地 fork 继承扩大到 `startActivation()` 前全部事件（`agent-preset/locked`）；Team 模式默认写 `agent-team.defaultEnabled`、`TeamService.Config()` 返回活引用。
  - **`VD-030-040-22`**（alpha.2）Web 组合：`client-commands` 行须在 `ui-commands` 之前、`input-trigger` 服务独立包；`conversation.view` 滚动标记只认 scrollport、`data-conversation-composer-overlay` 删除。
  - **`VD-030-040-23`**（alpha.2）CUA 预构建 helper（`buildTimeoutMs`/`sourceSigning` 被忽略、删 `buildNativeExecutable`）；compaction 触发公式不扣输出上限、默认 `thresholdRatio` 0.9 / `headroomTokens` 32768。
  - **`VD-030-040-24`**（alpha.2 数据面）缝 141→**148**（+7 / −0）、槽 160→**161**（+`conversation.input.reference.icon`，`shell.overlay` occupant +1，`sidebar.workspaces` ownerProps +`collapsed`）、event 66→66 但 **11 个 SHA 换值**、包 450→**457**（+7）、指南 318→**333**（+15）、工具目录仅 `tool-session-query` 行变；闸门 blob 第 19 连续。
  - **`VD-030-040-25`**（alpha.3）LLM 四张 map 的 `declare module` 改到 **`@deepseek-ai/dsh-llm/types`**（仅 TS，别混用两名）；**`VD-030-040-26`** transcript 宽度变量在 Chat 消息列被重置（指南挂 alpha.2 目录、本车落地）；**`VD-030-040-27`** 缝表 −`ctx.config`（148→147，声明搬家 API 仍在）+ 内部性能/CSS；闸门第 20 连续、包 457→457、指南 335（+2）。
  - **`VD-030-040-28`**（rc.1 零事实 diff）全部 16 面零 diff、477 files = 473 清单版本串 + 4 欢迎语文案/测试；**`VD-030-040-29`** vendor 18 包转正 cordis `4.3.0` 仅版本串 + 枚举补 `0.4.0-rc.1`；闸门第 21 连续、指南 335、包 457；npm（2026-12-27）`latest`=0.3.0-rc.5、`alpha`=0.4.0-alpha.3、`next`=0.4.0-rc.1。
- **勘误**：`ctx.root` 自 0.4.0-alpha.1 起已是 symbol-only `ctx[Context.root]`（旧卡/旧锚写「仍 property」有误），alpha.2/alpha.3/rc.1 实测相同。
- **数据层（`dsh-docs-deliverables`）**：新增 `source-analysis/v0.4.0-alpha.2/README.md`、`v0.4.0-alpha.3/README.md`、`v0.4.0-rc.1/README.md`；`source-analysis/README.md` 版本矩阵 + Breaking 速查各 +3 行 + 轮次注；`plugin-framework/v0.4.0-migration.md` 追加 §十六～§十九；`compatibility-guide.md` 追加 §三十七～§三十九；`plugin-framework/README.md` 与根 `README.md`（目录树、板块、推荐路径、版本说明、增量批次、footer）同步。
- **技能侧**：`dsh-plugin-peer-adapt` SKILL（contentVersion 0.2.15 → **0.2.16**；症状路由 +15 行；核心定论第 8 条补 alpha.2/alpha.3/rc.1 与勘误、新 npm 通道；155 卡）；`host-matrix.yaml` 新增 `dsh-0.4.0-alpha.2` / `dsh-0.4.0-alpha.3` / `dsh-0.4.0-rc.1` 三条目与顶部注；`dsh-host-internals/references/anchors.md` 追加三段漂移对照 + `routing.md` 追加 6 行跨代适配；`dsh-plugin-dev` SKILL（contentVersion 0.2.14 → **0.2.15**；§2 新锚、§7 新增 5 条禁则、枚举清单补三行）与 `references/family-tab-contract.md` §13。
- **台账**：`maintenance/skill-anchor-map.yaml` 新增 13 claims（a2 8：`timer-service-key-std-040a2`、`forge-six-domains-040a2`、`session-search-service-040a2`、`ptc-scoped-repl-only-040a2`、`agent-loop-create-moved-040a2`、`workspace-files-location-and-session-stop-040a2`、`subagent-team-web-cua-compaction-040a2`、`contract-facts-040a2`；a3 3：`llm-type-map-declarations-040a3`、`transcript-width-variables-040a3`、`contract-facts-040a3`；rc1 2：`zero-fact-diff-040rc1`、`vendor-graduation-040rc1`），总 80 claims；基准仓 tag 计数 53 → **56**。`maintenance/facts.json` 新增 13 facts（共 43 facts / 152 feeds），并引入 `line` 字段区分 0.3.0-rc.1 与 0.4.0-rc.1 的 `rc1` 车号；`facts-render.mjs` 的 `factsForCar` 按 `line` 过滤（`LEGACY_LINE` 兼容存量）。
- **部署对齐**：`node scripts/deploy-skills.mjs --apply` 后 `--check` 通过（5 skills 逐字一致，EOL 不敏感）。

## [0.4.0] - 2026-12-24（0.4.0-alpha.1 开线车 + 0.3.0-rc.5 收尾车：Cordis 4.2.2-alpha.3 / workflow·ralph 移除 / exec-host-policy / Workspace v3 / auxiliary-model；VD-030-030-25 ~ -27、VD-030-040-01 ~ -14）

- **`package.json`**：`version` 0.3.9 → **0.4.0**；`engines.dsh` `>=0.1.0-rc.8 <0.4.0-0` → **`>=0.1.0-rc.8 <0.5.0-0`**（⚠ `0.4.0-alpha.1` > `0.4.0-0`，旧上界在 0.4.0 线宿主同样拒载）。
- **新增 17 卡（`version-delta-ledger.md` §16 = rc.4→rc.5 3 卡，§17 = rc.5→0.4.0-alpha.1 14 卡）**：
  - **`VD-030-030-25`**（rc.5）`pwsh` 的 `description`：模型 schema 仍必填（`required: ['description','command']`），执行期/回放接受省略（`PwshToolArgs.description?: string` `:85`；传入空白串/`null`/数字仍拒；内联 `presentCall` 省略时前景卡无 `description` 键 `:617`、后台卡无 `content` 键 `:611`；`:640` 把模型 `required` 补回）——rc.4 `bash` 的镜像。
  - **`VD-030-030-26`**（rc.5）终端卡模型：省略 description 的一次性命令识别**不再限定 `bash`**（`oneShot` 只看 `'kind' in block` 且结果绝对 `meta.cwd`，`:214`）；新增 `PROMOTED_MARKER`（`:255`，尾标 `[still running after …ms; moved to background job …]` 须在输出末尾）；`isSpilledShellCall` 改名扩义为 **`isStatuslessShellCall`**（`:264`/`:352`）——前景 `bash`/`pwsh` 转后台的结果留在通用行、不推断退出码；`bash-sample.tsx` 只跟改导入名；`ui-tool` 的 `./client` 入口与 `exports` 未改（内部模块符号）。
  - **`VD-030-030-27`**（rc.5）零 diff 清单：闸门 blob 第 **17** 连续、会话格式 4、`engines.node` 值、缝 140/槽 152/持久化/工具目录/config-catalog/primitives/错误码/设置核心/`ctx.root`/DOM 行号/指南 283/包 452→452；450 个 `package.json` 仅 `version` 行；npm 2026-12-24：`latest`=0.3.0-rc.4、`next`=0.3.0-rc.5、`alpha`=0.4.0-alpha.1。
  - **`VD-030-040-01`** ⚠ 跨 minor：`<0.4.0-0` 对 `0.4.0-alpha.1` 同样拒载 → **`<0.5.0-0`**；闸门 blob `2e4ca5736a77` 第 **18** 连续但版本串换线；`SESSION_FORMAT_VERSION` 4（`:93`）、`engines.node` 值不变、`error.ts`/`settings` 零 diff。
  - **`VD-030-040-02`** 能力缝 **140→141**（+`ctx.auxiliaryModel`/`ctx.execHostPolicy`/`ctx.worktreeUi`，−`ctx.toolExecHosts`/`ctx.workflowEngine`）。
  - **`VD-030-040-03`** 槽 **152→160**（+9/−1，删 `connectors.actions`）。
  - **`VD-030-040-04`** 持久化 **65→66 event**（+`environment/change`，5 SHA 换值）。
  - **`VD-030-040-05`** Cordis `4.2.2-alpha.3`：关联服务键 `.`→`:`（`remote:<ns>`/`connection:authentication`/`uiSession:<name>`；`.` 静默归一**是临时的**）。
  - **`VD-030-040-06`** `ctx.on/once` 第三参须 `EventOptions` 对象（boolean `true` 不再 prepend）；删 `agentCarrier` → `scopeTarget(agent, agent)`、删 `parentAgentOptionsForDelegation`。
  - **`VD-030-040-07`** `workflow`/`ralph` 整族移除（6 包删、`ctx.workflowEngine` 消失、ralph bundle 打开 profile 自动移除）。
  - **`VD-030-040-08`** `tool-exec-host`→`exec-host-policy`、`ctx.toolExecHosts`→`ctx.execHostPolicy`，会话级允许主机列表默认仅本机、越界 `HOST_NOT_ALLOWED`、`allowHostSwitch` 删。
  - **`VD-030-040-09`** Workspace/Schedule 存储域 v3（`Workspace.path`/`status()` 删、旧版拒读、`workspaceId`；worktree 拆 `ctx.worktreeUi`/`dsh-client-ui-worktree`）。
  - **`VD-030-040-10`** Agent 工厂 `AgentFactory.start()`、`ctx.agents.register` 删→`registerTestAgent`、`agent/request-error`→`agent/request-finish`（`reason: FinishReason`/`config: LlmCallConfig`）、子代理去 `outputSchema`。
  - **`VD-030-040-11`** 新包 `@deepseek-ai/dsh-auxiliary-model` + `ctx.auxiliaryModel`：标题/Timeline/翻译默认改走 DeepSeek Flash、翻译 provider→`llm`、退役字段令插件校验失败不启动。
  - **`VD-030-040-12`** `@deepseek-ai/dsh-agent-tool-presentation` 退役 → 直写 `tool-registry-native`/`tool-registry-ptc`。
  - **`VD-030-040-13`** 其余 17 篇指南批（session/fork/persistence、compaction、credentials、CUA `normalized`/系统输入默认开、`JobRegistry.detach()`、`newFilePreview` 失效、pi-ai 1.10/1.11）。
  - **`VD-030-040-14`** primitives **+4**（`FailureNotice`/`useRetryNotice`/`useRetryMenu`/`MenuRetry`）；DOM 锚 `711/761/897/903` → **`578/629/861/866`**（`.detailSections` 仍在、CSS `:1739` 仍 flex）；工具包行 39→37；包 **452→450**（+6/−8）。
- **数据层（`dsh-docs-deliverables`）**：新增 `source-analysis/v0.3.0-rc.5/README.md` 与 `source-analysis/v0.4.0-alpha.1/README.md`；`source-analysis/README.md` 版本矩阵 + Breaking 速查各两行 + 轮次注；`plugin-framework/v0.3.0-migration.md` 增 §二十二（rc.5；原可复核命令节顺延 §二十三并加 rc.5 命令块）；**新增 `plugin-framework/v0.4.0-migration.md`**（0.4.0 线迁移总览，15 节）；`plugin-framework/compatibility-guide.md` 增 §三十五（rc.5）与 §三十六（0.4.0-alpha.1）；`plugin-framework/README.md` 与根 `README.md`（目录树 + 「最新版本」指针 + 更新注）。
- **技能侧**：`dsh-plugin-peer-adapt` SKILL（contentVersion 0.2.15；症状路由 +19 行；核心定论第 8 条补 rc.5 与 0.4.0-alpha.1；140 卡/VERIFIED 134）；`host-matrix.yaml` 新增 `dsh-0.3.0-rc.5` / `dsh-0.4.0-alpha.1` 两条目并刷新 `dsh-future`；`dsh-plugin-dev` SKILL（contentVersion 0.2.14；§2 补 rc.5 与 0.4.0-alpha.1 锚、§7 新增 4 条禁则并改枚举/上界条）；`dsh-plugin-dev/references/{family-tab-contract.md,settings-surface-wiring.md}` 各追加 §12/§13；`dsh-host-internals` SKILL（contentVersion 0.2.7；公告两车）+ `references/anchors.md` 追加两段漂移对照。
- **台账**：`maintenance/skill-anchor-map.yaml` 新增 9 claims（rc.5 3 张：`pwsh-description-optional-030rc5`、`terminal-card-statusless-030rc5`、`zero-fact-diff-030rc5`；alpha.1 6 张：`cross-minor-peer-upper-bound-040a1`、`contract-facts-040a1`、`cordis-vendor-040a1`、`removed-surfaces-040a1`、`auxiliary-model-040a1`、`client-dom-primitives-040a1`）→ 67 claims，基线 tag 53 个（shallow 5 边界）；`maintenance/facts.json` 新增 rc5 3 facts（`rc5-pwsh-description-optional`、`rc5-terminal-card-statusless`、`rc5-zero-diff`）与 a1 6 facts（`a1-cross-minor-peer-upper-bound`、`a1-contract-facts`、`a1-cordis-vendor-changes`、`a1-removed-surfaces`、`a1-auxiliary-model`、`a1-client-dom-primitives`）并把 `rc4-zero-diff-and-channel` 的 SKILL feed expect 更新为 `第 **18** 个连续` → 30 facts / 87 feeds；`scripts/check-fact-drift.mjs` 的 fact id 正则从 `rcN-…` 放宽到 `(?:rcN|aN|bN)-…`（与 `facts-render.mjs` 的 car 口径对齐，a1 车才能入表）；`sync.mjs --check` 对本车通过。
- **部署对齐**：已部署副本 `~/.agents/skills/dsh-version-docs-sync/{SKILL.md,scripts/sync.mjs}`（2026-12-20 外置根发现修正）回灌仓内 `skills/dsh-version-docs-sync/`，其余 8 个本次改动技能文件经 `scripts/deploy-skills.mjs --apply` 覆盖到 `~/.agents/skills/`，`--check` 5 个 skill / 50 个文件逐字一致。


---

## [0.3.9] - 2026-12-18（0.3.0-rc.4 bash `description` 执行期放宽车：VD-030-030-22 ~ -24 + facts 回填）

- **新增 3 卡（`version-delta-ledger.md` §15，线内断代 rc.3→rc.4，tag `22a53e17f6`，PR #10727）**：
  - **`VD-030-030-22`** `bash` 的 `description`：模型 schema 仍必填（`required: ['description','command']`、描述文本不变），**执行期/回放接受省略**（`BashToolArgs.description?: string`；传入空白串仍拒、`null`/数字仍被 schema 拒）；`presentCall` 省略时前景卡无 `description` 键、后台卡无 `content` 键；`:656` 把模型 `required` 补回是**有意分开**。
  - **`-23`** 终端卡模型 `shellCall(block, parsed)`：省略 `description` 不再一律当持久 shell——仅当 `name==='bash'` 且结果块 `meta.cwd` 是绝对路径才当一次性命令（显示 cwd/输出/退出码），否则 `persistent:true` 通用行；传入 `null`/空白一律退回通用行。
  - **`-24`** 零 diff 清单：闸门 blob `2e4ca5736a77`（第 **16** 个连续同 blob tag）、`SESSION_FORMAT_VERSION` 4、`engines.node` **值** `^24.22.3 || >=26.13.1`、缝 140、槽 152、持久化、工具目录、config-catalog、primitives、错误码、设置核心、`ctx.root`、详情页行号（711/761/897/903）、指南 283→283（+0 篇）、包结构 452→452（450 个 `package.json` 仅 `version` 行）；npm `latest`=0.3.0-rc.3、`next`=0.3.0-rc.4、`alpha`=0.3.0-alpha.1（本车起 `latest` 与 `next` 分开）。
- **数据层（`dsh-docs-deliverables`）**：新增 `source-analysis/v0.3.0-rc.4/README.md`；`source-analysis/README.md` 版本矩阵 + Breaking 速查各一行 + 轮次注；`plugin-framework/v0.3.0-migration.md` 增 §二十一（原可复核命令节顺延为 §二十二，并加 rc.4 命令块）；`plugin-framework/compatibility-guide.md` 增 §三十四；`plugin-framework/README.md` 与根 `README.md`（目录树 + 最新指针 + 更新注）。
- **技能侧**：`dsh-plugin-peer-adapt` SKILL（contentVersion 0.2.14；症状路由 +3 行；核心定论第 8 条补 rc.4；123 卡/VERIFIED 117）、`host-matrix.yaml` 新增 `dsh-0.3.0-rc.4` 条目、`dsh-host-internals` anchors 新增 0.3.0-rc.4 漂移段 + SKILL 公告（contentVersion 0.2.6）、`dsh-plugin-dev` SKILL §7 补 rc.4 一条禁则 + 枚举清单（contentVersion 0.2.13）。
- **台账**：`maintenance/skill-anchor-map.yaml` 新增 3 claims（58 claims）、基线 tag 记 51 个（shallow 2 边界）；`maintenance/facts.json` 新增 rc4 3 facts（21 facts / 51 feeds）。
- 闸：`verify-layout` / `check-anchor-map` / `check-fact-drift` 全绿；`sync.mjs --check` 缺口 0；部署副本 `deploy-skills --apply` 后 `--check` 全绿。

---

## [0.3.8] - 2026-12-17（车次事实单源化：facts.json + check-fact-drift 闸 + 部署一致性闸）

- **新增机器层事实表 `maintenance/facts.json`**：rc.1 / rc.2 / rc.3 三车共 **18 条事实 / 38 条 feed**，每条 = `car` + `claim` + `primary{repo,path,anchor}` + `values{}` + `feeds[{repo,path,anchor,expect}]`。主位（唯一详述处）与指针分离，`id` 规则 `<car>-<slug>`，与既有 `VD-030-030-*` 命名零交集。
- **新增内容一致性闸 `scripts/check-fact-drift.mjs`**（151 行）：同一事实在其全部 feed 位置的取值必须一致（path 存在 → anchor 标题命中 → 该节含 `expect`），并校验 `见 \`<path>\` §<anchor>` 指针语法。当前 `check-fact-drift OK: 18 facts / 38 feeds 一致`；破坏自证：把 rc.3 缝计数期望改成 `139 → 141` → exit 1，还原 → exit 0。
- **`verify-layout.mjs` 增 D6/D7**：D6 = `maintenance/facts.json` 存在且结构合法；D7 = 每个 feed 的文件存在（沿用 D5「兄弟仓缺失则 skip 并打印原因」语义）。删掉 facts.json → 必红；单仓 checkout → skip 不误报。
- **叙事收敛（canary = rc.3）**：`compatibility-guide.md` §三十三 表收敛为「接缝 → 一句判据 → VD id」三列（计数 `139 → 140` / `151 → 152` 仍是主位）；`v0.3.0-migration.md` 只在车次综述保留全部计数，其余补丁句改一句 `见 §二十 20.1`；`source-analysis/v0.3.0-rc.3/README.md` 的 §复核命令整块换成指针（命令体唯一真源 = `maintenance/skill-anchor-map.yaml` 的 `evidence`）；peer-adapt 症状路由表 rc.3 行只写「症状 → VD id」；`plugin-dev` 内「false→true + 影响」全目录只剩 §7 一处；`host-internals/anchors.md` rc.3 漂移表只留 3 列路径映射；数据仓两处 rc.3 行不再复述 commits/files 数值。
- **`sync.mjs` 计划增「⑤ 本车事实清单」**（渲染拆到新模块 `scripts/facts-render.mjs`，sync.mjs 983→992 行不破 1000 行硬规）：输出 fact id / 主位 / feeds，使每轮要改的位置可数；历史车无 facts 登记时**降级为提示**；`--check` 在目标车缺 facts 时 exit 2。
- **新增部署一致性闸 `scripts/deploy-skills.mjs`**（92 行）：以仓内 `skills/*` 的 5 个目录名为主键，与 `~/.agents/skills/<name>/` 逐文件 EOL 不敏感比对，`--check` / `--apply`；**不反向清点部署目录**（那里还有别的来源的 skill）；部署根缺失 → skip 并打印原因。`--check` 已接进 `npm run verify`，**不进 `prepack`**（部署路径机器特定）。
- 闸：`verify-layout` / `check-anchor-map` / `check-fact-drift` / `deploy-skills --check` 全绿；`sync.mjs --check` 的 `--check` 语义与退出码见 §验证。

---
## [0.3.7] - 2026-12-16（补 rc.3 在 plugin-dev 设置面分片的缺口：「默认 false」已作废）

- **修一处双源不一致**：`skills/dsh-plugin-dev/SKILL.md` §2/§7 已按 0.3.0-rc.3 写明「`ui-cua.enabled` 与 `offerSkill` 自 rc.3 起默认 **true**」，但 §3 指向的分片 `references/settings-surface-wiring.md` 仍停在 rc.2 的「默认 false」并只引到迁移总览 §十九 ——照分片动手会写出「升级后 CUA 自己开了」的回归。本轮在该分片新增 **§12 0.3.0-rc.3 锚点刷新**（DOM 锚未漂 711/761/897/903、CSS 零 diff；默认值翻转、`appCastOverlays`+`app-cast.overlay` 成对、宿主级提问/审批超时、`chat` preset 收紧工具面），并把 §11 那行的「默认 false」标注为 rc.2 口径 + 指向 §12；处方指针补 `VD-030-030-16`。
- 闸：`verify-layout` OK（5 skills, v0.3.7, no drift）、`check-anchor-map` OK（55 claims，VERIFIED:47）。

---

## [0.3.6] - 2026-12-16（0.3.0-rc.3 Computer Use 收口车：VD-030-030-15 ~ -21；并补齐 sync 工具的「版本登记面」）

- **sync 工具补全落地地点（本轮第一件事）**：`skills/dsh-version-docs-sync/scripts/sync.mjs` 新增 `LEDGER_OUTPUTS()` 与计划 **②b 版本登记面**——把「与面无关但每轮必落」的七处登记文件算进计划并并入 ④ 动作清单：`source-analysis/v<ver>/README.md`（新建）、`source-analysis/README.md`（矩阵 + Breaking 速查）、`plugin-framework/v<线>-migration.md`、`plugin-framework/compatibility-guide.md`、`plugin-framework/README.md`、根 `README.md`（目录树 + 批次 + 「最新版本」指针）、`maintenance/skill-anchor-map.yaml`；模板项用 `pathTemplate` 提交（D5 闸据此区分「现在就该存在」与「本轮要新建」），`create` 标记按文件是否真实存在计算。`outputs-registry.md` 同步改成分层表述（面驱动 / 版本登记面，后者标 🅑）。
- 新增 7 卡（`version-delta-ledger.md` §14，线内断代 rc.2→rc.3）：
  - **`VD-030-030-15`** 新缝 `ctx.appCastOverlays`（139→140）+ 新 keyed 槽 `app-cast.overlay`（151→152，scope root、已占 `cua-pointer`、`replaceRisk: shadows-shipped-ui`）：Host `register({key,watch})` 与 Client 槽**必须成对**，只做一半静默失效且不报错。
  - **`-16`** 阻塞提问/审批的宿主级期限：`AskUserQuestionRequest` 变 `wait`/`timeoutMs` 互斥联合，新 `QuestionTimeoutId`/`QuestionTimeoutEvent`、新 Remote `watchTimeout`/`holdTimeout`，到期 `ASK_TIMED_OUT` 且 **Turn 保持活跃**、不写权限决定；Client `autoReject`/`rejectCountdown`；CUA `approvalTimeoutMs` 默认 30000（仅挂 `ui-cua` 的 profile 生效）。
  - **`-17`** ⚠ 两个默认值翻转：`ui-cua.enabled` **false→true**、CUA `offerSkill` **false→true**（编译期完全无感，只在升级那一刻改行为）。
  - **`-18`** 内置 `chat` preset 收紧工具面：只留 `web_search`/`web_fetch`（其余 `UNKNOWN_TOOL`）、不发 CWD 行；新配置 `tool-registry-native.allow` / `working-directory-context.required`。
  - **`-19`** 零 diff 清单：闸门 `2e4ca5736a77`（第 15 连续）、会话格式 4、`engines.node` **值**、工具目录、primitives、设置核心、`ctx.root`、persistence、详情页行号（仍 711/761/897/903）、**包结构 452→452**。
  - **`-20`** 指南目录名陷阱**第七例（三连）**：`chat-tools`/`computer-use-skill`/`cua-default-enabled` 全挂 `v0.3.0-rc.2/` 目录、全落地在 rc.3。
  - **`-21`** CUA 首次使用提示 / `cua-animations` 双 compile 工程 / 原生层大改——对外契约零动作。
- `dsh-plugin-peer-adapt`：路由表 +7 行、核心定论第 8 条补 rc.3 段（闸门第 15 连续 / 上界须 `<0.4.0-0` / 通道 `latest=next=0.3.0-rc.3` / 指南第七例）、`host-matrix.yaml` 新增 `dsh-0.3.0-rc.3` 条目、卡片统计 120 / VERIFIED 114。
- `dsh-plugin-dev`：§2 补 rc.3 实测锚（行号未漂 → §3 order 手法零动作）；§7 新增三条禁则（把旧默认 false 当契约 / 只注册槽不做 Host source / 在 Chat 里指望非 Web 工具）；`family-tab-contract.md` 新增 §11（`app-cast.overlay` 是别人的 children 槽，别与 `shell.overlay` 混）。
- `dsh-host-internals`：SKILL 新增 rc.2/rc.3 联合公告；`anchors.md` 新增 rc.3 漂移对照表（缝 +1、槽 +1、提问面互斥联合、CUA 默认值与 `approvalTimeoutMs`、`working-directory-context.Config`、config-catalog 207→209、指南 280→283）。
- `skill-anchor-map.yaml`：新增 5 条 rc.3 claim（叠加层缝+槽 / 阻塞审批期限 / 两个默认值翻转 / chat preset 白名单 / 指南第七例），基线 tag 计数 49→50 并登记 `2026-12-16 fetch 0.3.0-rc.3`。
- **数据层成对补（`dsh-docs-deliverables`）**：新建 `source-analysis/v0.3.0-rc.3/`；`source-analysis/README.md` 补 **rc.2 漏登的矩阵行与 Breaking 速查行** + rc.3 两行；`plugin-framework/v0.3.0-migration.md` 新增 §二十（+rc.3 命令块，原命令节改 §二十一）；`compatibility-guide.md` 新增 §三十三（12 行）；`plugin-framework/README.md` 与根 `README.md`（三处指针）同步。

## [0.3.5] - 2026-12-17（0.3.0-rc.2 CUA 转内置设置车：VD-030-030-08 ~ -14）

- 新增 7 卡（`version-delta-ledger.md` §13，线内断代 rc.1→rc.2）：
  - **`VD-030-030-08`** `@deepseek-ai/dsh-cua-bundle` 整包退役：Computer use 收进内置插件设置 `ui-cua` 行的 **`enabled`（默认 false）**，替代 patch = `@deepseek-ai/dsh-web-app/cua.patch.yml`；profile 由 `packages/boot/app-boot/src/migrate-cua.ts` 自动迁移（选中过 → 插行 + 打开；仅依赖残留 → 只删依赖不开）。
  - **`-09`** 槽 +1 `plugins.item.control`（keyed/root，已占 key `ui-cua`，卡片头与详情页头共用一个控件）；`plugins.item` +occupant `ui-cua`；`plugins.bundle.activation`/`plugins.bundle.config` 清掉 `dsh-cua-bundle` key。
  - **`-10`** CUA 包群迁址：`experimental/{cua,cua-macos,cua-windows,cua-mcp,cua-animations,app-cast}` → `computer-use/`，`frame-forwarding` → `shared-texture/`，`cua-bundle` 删除；**包名不变，只断路径级引用**。
  - **`-11`** 插件详情页 DOM 锚再漂：`data-plugin-config` 708/758/894/900 → **711/761/897/903**；CSS 零 diff（`.detailSections` 在 `:1604`，纠正旧文 `:1528`）。
  - **`-12`** 零事实 diff 清单：闸门 `2e4ca5736a77`（第 14 连续）、会话格式 4、Node 地板、工具目录、primitives、`error.ts`、`cordis/context.ts`、settings/skill 包；缝表 138 不变（仅 4 行路径改写）；persistence 与 config-catalog **只把 `Sources:` 的 `file:line` 收成 `file`**。
  - **`-13`** 指南 +2 且**两篇都挂已过去版本目录**（`v0.3.0-rc.1/cua-bundle-retired` 落地 rc.2——**第六例**目录名陷阱；`v0.3.0-rc.2/cua-native-cleanup` 讲 `make clean` 报 `unknown entries remain` 的清理四步）。
  - **`-14`** 官方 bundle 分档表变：`EXTENSION_BUNDLES` −`cua-bundle` +`experimental-auto-review`；`EXPERIMENTAL_BUNDLES` −`cua-bundle` −`cua-mcp`；`HIDDEN_BUNDLES` 成员未变。
- **npm 通道结论翻新（2026-12-17 实测，钉 registry）**：`latest` = **0.3.0-rc.2**、`next` = **0.3.0-rc.2**、`alpha` = `0.3.0-alpha.1`——**稳定通道首次换到 0.3.0 预发布线**；`SKILL.md` 核心定论第 8 条与 host-matrix、数据层 `compatibility-guide.md` §三十二同步改判，此前「latest 仍 0.2.2-rc.5」的写法作废。
- 成对改面：数据层新增 `source-analysis/v0.3.0-rc.2/README.md`（含逐条复核命令）、`plugin-framework/v0.3.0-migration.md` §十九、`compatibility-guide.md` §三十二；技能侧 `host-matrix.yaml` 新增 `dsh-0.3.0-rc.2` 条目、`dsh-host-internals/anchors.md` 新增 rc.2 漂移段、`dsh-plugin-dev` 的 §2/§7 与 `family-tab-contract.md` §10、`settings-surface-wiring.md` §11。
- 台账三同步：`package.json` 0.3.4 → 0.3.5；`dsh-plugin-peer-adapt/SKILL.md` `contentVersion` 0.2.10 → 0.2.11 / `contentUpdated` → 2026-12-17；`dsh-plugin-dev` 0.2.9 → 0.2.10；`dsh-host-internals` 0.2.2 → 0.2.3；`dsh-version-docs-sync` 0.1.3 → 0.1.4；卡数 106 → **113**（VERIFIED 100 → 107）。基线推至 **0.3.0-rc.2**（探针仓 49 个 tag）。
- 顺手修一处会误导下一轮的旧事实：`<ws>/deepseek-harness` **当前是 shallow 浅克隆**（`--is-shallow-repository` = true、`.git/shallow` 1 个边界），前几版锚点台账/技能正文写的「完整克隆、非 shallow」已改判——tag 对象与 blob 在本轮范围内是齐的，但「某内容是否存在于更早历史」不能据此下结论。
- ⚠ 未复跑项照实记 PENDING（14 键探针串、rc.2 真机装机验证、`make clean` 残留复现）——不编数。

---

## [0.3.4] - 2026-12-16（0.2.3-alpha.1 侧栏行尾内容槽副作用补遗：VD-022-023-31）

- 新增卡 `VD-022-023-31`（§9 末尾）：`0.2.3-alpha.1` 起 `PanelRow` **无条件**渲染 `span._panelTrailing`（`margin-left:auto`；wide 设备 `min-width:31px`；hover 块把 `_panelEntryWide .panelRow` 右内边距 38px→7px；有 unpin 时 trailing 淡出让位；rail 下变绝对定位角标），行按钮同时加 `aria-describedby`。给 `button._panelRow` 写 `justify-content` 的 client 插件只对没有该 span 的「更多」行生效，`end` 档内容落进 28px unpin 控件下方——**静默失效**（tsc / 控制台均不报）。
- 同卡收录 `0.2.3-alpha.3` 的空槽语义变化：`ui-renderer` 空 list 分支改 `return outlet(...)`、工厂外壳落 `data-slot-factory` → `:empty` / `:not(:has(*))` 判空**永不命中**（alpha.1/alpha.2 命中），以空判据补零宽样式的插件整体空转。
- 处方：trailing 线上无条件清 `margin-left`/`min-width`，规则按 `_panelEntryWide` 收口，`end` 档 `padding-right` 钉回 38px；判线结构优先（`querySelector('button[class*="_panelRow"] [class*="_panelTrailing"]')`）、版本 `window.__DSH_BOOT__.release.version` ≥ `0.2.3-alpha.1` 兜底。
- 成对改面：数据层 `source-analysis/v0.2.3-alpha.1/README.md`（新增 §6 行内副作用段 + 行为对照行 + 即时含义 #12）、`v0.2.3-alpha.3/README.md`（新增 §6 空槽/outlet 锚 + 即时含义 #7）、`plugin-framework/client-ui-extension-seams.md`（新增「侧栏面板行——行内 trailing 槽」附节速查表）。
- 台账三同步：`package.json` 0.3.3 → 0.3.4；`dsh-plugin-peer-adapt/SKILL.md` `contentVersion` 0.2.9 → 0.2.10 / `contentUpdated` → 2026-12-16；卡数 105 → 106（VERIFIED 99 → 100）。基线不变（0.3.0-rc.1）。
- 先例仓：`dsh-sidebar-fold` 0.1.34 切片（`src/client/host-line.ts` + `data-dshsf-host` 三档补偿规则）。

---

## [0.3.3] - 2026-12-13（CI 修复：跨仓 drift D5 在单仓 checkout 下误报）

- `scripts/verify-layout.mjs` 的 D5（sync.mjs outputs 指向真实文件）在 CI 里必然误报：它要读兄弟仓 `../dsh-docs-deliverables`，而 Actions 只 checkout 本仓，于是 `plugin-framework/*` 与 `official-repo/docs/*` 共 8 条全部被判定为「文件不存在」。本版把该段改为**兄弟仓存在才核验**，单仓环境下跳过而不制造假漂移。
- 本地（两仓并列）仍完整核验，判据不变；`npm run verify` 在两种环境下都由真实检查决定退出码。
---

## [0.3.2] - 2026-12-13（0.3.0-rc.1 线内收口车：**零动作车**，唯一实质是「删了什么」）

`dsh-version-docs-sync` 第四轮 `dsh-v0.3.0-alpha.1 → dsh-v0.3.0-rc.1`（`bb6cdc3826`，2026-12-12 18:18 +08，npm **`next`** 现值；`latest` 仍 0.2.2-rc.5、`alpha` 仍 0.3.0-alpha.1）。21 commits / 693 files / +3342 / −3647。

**这一轮的核心结论不是「变了什么」，而是「几乎什么都没变」**：闸门 blob `2e4ca5736a77`（第 **13** 个连续）、`SESSION_FORMAT_VERSION`=4、`engines.node`、`tool-catalog`、`primitives` 导出面、`persistence-catalog`、`settings` 包、`skill` 包、`vendor/cordis/src` **全零 diff**。**本库记录里第一台「代码面零动作车」**——所以本轮的价值全在两条：**说清哪三件事真的要动**，以及**把「删了包但数据面没删」这个陷阱钉死**。

### 新增 7 张 VD 卡（§12，`VD-030-030-01` ～ `-07`）→ 105 卡（VERIFIED 99）

- **-01 `client-ui-rewind` 整包撤场**：alpha.1 刚发的实验包在 rc.1 全删——`ctx.rewind` 缝 **−1**（139→138）、`rewind.rewind` Remote 与 `RewindRequest`/`RewindResponse` 删、`conversation.chat.user-actions` 与 toast 席位的 occupant 清空、包 445→444。**⚠ 但 `SessionOrigin` 仍三变体、`persistence-catalog` 零 diff：删功能 ≠ 删历史数据的解析分支**。
- **-02 槽 +1 `activity.item.actions`**：keyed/session/inline 的行尾操作位，占 key 后**取代该活动每行的 `goto` 箭头**；已占 key `subagents`。
- **-03 CUA 偏好族补齐**：`blockAnimations`（默认 false）、`@Remote animationsAvailable()`、实验缝 `ctx.cuaAnimationPreference`（**由 ui-cua 提供**）。
- **-04 零 diff 清单**：逐面实测，用来**阻止误判断代**。
- **-05 vendor 18 包只改版本串**：cordis `4.2.0-alpha.4`→`4.2.0` 转正，`vendor/cordis/src/**` 零 diff——**不是框架换代**。
- **-06 指南目录名陷阱第五例**：`client-ui-rewind-removed` 挂 `v0.3.0-alpha.1/` 而删包落地在 rc.1。
- **-07 实验区内部改动**：app-cast / cua-animations / cua-windows / ui-subagent / ui-primitives HoverCard——对外零动作。

### 同步面

- `dsh-plugin-peer-adapt`：台账 §12 七卡 + 统计表（105 卡）；SKILL 路由表 +8 行、核心定论第 8 条改写到 rc.1、98→105 卡、tag 数 47→48；`host-matrix.yaml` 新增 `dsh-0.3.0-rc.1` 条目（含五列）+ 溯源头 + `dsh-future` 状态注；`contentVersion` 0.2.8 → **0.2.9**。
- `dsh-host-internals`：`anchors.md` 新增「0.3.0-rc.1 漂移对照」表（12 行：rewind 撤场/槽 +1/CUA/vendor/包/指南 + 「零动作」复核项）；`contentVersion` 0.2.1 → **0.2.2**。
- `dsh-plugin-dev`：`family-tab-contract.md` 新增 **§9**（活动席位族由四件扩成五件、rewind 撤场别删 `origin` 分支、cordis 转正不是换代）；SKILL §7 补两条禁则（**在官方实验包上建依赖**、**把数据面变体跟着代码一起删**）+ 活动席位族补齐 + 闸门连续性改 13 tag；`contentVersion` 0.2.8 → **0.2.9**。
- 数据层（`dsh-docs-deliverables`）：新增 `source-analysis/v0.3.0-rc.1/README.md`（关键事实表 13 行 + 5 个核心变更段 + 影响三档 + 未核实项 5 条 + 复核命令 40 行 + 时间线定位）；`source-analysis/README.md` 矩阵与速查表各插一行（**顺手修掉 alpha.1 行前多出的空行——那处空行把表格截断了**）；`v0.3.0-migration.md` 追加 §十八（收口判定 + 3 个坑 + 零 diff 表 + 指南第五例）与 §十九（rc.1 复核命令）；`compatibility-guide.md` 追加 §三十一（6 行接缝速查）；`plugin-framework/README.md` 索引行与更新注同步。

### 顺带修正

- 本包 `engines.dsh` 上界 `<0.3.0-0` → **`<0.4.0-0`**（这正是本轮 VD-030-030-04 与 VD-023-030-15 反复强调的那条：**闸门 blob 没变 ≠ peer 不用动**；`0.3.0-rc.1` 落在 `<0.3.0-0` 之外会被自己拒载）。
- 技能卡里「闸门 12 tag 连续」的旧口径全部改为 **13**；`host-matrix` 的 tag 总数 47 → 48。

---

## [0.3.1] - 2026-12-12（修掉一处长期假处方：计划指向不存在的文件）

`dsh-version-docs-sync` 的 `settings` 面在 `outputs` 里把设置面三代 waist 分片登记成
`skills/dsh-plugin-peer-adapt/references/three-generation-settings-waist.md`，但该文件
**只在 `dsh-plugin-dev/references/` 下**（`git log --all` 追过两个路径，从 0.1.0 首版起就是
plugin-dev）。后果不是报错，是**每一轮同步都忠实地给出「去改一个不存在的文件」的处方**——
照着做的人会以为改完了。这是本轮最有价值的一条：**工具不会因为输出路径写错而报错，它只会
安静地把人引到空处。**

### 修

- `scripts/sync.mjs` 的 `settings` 面 outputs 路径改正；`references/outputs-registry.md` 同一行同步改正（两处同源，不能只改一处）。
- **`scripts/verify-layout.mjs` 新增 D5 闸**：逐条 `existsSync` 校验 `sync.mjs` 里每个 `outputs` 的 `{repo, path}`（skill 仓 / docs 仓两侧），路径不存在即 FAIL。已做**负向自测**：把路径改回旧值 → `verify-layout FAILED: drift D5: sync.mjs 的 outputs 指向不存在的 skill 文件 → …`，还原后 OK。
- `dsh-version-docs-sync` SKILL §6 新增一条纪律「计划里的路径本身也要验」，`contentVersion` 0.1.2 → 0.1.3；顺手修掉 §3 标题重复粘贴（`## 3. 计划怎么读## 3. 计划怎么读`）。

### 补（0.3.0-alpha.1 那一轮的两处漏项）

- `skills/dsh-plugin-dev/references/three-generation-settings-waist.md` 新增 **§11「0.3.0-alpha.1 复核」**：本车对三代 waist **零动作**（`installSection`/`settingsNamespace` 仍 0 命中、`SettingsForms` `:223`、`configure` `:266` 未漂；settings 包 blob 变了但只改一处 JSDoc），但设置卡「里面放什么」被四个改名打到（exec-host / sessionPanelActivities / sessionData state / agent-loop `agents:` 配置删）。附复核命令。
- `scripts/verify-layout.mjs` 的 D5 闸同时覆盖 docs 仓（`../dsh-docs-deliverables`）——那边没有机械闸，靠这里代管。

---

## [0.3.0] - 2026-12-11（0.3.0-alpha.1 执行宿主改名车）

`dsh-version-docs-sync` 第三轮 `dsh-v0.2.3-alpha.4 → dsh-v0.3.0-alpha.1`（`741a7ae1a5`，2026-12-11 20:59 +08，npm `alpha` 现值；`latest`/`next` 仍 0.2.2-rc.5）。744 commits / 3763 files / +156644 / −34699，**跨 minor 开线首车**。**闸门 blob `2e4ca5736a77`（第 12 个连续 tag）、SESSION_FORMAT_VERSION=4、engines.node 值均未换挡**——但本车主题是「**换命名空间，不换判定逻辑**」，且 **peer 上界 `<0.3.0-0` 失效**。

### 新增 15 张 VD 卡（§11）

- **VD-023-030-01**——`environment*` 全族改名 `exec-host*`：包名、插件 id、缝（`ctx.execHosts`/`execHostOption`/`toolExecHosts`）、事件 `exec-hosts/change`、错误码 `ENVIRONMENT_*`→`EXEC_HOST_*`/`HOST_*`、`ToolDefinition.environment`→`host`、`ctx.tools.setEnvironments`→`setHosts`、`data.environment`→`data.host`、投影 `workingDirectoryHost`/`toolExecHost`、daemon `~/.cache/dsh/daemon/daemon-1.js`。
- **VD-023-030-02**——Session State Map 迁入 `ctx.sessionData`：`register` 取代 `evaluateState`，投影 checkpoint 六方法与 `ProjectionCheckpoint*` 删，`SESSION_STATE_UNREGISTERED` 新码，registry 无 `sessionData` 提供者不激活。
- **VD-023-030-03**——投影停摆单元不再抛（改读 `snapshot.error`/`meta[key].error`）、发布一批一帧且 `seq` 改 watermark。
- **VD-023-030-04**——`cachedPredecessorTitle` 删 → `getProjectionsFromCache(header, keys, { acceptLowerFormatVersion })`。
- **VD-023-030-05**——Agent 创建改 `ctx.agents`；`CONFIGURED_AGENT_IDENTITIES_KEY` 删；**`agent-loop` 的 `agents` 配置删（残留即配置校验失败）**。
- **VD-023-030-06**——子代理 `prepareContinuable()` → `readonly continuable = true`；`childSessionMeta` 去 `isSeeded`。
- **VD-023-030-07**——`ctx.sessionActivities` → `ctx.sessionPanelActivities`；三 client 包删 17 个内部 prop/快照类型再导出。
- **VD-023-030-08**——槽 +5/−0：`conversation.chat.selection-actions`、`activity.item.{content,details,status}`、`devtools.bottom.tab`（与 a.4 的 `activity.icon` 合成席位族四件）。
- **VD-023-030-09**——CWD 上下文行迁新插件 `dsh-working-directory-context`（自建组合要补挂）。
- **VD-023-030-10**——DeepSeek chat 导入 bundle 退役：改挂 `web-app`、上限 512 MiB→5 GiB、新增 `stagingDirectory`、`archive`→`archiveFd`。
- **VD-023-030-11**——pi-ai 1.8→**1.9**（22 删/55 增）、PTC 协议 5→**6**、app-cast 30→15fps、macOS CUA 30s watch、Windows CUA 三码、SSH 设置下沉 `bootstrap.ripgrep.*` 且默认供给托管 Node。
- **VD-023-030-12**——持久化 7 个 SHA 换值（`SessionHeader` 的 `origin` +`rewind`、`user/message` 的 `source` +`latest-reminder`、`workspace-root/change` 加 `host?` 且 `data.environment`→`data.host`）。
- **VD-023-030-13**——`ArraySessionData`/`ReadonlyArraySessionData`/`ReadonlyPersistedSessionData` 构造需第二参数 `service`；服务随 `fiber.restart()` 过期即拒。
- **VD-023-030-14**——Forge：`ForgeFailure['code']`/`ForgeReadiness['state']` 加 `'tool-missing'`；`ForgeViewerQuery` 补三必填；`ChangeRequestSummary` 补 `state`/`createdAt`；`forgePanel.reviewLists` 收 `ForgeReviewQuery`。
- **VD-023-030-15**——⚠ **peer 上界 `<0.3.0-0` 已不覆盖本车**：闸门 blob 一个字没改，但 `0.3.0-alpha.1` 落在 `<0.3.0-0` 之外 → 拒载；跨 0.3 线抬到 **`<0.4.0-0`**。

### 卡片账

98 卡（VERIFIED 92 / FARM 2 / PENDING 4 / UNVERIFIED 0）。`host-matrix.yaml` 新增 `dsh-0.3.0-alpha.1` 条目（generation 3，五列全 VERIFIED）；`dsh-future` 的 status_note 与 MAIN 基线注释同步。

### `dsh-plugin-dev` / `dsh-host-internals` 侧

- `dsh-plugin-dev` SKILL §2 补 0.3.0-alpha.1 锚（DOM 未漂、动的是别的命名空间）；§7 新增三条禁则（peer 上界失效、`agents:` 残留、`sessionActivities` 改名）；`references/settings-surface-wiring.md` 新增 §10（设置面本身零影响 + 六条「卡片里放什么」的连带影响）；`references/family-tab-contract.md` 新增 §8（家族节零影响，但 alpha.4 那两处槽变的后续在本车落地）。
- `dsh-host-internals` `references/anchors.md` 新增「0.3.0-alpha.1 漂移对照」14 行表；`references/routing.md` 新增 4 行跨代处方（exec-host / sessionData state / agents 创建 / 投影改名）；SKILL.md 加命名空间公告。

### 数据层（`dsh-docs-deliverables`）

- 新建 `source-analysis/v0.3.0-alpha.1/README.md`（八块骨架，13 节核心变更 + 22 篇指南分类 + 未核实项 4 条）。
- 新建 `plugin-framework/v0.3.0-migration.md`（0.2.3 → 0.3.0 迁移总览，17 节）。
- `source-analysis/README.md` 版本矩阵与 Breaking Changes 速查各加一行；`plugin-framework/compatibility-guide.md` 新增 §三十「0.3.0-alpha.1 执行宿主改名接缝速查」（14 行）。

### `dsh-version-docs-sync` 侧

- SKILL §6 新增一条纪律：**闸门 blob 没变 ≠ peer 不用动**——本工具报 `gate` 零 diff 只说明判定逻辑没换，不说明判定输入的版本号没跨线（`<0.3.0-0` 在 `0.3.0-alpha.1` 上直接拒载）。这是「零 diff」最危险的漏报形态。
- §2 基线示例与 tag 计数刷新（47 tag / `dsh-v0.3.0-alpha.1`）；`references/outputs-registry.md` 的「面变了先看哪」新增「命名空间改名」一行。
- **修掉一个长期假阳性**：`primitives` 面监视的 `packages/client/ui-primitives/src/index.ts` 自 0.2.3-alpha.3 起已不存在（值导出迁 `src/client/index.ts`），导致每轮都报「⚠ 目标版本已无此路径」——**它不是真变化，是工具路径陈旧**。改监视新路径后，回放 `--baseline dsh-v0.2.3-alpha.4 --target dsh-v0.3.0-alpha.1` 仍在真变化处报红（125 导出面），自证有效。

### 为什么这次要单独记「上界失效」

前三轮（alpha.2 / alpha.3 / alpha.4）的结论都是「闸门 blob 未换挡 ⇒ 判定逻辑零动作，只需补枚举行」。本车 blob **仍然**没换挡，但**判定输入的版本号跨 minor 了**——`<0.3.0-0` 这条此前被本技能当作「唯一安全有界区间」推荐的上界，在 `0.3.0-alpha.1` 上直接拒载。**「闸门没变」与「peer 不用动」是两件事**，这是本轮最贵的教训。

---

## [0.2.9] - 2026-12-08（泛语言适配：语言是渲染时事实）

**不是发版车，是一次缺陷归档**：`mine-dsh-plugins/wpm-levels`（dsh-windows-parallel-mcp）的设置卡片
连续三轮被报「中文翻译不生效 / 界面全英」，排查结论是**字典、清单、门禁全部完好**——坏在运行时
「这次渲染用哪份语料」那一格。原技能库把 locale 面理解成「补语料 + 补清单」，缺了这一格。

### 新增一小节 + 一条禁则

- **`dsh-plugin-dev` SKILL §5「泛语言适配」条**——语言是**渲染时事实**，不是模块加载时快照；宿主在
  `LocaleRuntime.bootstrap` 里才**条件写入** `<html lang>`（值没变就不写），而客户端插件模块在那之前
  就求值完 → 顶层快照读到空串并把 `en` 永久锁死。
- **`dsh-plugin-dev` SKILL §7 新禁则**——⛔ 在模块顶层算一次语言并缓存；候选链 `documentElement.lang`
  → `navigator.languages` → `navigator.language` → `en`，**空 tag 跳过不终止**，`zh-CN`/`zh-Hant` 按
  语言前缀归并；`navigator.language` 只作兜底（它是 OS 语言，不等于 GUI 选的语言）。
- **`references/locale-rollout-9-lang.md` 新增 §0「运行时语言判定通道」**——5 条判据表 + 宿主 asar 实测
  双向证据（宿主写 `<html lang>` 的条件分支、宿主自己也是「DOM lang → 主语言 → en」）+ 回归断言形态。
- **数据层 `plugin-framework/i18n-multilingual-guide.md` 新增 §10**（同一事实的另一出口）——故障链、
  实测锚点、五条判据、破坏自证用例形态、与 §2/§3/§9 的分工（语料 / 选语料 / 宿主能消费几语，三件事）。

### `dsh-version-docs-sync` 侧

- `locale` 面的 `outputs` 补上「泛语言适配」第二站：SKILL §0 判据 + i18n 指南 §10——locale 面变化时
  输出清单从 3 条变 3 条但语义扩了（`outputs-registry` 同步改「第一站/第二站」行）。
- `maintenance/skill-anchor-map.yaml` 新 claim `locale-runtime-html-lang-timing`（status **FARM**：
  宿主源码树不可静态复现，靠 asar 二进制取证 + 插件侧破坏自证），feeds 四个输出面。

### 为什么记成「一因」而不是「补语料」

| 症状 | 真实病因 | 修法 |
|---|---|---|
| 卡片全英，字典在 | 运行时判定锁死 en | 判定挪到渲染时（本节） |
| 切语言后不刷新 | `label` 传了字符串 | `label: () => t()`（§3 Step 3） |
| 只有部分语言可选 | `LOCALE_IDS` 只有 2 语 | 预期不是 bug（§9） |

三者都表现为「翻译不对」，但修法互不覆盖——先按症状分案，别直接补字典。

---

## [0.2.8] - 2026-12-07（0.2.3-alpha.4 Session 数据层拆包车）

`dsh-version-docs-sync` 第二轮 `dsh-v0.2.3-alpha.3 → dsh-v0.2.3-alpha.4`（`da0d984253`，2026-12-05 20:54 +08，npm `alpha` 现值；`latest`/`next` 仍 0.2.2-rc.5）。737 commits / 4005 files / +141102 / −30538。**闸门 blob `2e4ca5736a77`（第 11 个连续 tag）、SESSION_FORMAT_VERSION=4、engines.node 值均未换挡**——断裂全在 host API 面。

### 新增 11 张 VD 卡（§10）

- **VD-022-023-20**——`dsh-session` 拆成纯库（root + `/types`，无 `apply`）+ 新插件 `dsh-session-store`；组合行仍写旧包 → `invalid plugin, expect function or object with an "apply" method`，值导入/子路径（`/surface`、`/fork`、`/locale/*.json`）全断。
- **VD-022-023-21**——Session 构造改 `ctx.sessionData`（新包 `session-data` + `session-data-persisted`）；`Session.create`/`fromRestore`、`SessionStore.create|prepare|fork` 与四个 Options 类型全删；`foldRequestHeader` 无替代。
- **VD-022-023-22**——显式空 seed 不再写 `session/end-seed`，后续 seq 全体 −1；`permission-presets` 改记 `defaultPreset`。
- **VD-022-023-23**——Cordis：`ctx.emit()` 跑完全部监听器并把同步异常聚成 `AggregateError`（异步 rejection 只记日志）；派发中被移除的监听器不再执行（waterfall 顺延 `next`）。
- **VD-022-023-24**——slot +2/−1：+`conversation.chat.user-actions`、+`conversation.session.panel.activity.icon`，**删 `conversation.session.panel.indicator`**（面板开关角标改走 `ctx.sessionActivities.registerSource`）。
- **VD-022-023-25**——`conversation.chat.node` 渲染器改由槽 props 取 `usePresentation`；`PresentationInjected` 删除，`ChatNodeHookContext.usePresentation` 与 `ChatPresentationPolicy.programCallsOpen` 变必填。
- **VD-022-023-26**——`ToolExecution.parent` 由 token 变 `{ token, environment }`；`exec.parent === token` 恒 false。
- **VD-022-023-27**——Remote 重排：`session.modelCatalog`→`models.catalog`；`session/{canOpenWorkspacePath,openWorkspacePath,workspacePathApplications}`→`desktopFiles/{canOpen,open,applications}`，`nativeOpen` 配置迁 `workspace-files` 行；messageFeedback 只认活会话、`feedback/committed` 删除。
- **VD-022-023-28**——capacity seams +10/−1（新增 sessionData/sessionAutoResume/toolEnvironments/environmentOption/remoteConfig/sidechat/imConnector/imConnectorController/modelController/desktopFiles；删 sessionFileReferences）。
- **VD-022-023-29**——pi-ai 1.3→1.8（目录删 310/增 362、请求默认 7 条）+ 执行环境协议整数 3→`{major:1,minor:0}`（SSH daemon `daemon-1.js`）+ 持久 PTC 改 `ptc-runtime/state-lost`。
- **VD-022-023-30**——包 428→444（+16/−0），新增 `client-ui-react` 作为往浏览器模块表供 react/react-dom 的可替换行。

### 同步改动

- `version-delta-ledger.md`：顶部溯源→**83 卡（VERIFIED 77）**；新增 §10；症状路由表补 19 行（含此前缺的 alpha.3 16~19）；统计表加 §10 行。
- `dsh-plugin-peer-adapt/SKILL.md`：路由表补 16~19 与 20~30 共 15 行、description 补新症状、tag 基线 44→46、卡数 68→83、contentVersion 0.2.7。
- `host-matrix.yaml`：新增 `dsh-0.2.3-alpha.4` 条目；顶部追加车次注记；MAIN baseline 补 alpha.4（46 tag）；dsh-future 状态刷新。
- `dsh-host-internals/references/anchors.md`：新增「0.2.3-alpha.4 漂移对照」段（Session 拆包、槽/缝增删、`parent` 形状、DOM 行号 708/758/894/900）。
- `dsh-plugin-dev`：`SKILL.md` §2 补 alpha.4 DOM 锚 + contentVersion 0.2.5；`family-tab-contract.md` 新增 §7 波及；`settings-surface-wiring.md` 新增 §9 锚点刷新。
- `maintenance/skill-anchor-map.yaml`：main 基线推至 alpha.4（46 tag）。
- **运行态 farm 未做**、**14 键探针串未复跑** → 仍记 PENDING，只写 blob/文件级可复核事实。

数据层同步：`dsh-docs-deliverables` 新建 `source-analysis/v0.2.3-alpha.4/README.md`，更新 `plugin-framework/v0.2.3-migration.md`（范围推至 alpha.4）与 `compatibility-guide.md`。

---

## [0.2.7] - 2026-12-02（工具入口门控分片）

来源：`browser-cdp`（34 个 `bcdp_*`）+ `mcp-registry`（`mcp_bridge_*` + `tool_discover`）的 token 税事故 —— 大工具面被每个会话、每个子代理无条件声明，且一个会话解锁后同进程其它会话与全部子代理被连带拉起。

### 新增分片

- `skills/dsh-plugin-dev/references/session-subagent-tool-gating.md`：会话/子代理感知的工具入口门控。唯一规则表（core→true / 无 agent→true / depth>0→白名单 / depth=0→eager||grant / 异常→true），`when` 主判定 + `restrict` 兜底两条路径及「并存=双重真相」禁区，9 条事故直译陷阱，per-session doctor 自检与 16 项审计点。取证 @0.2.3-alpha.2：`contracts.ts` 的 `when` 契约（「both declarations and dispatch」）、`index.ts` 的 `restrict` 双抛（`requires a scoped context` / `names unknown global tool`）、`depth.ts` 的 `delegationDepthOf`、`runtime-types.ts` 的 `SessionStartSource` 无 `delegation`、`child-agent.ts` 的 `toolFilter` 下传。

### 同步改动

- `SKILL.md`：§7 新增两条禁则（大工具面无条件全量注册；「活动→反注册」封印 / 活动状态写成模块级 `boolean`）；参考分片索引与 frontmatter description 加门控关键词；`contentVersion` 0.2.3 → 0.2.4。
- 数据层（`dsh-docs-deliverables`）：新增 `plugin-framework/session-subagent-tool-gating.md`（案例版：三重 token 税 + 六条宿主事实 + 事故解剖 + 审计清单），`plugin-framework/README.md` 文档目录表加行。

---

## [0.2.6] - 2026-11-30（0.2.3-alpha.3 客户端换代车）

`dsh-version-docs-sync` 首跑 `dsh-v0.2.3-alpha.2 → dsh-v0.2.3-alpha.3`（`841f76d3c5`，npm `alpha` 现值）——**0.2.3 线首个功能大车**（6033 files、5582 实质，非 bump）。闸门 blob / locale / cordis-root / skill-seam / SESSION_FORMAT_VERSION(=4) / engines.node 零 diff 或值不变；**断裂集中在客户端**。

### 新增 4 张 VD 卡（§9）

- **VD-022-023-16**——三包 `dsh-client-ui-{primitives,slots,dockkit}` 转 `immediately` 动态插件包：包根 `src/index.ts` 删→stub `src/index.js`（仅 `apply(){}`），导出迁 `<package>/client`；**tsc 可过、从包根 import 值运行期崩**。
- **VD-022-023-17**——客户端运行时 **React 18 → 19**，不再支持 18；自带 React 18 副本不渲染，`ReactDOM.render`/`findDOMNode`/字符串 ref/函数组件 `defaultProps` 等抛错。
- **VD-022-023-18**——内置 General Settings 行从 `settings.general.item` 迁入 **group item 槽**（slot +12/0）；第三方 shadow 内置行失效，需改目标槽 + `PropsRuntime` 泛型。
- **VD-022-023-19**——新错误码 **`INVALID_TOOL_ARGUMENTS`**（+1/0 删）取代部分 `MALFORMED_RESPONSE` + 入默认重试。

### 同步改动

- `version-delta-ledger.md`：§9 标题 + 顶部溯源行→**72 卡（VERIFIED 66）**；新增 5 条症状路由。
- `host-matrix.yaml`：新增 `dsh-0.2.3-alpha.3` 条目；MAIN baseline 推至 alpha.3（45 tag）；dsh-future 状态刷新。
- `maintenance/skill-anchor-map.yaml`：main 基线推至 alpha.3 + 标记 `ui-primitives/src/index.ts` 路径断裂；新增 `client-runtime-regeneration-023a3` claim；guide.md 计数行补 alpha.3=231。
- **运行态 farm 未做**（/client 与 React19 渲染表现）、**14 键探针串未复跑** → 均记 PENDING，只写 blob/文件级可复核事实。

数据层同步：`dsh-docs-deliverables` 新建 `source-analysis/v0.2.3-alpha.3/README.md`，更新索引 + `plugin-framework/v0.2.3-migration.md` §四点五 + `compatibility-guide.md` §二十八。

---

## [0.2.5] - 2026-11-27（口径更正）

### 更正两处被我写粗了的表述

用户追问「删 `tool-working-directory`（模型不能再改会话目录）；删 `action-cards`（转为应答内容走）是什么意思」，
复核后发现两句都**不够准**：

| 原写法 | 问题 | 更正后 |
|---|---|---|
| 模型不能再改会话目录 | **过强**。模型仍能改目录，只是失去了「任意 `cd`」 | 删掉的是 `working_directory({cd})` 这个**可跳到任何存在目录**的工具；保留 `enter_worktree`/`exit_worktree`——**它们仍是模型工具**，但走宿主 worktree 池、从钉住的 commit 建分支、在既有写权限内、每次记 `workspace-root/change`。`working-directory` **服务本身保留**，Host/SDK 仍可 `setWorkingDirectory` 到任意目录 |
| 删 `action-cards` | **歧义**。删的是工具目录里的**工具包行**，不是包 | 删的是 `propose_action` **工具**；`@deepseek-ai/dsh-action-cards` 包还在（并从 `experimental/` 迁到 `interaction/`）。卡片改为模型在**最终回答末尾写 fenced ```action-card 块**产出，从记录的 answer 文本解析，不再走工具调用；`callId`→`cardId`、`ActionCardKind` 去掉 `skill`/`invitation`、`ActionCardError` 不再导出、`Config` 只剩 `enabled` |

### 为什么这两处值得较真

`working_directory` 那一条的真正含义是**收窄作用域**，不是**禁止操作**：
任意 `cd` 能跳到 `C:\Windows` 或任何会话目录之外的位置——那是作用域逃逸面；
worktree 移动则被三道闸约束（宿主池 / 钉 commit / 既有写权限）且留 `workspace-root/change` 审计。
把「收窄」写成「禁止」，会让读者误判自己的插件是否受影响（**能改目录这一事实没变**）。

`action-cards` 那一条的真实含义是**把一次工具往返换成一段文本**：
少一次 round-trip、少一次工具调用记录、卡片随回答一起落盘。

落盘：`references/alpha1-to-alpha2-and-direction.md` §三 两行改写；
`VD-022-023-11` 新增「⚠ 精度说明」行（含「残留 6 处 working_directory 全是 hooks bridge 的向后兼容测试」这一取证细节）。

## [0.2.4] - 2026-11-27

### 新增（两个此前被漏掉的题：alpha.1→alpha.2、方向研判）

- **`dsh-version-docs-sync/references/alpha1-to-alpha2-and-direction.md`**

  1. **alpha.1 → alpha.2 逐文件断代**：75 个实质文件按四类归档（notes 15 / CI 30 / docs 15 / 构建工具 ~8），
     实测「packages 只有 3 文件且全注释」这句是真的，但**「零行为变化」是错的**——构建/发布工具真的变了。
  2. **六个方向信号**（每条带可复核计数）：运行时统一 / 工具面少而强 / 默认收紧 / 所有权上移 / connector 外扩 / 实验区毕业制。

- **`dsh-plugin-peer-adapt`：新增 `VD-022-023-15`（台账 67 → 68 卡）**

  卡住 alpha.2 的唯一实质主题——**把所有分发载体钉到同一个精确 Node（24.22.3）**：
  桌面 lock 24.21.0→24.22.3（5 平台 sha256 全换）、Electron 44.7.0→44.11.5、Python SDK exe 的 Node
  从自由档位改为钉死 `primaryLock.nodeVersion`、`run-gates` 重闸从版本号推断改为显式 `DSH_NODE_COMPAT_BUILD=1`、
  undici 三个大版本钉最新安全版。**插件契约零变化**，受影响的是自建 CI / 自建打包链。

### 本轮纠正的一条旧口径

此前把 alpha.2 记成「packages 3 文件全注释 → 零行为变化」。**前半句对，后半句不对。**
改判依据：`scripts/build-exe-for-python-sdk.ts` 的 Node 从「`/^node\d+$/` 任意档」变钉死、
`run-gates.ts` 的重闸开关语义换掉、`pnpm-workspace.yaml` 加三条 undici override —— 都不是注释。

### 方向段摘录（详见分析文档 §三）

> 0.2.3 线在把 DSH 从「能跑 agent 的框架」收紧成「按宿主规则跑、能接进企业工具链、
> 且在所有分发形态上行为一致的 agent 平台」。

三个抓手：**一致性**（同一 Node / loader / auth，alpha.1+alpha.2 两车完成）、
**收权**（样式/会话目录/设置/plan 状态回宿主，插件变薄）、
**外扩**（connector 九包 + 会话控制进模型面）。

附带观察：`experimental/` **63 → 59 净减 4**，7 个包转正、1 个删除、4 个新进 —— 这一版是**收口版**不是铺摊版。

### 自查

- 闸：`verify-layout` OK（5 skills）；`check-anchor-map` OK（**40 claims**）
- 卡片计数自洽：文件内 `### VD-` 标题 68 = 统计表合计 68
- 修了 2 处 YAML 引号内 `\.` 转义（真实解析器报 ScannerError）

### 未做（照实记）

- Electron 44.11.5 内嵌 Node 24.22.3 取自内部 note 表述，未独立验证 Electron 的 Node 指纹
- 工具包「37→37」是包级计数，同一包内暴露的**模型工具名**未逐名 diff
- 方向信号属**基于代码动作的推断**，非官方路线图

## [0.2.3] - 2026-11-27

### 新增（0.2.2-rc.5 → 0.2.3-alpha.2 全量断代分析）

- **`dsh-version-docs-sync/references/rc5-to-alpha2-analysis.md`** —— 这段区间的完整分析：
  三列落地证据表（rc.5 / α.1 / α.2 共 18 个探针）、56 篇新增官方指南按受众五类归类、
  对本包自身的影响、可复核命令、未核实项。

- **`dsh-plugin-peer-adapt`：新增 7 卡（`VD-022-023-08..14`），台账 60 → 67 卡**：

  | 卡 | 内容 |
  |---|---|
  | 08 | **Cordis 4.x 七项 API 换代**：`ctx.root`→`ctx[Context.root]`、`Service.config`→`.metadata`、`resolveConfig`→`resolveIntercept`、`mergeIntercept`、`symbols.decorator`、inject 优先级反转、`isolate` 不回落 |
  | 09 | 包导出面清理：七个包子路径删除（`/brand`×5、`/presentation`、`/search`）+ `rankByName` / `popupSelect.searchMode` |
  | 10 | 客户端 UI 重组：`settings.plugins.tab` 与两包删除、session-status 迁包、jobs/subagent/forge 迁 session panel、**CSS Modules 类名 `_<local>_<hash>`→`<hash>_<local>`、`data-plugin-css`→`data-plugin`+`data-path`**、HMR `/plugins/events` 删除 |
  | 11 | 工具面换代：`working_directory` 工具与包删除、subagent `cwd` 移除、`create_worktree`→`enter_worktree`、新增 `exit_worktree`、`cordis_inspect` 合并、`list_agents` 形状、office 三 skill→一 |
  | 12 | 认证与连接默认收紧：WebServer 路由默认要求认证；DeepSeek 路由要求 `dsh-deepseek-auth` |
  | 13 | PTC 换代：bootstrap 协议 v3、**Python PTC 整族删除**、Node PTC 默认 scoped REPL、输出截断语义 |
  | 14 | 错误模型体系化：**`SkillError` + `SKILL_INVALID_DEFINITION`**（本包自己是 skill provider，属这一类）、工具错误码、`WEB_FETCH_*` |

### 本轮最重要的方法论发现

**官方指南目录名 ≠ 落地版本。** 56 篇新增指南分布在 `v0.2.2-rc.1…rc.5/` 目录下，
但它们的**行为变更 55 篇全部在 `0.2.3-alpha.1` 落地**（剩 1 篇 Node 指南在 alpha.2）——alpha.1 是从 master 出的跨线合并车，指南在主干上于 2026-11-06 ～ 11-20 陆续写就，而 0.2.2 的 rc 从发布分支切、拿不到主干的文档。
实例：`ctx.root` 符号化的指南挂在 `v0.2.2-rc.2/cordis-root-and-intercept-metadata/`，
而源码实测 α.1 才出现（rc.5 `symbols.root` 命中 0 → α.1 命中 3）。

照目录名判「0.2.2-rc.2 就变了」会**误挡整条 0.2.2 线**——这条已写进卡 08 的证据栏与分析文档。

### 路径更新（基线仓换代）

- **11 个文件**里的 `dsh-repo` 路径全部改指完整克隆 `<ws>/deepseek-harness`（老线用同仓 tag
  `dsh-v0.1.5-rc.2`，已无独立旧仓）。`anchor-map` 的 `old` 基线改为「同仓 tag」；
  host-matrix 的 `OLD` 行同步；冻结副本的共同尾巴统一改写。
- 旧浅克隆 `dsh-repo`（2.1 GB / 29 tag / shallow）**已删除**；其 5 个本地分支归档为
  `dsh-docs-deliverables/_archive-dsh-repo-local/*.bundle`（164 MB，`git bundle verify` 通过），
  唯一独有内容 = 本地修复 `fix/session-projection-row-containment`（另有 patch 存档）。

### 自查

- 闸：`verify-layout` OK（5 skills, v0.2.3, no drift, no absolute-path leaks）；
  `check-anchor-map` OK（30 claims）
- 卡片计数自洽：`§1..§9` 合计 = 文件内 `### VD-` 标题数 = **67**

### 未做（照实记）

- 56 篇指南未逐篇全读：已读并成卡 30 篇（口径见分析文档 §二），剩余 27 篇（CUA 6 / Forge 3 / 其它 18）
  按 description 归类未读正文。
- CUA / Forge 两族是否构成第三方插件断裂未判。
- 我方 30+ 先例仓**未逐仓扫**影响面（命令已写入分析文档 §五）。

## [0.2.2] - 2026-11-27

### 新增

- **新技能 `dsh-version-docs-sync`** —— 上游发版后「文档/技能同步」的唯一入口：一条命令
  （`node skills/dsh-version-docs-sync/scripts/sync.mjs`）自动完成
  **找仓 → 认基线 → 定目标 → 逐面比对 → 出计划**，零依赖、只读、不改文件。
  - 按**内容**认 harness 仓（`package.json` name 含 `dsh-root`），不按目录名——本工作区的仓
    实际叫 `dsh-repo`，按名字找必踩空；多个候选取 tag 最多的，备份/扫描副本排后。
  - 基线从**输出侧**读（`source-analysis/v*` 目录 ∩ 真实 tag 取最高），这是「输出跟上没有」
    的唯一事实来源；与目标相等即直说「无需改动」。
  - 受监视 **16 个面**：闸门 / 会话格式 / 错误码 / 能力缝 / 槽目录 / 持久化 / 设置面 /
    插件详情页 DOM 锚 / locale / primitives 导出 / cordis 根上下文 / engines.node /
    包结构 / 官方指南 / 工具目录 / 技能缝。每面抽**事实**（版本号、集合增删、形态）而非只比 blob。
  - 严重度三档 + `blob-only` 降噪档：文件变了但事实没变（注释/重构）只提示刷行号、不要求新卡
    ——否则每轮满屏红，人会开始忽略输出。
  - `--check` 当 CI 门（缺口或未处理断裂面 → exit 2）、`--json`、`--out`、`--baseline/--target` 回放。
  - 附 `references/outputs-registry.md`：三个输出面的**文件级职责表**（哪个文件管哪个面、
    改它的触发条件、提交纪律），是 `SURFACES[].outputs` 的人读镜像。

### 基础设施（基线仓更换）与一次被推翻的自我判断

**结果先说**：`<ws>/deepseek-harness` 已换成 **ghfast 拉取的完整克隆**（44 个 `dsh-v*` tag、非 shallow、658 MB、
版本 0.2.3-alpha.2），它现在同时充当「线下代码坐标」与「tag 间 diff 基线」。

**过程中的错判（留档，因为它比结论更有用）**：

1. 用户问「E:\test\rewrite-agently\deepseek-harness 不是这里吗？」——查证发现该目录**无 `.git`**，
   于是本包上一轮把它判成「伪基线 / 内容不落在任何单一 tag」，并据此改了三处文档。
2. **该判断是错的。** 换成完整克隆后复核：该目录的受监视面样本 **9/9 命中 `dsh-v0.2.0-rc.2`** ——
   它是一份干净的 0.2.0-rc.2 导出（裁掉 `docs/`、`apps/`、`.agents/`，额外含 `lib/` 构建产物）。
   文档长期写的「MAIN 基线 = 0.2.0-rc.2」其实是对的。
3. **错因**：当时的仓基线 `dsh-repo` 是 **shallow 浅克隆**（29 tag，且完全没有 0.2.0 线）。
   浅克隆缺 object → 「本仓没有该 tag」「该 blob 不在历史里」全是**假阴性**。

**固化进工具的两条规则（防止同类误判再发生）**：

- `discoverRepo` 优先级改为 **非 shallow > tag 多 > 路径短**；`dsh-repo` 因此被自动排后。
- 仓为 shallow 时，快照核对段**关闭「blob 在不在历史里」的判断**，只打 `ℹ 不可判`，绝不据此下结论。
- 计划 ① 表会直接标出「⚠ shallow 浅克隆」，提醒该仓不适合回答存在性问题。

**文档回写**（推翻上一轮的「伪基线」表述）：

- `maintenance/skill-anchor-map.yaml`：`main` 恢复 `git: true` 并指向 `<ws>/deepseek-harness`（44 tag 完整克隆），
  `version: 0.2.0-rc.2`；把两次翻转的完整经过写进注释（初判 / 推翻 / 现状），`dsh-repo` 降为 shallow 历史残留。
- `dsh-plugin-peer-adapt` SKILL 用法行：探针基线回到 `<ws>/deepseek-harness`，并明确警告别拿 shallow 的 `dsh-repo` 下结论。
- `dsh-host-internals` SKILL 代际声明：恢复「MAIN @0.2.0-rc.2」，并注明该版本现在可随时 `git show` 复核。
- `dsh-version-docs-sync` SKILL §2b 重写为「两个真实的坑」：伪基线 + **浅克隆假阴性**（附上面这次翻车的完整因果）。

**交叉复核**（用完整仓重跑上一轮所有卡，结论不变）：`ctx.root` 符号化 ✓、`rankByName` 移除 ✓、
slot `116 → 131` ✓、闸门 blob `2e4ca5736a77` ✓、`SESSION_FORMAT_VERSION = 4` ✓、`engines.node = ^24.22.3 || >=26.13.1` ✓。

### 修正（工具首跑即抓出人工复核的三处漏项）

- **`dsh-plugin-peer-adapt`**：新增 **`VD-022-023-07`**「0.2.3-alpha.1 三处断裂面补遗」——
  ① cordis 根上下文符号化 `ctx.root` → `ctx[Context.root]`（读旧属性在新宿主得 `undefined` 且不报错）；
  ② primitives 删 `rankByName`、增 `MarqueeText`/`useHoverMarquee`；
  ③ 槽目录 116→131（+17 / −2，删 `settings.plugins.tab` 与 `conversation.session.header.actions.subagent.footer`，
  附 17 个新槽全名单与读法）。台账 59→**60 卡**，症状路由 +3 行；host-matrix alpha.1 条目补指向。

> 这三条是上一版（0.2.1）人工过一遍时漏掉的——正是本工具存在的理由，首个用例就是抓到它们。

## [0.2.1] - 2026-11-27

### 新增（0.2.3-alpha.2 线知识）

- **`dsh-plugin-peer-adapt`**：
  - `references/version-delta-ledger.md` 新增 **§8 0.2.1→0.2.2（6 卡）** 与 **§9 0.2.2→0.2.3（6 卡）**，合计 47→**59 卡**：
    `useAnchoredPosition` 移除（删除边界 = rc.2，非指南目录名所示的 alpha.2）、`CONTENT_REFUSED` 错误码与拒答轮先 yield usage、
    搜索默认值翻转（按模型路由自动选）+ `WebSearchRequest.llmProvider`、capability-seams rc.2 重排、桌面 `dsh-auth-*` cookie 清扫、
    Node 地板 `^24.22.3 || >=26.13.1`、47 处包结构重组、持久化五类 event SHA 重算、新槽 `conversation.chat.aside`、
    十条加性新缝、闸门 blob `2e4ca5736a77` 八 tag 连续。
  - 症状路由表 +11 行；核心定论新增第 7 条（0.2.2/0.2.3 判据事实）。
  - `references/host-matrix.yaml` 新增 0.2.2-rc.2/rc.4/rc.5 与 0.2.3-alpha.1/alpha.2 五行（含 blob 级证据），`dsh-future` 占位更新为现役通道态。
- **`dsh-plugin-dev`**：设置面表补 0.2.1–0.2.3 三线（零断代，附 0.2.3 实测锚：`PluginManagerPage.tsx:729` / `slot-contract.ts:143-185`）；
  locale 段刷新行号并补**同目录硬约束**（`must share the English locale directory`）；§7 新增三条事故级禁则（内部包路径 / Node 地板 / alpha 枚举）。
- **`dsh-host-internals`**：`references/anchors.md` 新增「0.2.3 漂移对照」表（账户域拆分、experimental 转正、connector 新域、三个被删包、PluginManagerPage 行号）。
- **`dsh-plugin-release`**：`references/registry-and-dist-tag.md` 新增 **R2b 通道现状快照**（2026-11-27 实测 `latest`/`next`=0.2.2-rc.5、`alpha`=0.2.3-alpha.2）与 alpha 接力读法纪律。
- **`maintenance/skill-anchor-map.yaml`**：新增 8 条 claim（闸门 blob 连续性 / Node 地板 / 包重组 / 持久化 SHA / 新槽 / primitives 移除 / CONTENT_REFUSED / locale 同目录），19→**27 条**；基线行更新到 `0.2.3-alpha.2 = 4b399c39a6d1`。

### 纪律

- 全部新断言按**真 tag blob / 真包导出面**取证（`git show <tag>:<path>`、`git rev-parse`、`git ls-tree`），不照官方指南目录名推断版本边界。
- 未复跑项照实记录：14 键计数探针串口径命令未归档 → 新线 probe 列记 PENDING；host-internals 100 条行号锚仍以 0.2.0-rc.2 为基线，未逐条重验。

## [0.2.0] - 2026-11-26

### 新增

- **`dsh-plugin-dev/references/settings-surface-wiring.md`** —— 设置面接线手册，7 条铁律：
  1. `writable: false` 只能来自真实读取（宿主 `get writable() { return true }` 恒可写）
  2. namespace 就是 profile entry id；区分 `unavailable` 与 `writable:false`
  3. 写入不传 `expectedRevision`（除乐观锁）；`update` → `replace` → `mutate` 三选一
  4. 一份快照驱动所有控件；一次性 fetch = 永不刷新
  5. 每个 className 必须在样式串里有定义
  6. 类名齐全 ≠ 样式到位（「样式全素」独立一因）
  7. 条件类名禁塞进插值

- **「样式全素」三因**（§4.4，起源 `dsh-progress-union` 设置卡裸奔）：
  - 因一 `<style>` 写在组件子树里 → 到不了另一个 React 根 → 必须进 `document.head`
  - 因二 等组件挂载才注入 → 头部 utilities / 提前 return 的 dock 先画出来就是无样式节点
  - 因三 幂等闸 `getElementById` 用同 id → 后续 CSS 被静默吞掉（每套 CSS 独立 id）

- **`scripts/check-surface-classes.mjs`** —— 设置面样式类名闸（零依赖，可拷进任何插件仓）：
  抓「className 用了但样式串没定义」，支持 `--root` / `--dir` / `--prefix` / `--allow` / `--ext`，
  单文件 JS 仓与 `src/client` TS 仓通吃。

- **`scripts/check-anchor-map.mjs`** —— 锚点台账闸：以**真实 YAML 解析器**为准做语法校验 +
  结构校验（每条 claim 需 source / status / evidence，status 首词在枚举内）。

- **`scripts/verify-layout.mjs` 的 drift 段**（D1–D4）—— 把「内容改了但元数据没跟」钉成机械判据：
  技能必须有 `contentVersion`/`contentUpdated`；`scripts/` 必须在 `files` 白名单；
  `skills/`、`maintenance/`、`src/` 不可缺；CHANGELOG 首版必须等于 `package.json` 版本。

- 每个技能的 frontmatter 新增 `contentVersion` / `contentUpdated` / `contentNote`
  —— 技能被裸拷进 `.agents/skills` 时也能自证是哪一版。

### 修复

- **`scripts/` 不在 `package.json` `files` 白名单** —— 发出去的包里从来没有闸脚本，
  `dsh plugin add` 装完之后 `npm run verify` 直接找不到文件。已补。
- **`maintenance/skill-anchor-map.yaml` 长期是非法 YAML**（line 37 `(callers: …)` 的
  「冒号+空格」让解析器拒收）—— 这份「防腐化唯一闸」从未被真正解析过一次。已修，
  并新增 `check-anchor-map.mjs` 让它每轮都被解析。

### 变更

- `dsh-plugin-dev` SKILL.md 的「设置面」相关内容从 §2 速查表扩成 §3 完整 7 铁律，
  原 §3–§6 顺延为 §4–§7。
- 锚点台账新增 9 条 `surface-*` claim（设置面接线 / 样式全素 / 闸覆盖边界）。

### 已知边界（不修复，写清）

- `check-surface-classes` **扫不到插值内部的字符串字面量**
  （`` `x${on ? ' hidden' : ''}` `` 里的 `hidden`）→ 条件类名请写成两个完整分支。
- 它只做「有没有定义」的集合判定，**不校验**令牌用错、颜色写死、暗色主题失配。
- 「样式注入的位置/时机」无法自动化，只能靠 §4.5 的四步自查。

---

## [0.1.0] - 2026-10-11

首个成型版本。四个技能：

| 技能 | 内容 |
|---|---|
| `dsh-plugin-dev` | 文件结构、双半架构、家族节契约、10 语本地化、判定语义四值档位 |
| `dsh-plugin-peer-adapt` | 六条宿主线跨版本适配、症状路由表、D/V/G 门禁、32 仓适配判例 |
| `dsh-plugin-release` | awesome 投稿流程、npm registry/dist-tag 纪律、stale-build 三层防线 |
| `dsh-host-internals` | 12 篇宿主子系统解读摘要 + 100 条源码指针 |

内容对 `deepseek-harness@0.2.0-rc.2`（主基准）与 `0.1.7-rc.2`（辅基准）做过源码核验，
带 VERIFIED / FARM / PENDING 三态标签。

### 0.1.0 期间未登记的漂移（2026-11-26 补记）

版本号停留在 0.1.0 期间，仓内实际发生过以下变更而**没有留任何记录**——这正是 0.2.0
新增 drift 闸的原因：

- `dsh-plugin-dev` 新增 `settings-nav-icon-override.md`、`generic-aggregation-section-playbook.md`、
  `native-module-isolation.md`、`electron-host-constraints.md`、`execution-scale-control.md`
- `dsh-plugin-peer-adapt` 扩充至 0.2.2 线（version-delta-ledger / host-matrix / case-law）
