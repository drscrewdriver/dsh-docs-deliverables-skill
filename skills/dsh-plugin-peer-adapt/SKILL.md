---
name: dsh-plugin-peer-adapt
contentVersion: "0.2.16"
contentUpdated: "2026-12-27"
contentNote: "2026-12-27：新增 0.4.0-alpha.2 / alpha.3 / rc.1 三车 15 卡（VD-030-040-15～29）：alpha.2 功能面大车——Timer 服务键 timer→std:timer（ctx.std.timer；-15）、Forge 拆六子缝 + findByHead 改 resolve ForgeFailure（-16）、新缝 ctx.sessionSearch + 删一元 session/search → sessionSearch + 模型搜索工具删参数加 fields（-17）、PTC 收敛 scoped-repl 删 executionMode/scriptPersistence/replScoped 与 ./configuration（-18）、ctx.agentLoop.create 删→ctx.agents.create（-19）、Workspace Files 显式 WorkspaceLocation + session-stop {sessionIds}（-20）、subagent fork/Team 默认值/web 拆包 client-commands·input-trigger·滚动标记/CUA 预构建 helper·compaction 压力触发公式（-21/-22/-23）、数据面缝 141→148 槽 160→161 持久化 66→66 但 11 SHA 换值 包 450→457 指南 318→333（-24）；alpha.3 类型面收口——LLM map 声明改 @deepseek-ai/dsh-llm/types（-25）、transcript 宽度变量在消息列被重置（-26，指南挂 alpha.2 目录本车落地）、缝表 −ctx.config 148→147 但 API 仍在（-27）；rc.1 零动作车——全部 16 面零事实 diff（-28）、vendor 18 包转正 cordis 4.3.0 仅版本串 + 枚举补 0.4.0-rc.1（-29）。闸门 blob 2e4ca5736a77 已连续 21 tag；SESSION_FORMAT_VERSION 4；engines.node 值不变；上界保持 <0.5.0-0。npm 2026-12-27 实测 latest=0.3.0-rc.5 / alpha=0.4.0-alpha.3 / next=0.4.0-rc.1。勘误：alpha.1 起 ctx.root 已为 symbol-only（ctx[Context.root]），非 property。 上一条：2026-12-24：新增 0.4.0-alpha.1 开线车 14 卡（VD-030-040-01 ⚠ 跨 minor 上界 `<0.4.0-0` 对 0.4.0-alpha.1 同样拒载→抬 `<0.5.0-0`（闸门 blob 第 18 连续但版本串换线）；-02 缝 140→141（+auxiliaryModel/execHostPolicy/worktreeUi，−toolExecHosts/workflowEngine）；-03 槽 152→160（+9/−1，删 connectors.actions）；-04 持久化 65→66（+environment/change，5 SHA 换值）；-05 Cordis 4.2.2-alpha.3 关联服务键 `.`→`:`（静默兼容是临时的）；-06 ctx.on/once 须 EventOptions 对象 + 删 agentCarrier/parentAgentOptionsForDelegation；-07 workflow/ralph 整族移除；-08 tool-exec-host→exec-host-policy + 会话级允许主机列表（HOST_NOT_ALLOWED）；-09 Workspace/Schedule 存储域 v3 不可逆 + worktreeUi；-10 AgentFactory.start()/registerTestAgent/agent-request-finish/子代理去 outputSchema；-11 新包 dsh-auxiliary-model + ctx.auxiliaryModel；-12 agent-tool-presentation 退役→直写注册表；-13 其余指南批 17 篇；-14 primitives +4、DOM 锚 →578/629/861/866、工具目录 39→37、包 452→450、指南 283→318 一次性新增 36 篇跨四目录），同轮新增 0.3.0-rc.5 车 3 卡（VD-030-030-25 pwsh description 执行期放宽镜像 rc.4；-26 终端卡识别扩到 pwsh + isStatuslessShellCall + 超时转后台尾标；-27 rc.5 零 diff 清单，闸门第 17 连续），host-matrix 新增 dsh-0.3.0-rc.5 / dsh-0.4.0-alpha.1 两条目，核心定论第 8 条补 rc.5 与 0.4.0-alpha.1，engines 上界抬到 <0.5.0-0 → 140 卡（VERIFIED 134）；基线推至 0.4.0-alpha.1｜2026-12-18：新增 0.3.0-rc.4 bash `description` 执行期放宽车 3 卡（VD-030-030-22 模型 schema 仍必填 `description`（required 仍 ['description','command']）、执行期/回放接受省略（BashToolArgs.description?），传入空白串仍拒、null 仍被 schema 拒，presentCall 省略时前景卡无 description 键/后台卡无 content 键，`:656` 把模型 required 补回；-23 终端卡模型 `shellCall(block, parsed)`：省略 description 不再一律持久 shell——仅 `name==='bash'` 且结果 `meta.cwd` 为绝对路径才当一次性命令（显示 cwd/输出/退出码），否则 persistent:true 通用行；description null/空白一律退回通用行；-24 闸门 blob 第 16 连续 / 会话格式 4 / engines.node 值不变 / 缝 140 / 槽 152 / 持久化 / 设置核心 / ctx.root / primitives / 错误码 / 工具目录 / 详情页行号 / 指南 283→283 / 包 452→452 全零 diff；450 个 package.json 仅 version 行），host-matrix 新增 dsh-0.3.0-rc.4 条目，核心定论第 8 条补 rc.4 复核 → 123 卡（VERIFIED 117）；基线推至 0.3.0-rc.4｜2026-12-17：新增 0.3.0-rc.3 Computer Use 收口车 7 卡（VD-030-030-15 新缝 ctx.appCastOverlays + 新 keyed 槽 app-cast.overlay「Host source 与 Client 槽必须成对」、-16 阻塞提问/审批宿主级超时 timeoutMs/watchTimeout/holdTimeout/approvalTimeoutMs（ASK_TIMED_OUT 且 Turn 活跃）、-17 ⚠ ui-cua.enabled 与 offerSkill 两个默认值 false→true（编译期无感）、-18 内置 chat preset 只留 web_search/web_fetch + 两处新配置 tool-registry-native.allow / working-directory-context.required、-19 闸门第 15 连续 / 会话格式 4 / Node 地板值不变 / 详情页行号未漂 / 包结构 452→452 全零 diff、-20 指南 +3 三篇全挂 v0.3.0-rc.2 目录（第七例）、-21 CUA 首次提示与原生层对外零动作），host-matrix 新增 dsh-0.3.0-rc.3 条目，核心定论第 8 条补 rc.3 复核 → 120 卡（VERIFIED 114）；基线推至 0.3.0-rc.3｜2026-12-17：新增 0.3.0-rc.2 CUA 转内置设置车 7 卡（VD-030-030-08 @deepseek-ai/dsh-cua-bundle 整包退役、Computer use 改内置设置 `ui-cua.enabled` 默认 false + profile 自动迁移 migrate-cua.ts、-09 槽 +1 `plugins.item.control` 且 plugins.item 加 occupant ui-cua / 两 bundle 槽清掉 cua key、-10 CUA 包群 experimental→computer-use 迁址 + frame-forwarding→shared-texture、-11 详情页 DOM 锚再漂 708/758/894/900→711/761/897/903、-12 闸门/会话格式/Node 地板/工具目录/primitives/缝表/持久化全零事实 diff、-13 指南 +2 两篇都挂已过去版本目录 + make clean 残留清理、-14 官方 bundle 分档表变更），host-matrix 新增 dsh-0.3.0-rc.2 条目，核心定论第 8 条补 rc.2 复核 → 113 卡（VERIFIED 107）；基线推至 0.3.0-rc.2｜2026-12-16：新增 §9 补遗卡 1 张（VD-022-023-31 侧栏面板行内**无条件** trailing 槽：给行写 justify-content 只对「更多」行生效、end 档标签被 hover 现身 unpin 压住、31px 保留位与 7px 右内边距两个几何副作用、alpha.3+ 起 :empty 判空静默失效），数据层 alpha.1 §6 / alpha.3 §6 / 接缝速查新附节成对补，先例仓 dsh-sidebar-fold 0.1.34 → 106 卡（VERIFIED 100）；基线仍 0.3.0-rc.1｜2026-12-13：新增 0.3.0-rc.1 线内收口车 7 卡（VD-030-030-01 client-ui-rewind 全量撤场 ctx.rewind/rewind Remote/类型/槽占位一起消失、-02 槽 +1 activity.item.actions 行尾操作位、-03 CUA 偏好族补齐 blockAnimations/animationsAvailable/cuaAnimationPreference、-04 装载判据/会话格式/Node 地板/工具目录/primitives 全零 diff、-05 vendor 18 包仅版本串 cordis 4.2.0 转正源码零 diff、-06 指南目录名陷阱第五例、-07 实验区内部改动对外零动作），host-matrix 新增 dsh-0.3.0-rc.1 条目，核心定论第 8 条补 rc.1 复核 → 105 卡（VERIFIED 99）；基线推至 0.3.0-rc.1｜2026-12-11：新增 0.3.0-alpha.1 执行宿主改名车 15 卡（VD-023-030-01 environment*→exec-host* 全族改名、-02 State Map 迁 ctx.sessionData、-03 投影停摆/发布语义、-04 cachedPredecessorTitle、-05 Agent 创建改 ctx.agents 且 agents 配置删、-06 subagent continuable、-07 sessionActivities→sessionPanelActivities、-08 槽 +5、-09 CWD 行迁插件、-10 chat 导入 bundle 退役、-11 pi-ai 1.9/PTC 6/CUA、-12 持久化 7 SHA、-13 data 服务绑定、-14 Forge 类型加宽、-15 ⚠ 上界 <0.3.0-0 失效），host-matrix 新增 dsh-0.3.0-alpha.1 条目，核心定论新增第 8 条 → 98 卡（VERIFIED 92）；基线推至 0.3.0-alpha.1｜2026-12-07：新增 0.2.3-alpha.4 Session 数据层拆包车 11 卡（VD-022-023-20 session 拆 store/data、-21 ctx.sessionData、-22 空 seed、-23 Cordis 派发语义、-24/-25 槽与 chat 渲染器、-26 exec.parent、-27 Remote 重排、-28 缝表 +10/−1、-29 pi-ai 1.8/环境协议 1.0/PTC、-30 新包 +16），并补齐 alpha.3 的 16~19 路由行 → 83 卡（VERIFIED 77）；基线推至 alpha.4｜2026-12-05：dsh-host-farm 技能实体落地，description/路由行交叉引用改为实指｜2026-11-30：新增 0.2.3-alpha.3 客户端换代车 4 卡（VD-022-023-16 三包转 immediately动态插件包/包根→/client、-17 React 18→19、-18 General Settings 行迁 group item 槽、-19 INVALID_TOOL_ARGUMENTS），host-matrix 新增 dsh-0.2.3-alpha.3 条目 → 72 卡（VERIFIED 66）；基线推至 alpha.3"
description: DSH 插件跨版本适配主技能——同时支持 0.1.0-rc.8 / 0.1.1 / 0.1.2 / 0.1.5 / 0.1.6 / 0.1.7 / 0.2.0 / 0.2.1 / 0.2.2 / 0.2.3 / 0.3.0 / 0.4.0 十二线宿主（闸门存在 engines.dsh 优先的换代：≤0.2.1-alpha.3 纯 peer，≥0.2.1-alpha.4 engines.dsh 独裁；闸门 blob 2e4ca5736a77 自 0.2.2 全线跨到 0.4.0-rc.1，共 21 tag 连续；⚠ 跨 0.3 线上界 <0.4.0-0、跨到 0.4.0 线须抬到 <0.5.0-0）。凡涉及：配置面适配（cordis Config schema/schemastery/volatile/settings 表单）、老线装不上/被拒载、installSection is not a function、设置卡不派发、卡片头有但表单空白、改值不热生效、语言包不生效、peer range 怎么写、engines.dsh 拒载、requirements 字段改名、宿主换代适配（compat-0.2.0 类）、devDeps 假绿、双清单/tag 门禁、跨线发版核对、write 不再要求先 read / FS_NOT_OBSERVED 消失 / apply_patch 工具突然出现、签名块不显示 / rawText 分流、useAnchoredPosition is not a function、拒答 CONTENT_REFUSED、搜索 provider 自动选、EBADENGINE、import 宿主内部包路径断、会话 JSONL 跨版本读空、dsh-session 不再是插件（invalid plugin）、ctx.sessionData 缺位、AggregateError 监听器改动、会话面板指示点消失、exec.parent 形状变、Remote models/desktopFiles 改名、pi-ai 1.8/1.9 目录与请求默认值、ctx.environments 取到 undefined / environment*→exec-host* 全族改名、evaluateState is not a function / State Map 迁 sessionData、agents: 配置残留导致校验失败 / ctx.agentLoop.createAgent 私有化、ctx.sessionActivities→ctx.sessionPanelActivities、投影 apply 抛错不再冒泡、CWD 行消失、Forge 'tool-missing'、ctx.rewind 取到 undefined / client-ui-rewind 撤场、活动条目行尾要操作位 / activity.item.actions、blockAnimations 不识别、cordis 4.2.0 转正、dsh-cua-bundle 加载失败 / Computer use 开关不见了 / ui-cua.enabled、plugins.item.control 注册不渲染、CUA 包迁到 packages/computer-use、make clean 报 unknown entries remain插件自身症状还包括：省略 `description` 的 bash 调用报 `missing required property "description"`、`presentCall` 省略时没有 description 键或 content 键、无 description 的 bash 结果显示成通用行（退出码徽标不见了）、省略 description 调 pwsh 报 `missing required property "description"`、超时转后台的结果被标退出码、isSpilledShellCall 找不到导出、engines.dsh 写 <0.4.0-0 的插件在 0.4.0-alpha.1 被拒载、ctx.toolExecHosts/ctx.workflowEngine undefined、注入 remote.goals 要改 remote:goals、ctx.on(ev, fn, true) 不再前置、agentCarrier is not exported、workflow/ralph 工具突然没了、change_host 报 HOST_NOT_ALLOWED、Workspace.path undefined、agent/request-error 不再触发、auxiliary-model 插件校验失败——一律先查本技能症状路由表。与 dsh-host-farm（宿主保留场装格/冒烟/取证）、cordis-plugin-development（宿主一方 authoring）互补不重叠。
---

# DSH 插件跨版本适配（peer-adapt）

> 用法（context7 式三段）：**①症状在本页路由表命中 VD-ID → ②到 `references/version-delta-ledger.md` 取完整卡（≤20 行/卡）→ ③可选：拿卡内锚点 grep 宿主源码现场核验**（**探针基线 = `<ws>/deepseek-harness`**：**56 个 `dsh-v*` tag**（0.1.0-rc.7 ～ 0.4.0-rc.1）；⚠ **本仓当前是 shallow 浅克隆**（`git rev-parse --is-shallow-repository` = true，`.git/shallow` 5 个边界，2026-12-24 实测）——本轮用到的 tag 对象与 blob 都在、tag 间 diff 可用，但「某内容是否存在于更早历史」与单 tag 内部 commit 数**不可判**（浅克隆的假阴性来源）——各线探针直接 `git show|rev-parse|ls-tree <tag>`，不读工作树文件；零改动实证树可 `git worktree add <dir> <tag>`。老线（0.1.5-rc.2）也在这个仓里（`git show dsh-v0.1.5-rc.2:<path>`）——原独立旧仓 `dsh-repo` 是 shallow 浅克隆，会给出「找不到该 blob/tag」的假阴性，**已删除**；辅证 `<ws>/.harness-017rc2-wt`@0.1.7-rc.2；`<ws>`=本知识库所在工作区根，基线清单见 `maintenance/skill-anchor-map.yaml` meta.baselines，缺口计算跑 `dsh-version-docs-sync`）。
> 实证纪律：一切结论三态标注 VERIFIED/FARM/PENDING；原文档冻结，本技能为修订版唯一出口。

## 症状路由表（症状词 → VD-ID）

| 症状（用户/日志原话） | VD-ID | 处方 |
|---|---|---|
| Failed to load plugins / 载入即抛 | VD-011-012-01 | 客户端包换代未对齐，查卡 |
| 配置面/Config schema 怎么跨代适配 | VD-016-017-01 | 三代分派：无设置页→installSection→volatile 声明式（详表见 dev §2） |
| cordis 配置加载报错/z.string(...).volatile is not a function | VD-015-016-04 | 宿主 schemastery 需 >=3.18.2，devDeps 用 ^3.18.4 保嵌套（手册 §3.7） |
| installSection is not a function | VD-016-017-01 | 0.1.7+ 无命令式注册，改 volatile 声明式 |
| settings.register is not a function | VD-015-016-05 | 该服务方法三代均不存在（历史臆想分支） |
| installSettingsSection is not a function | VD-010-011-02 | 第 1 代模块级具名导出，按线分派 |
| UI 全无但插件显示已启用 / client 半不执行 | VD-016-017-02 | settingsScope 已删→configForms；注入回调核对 |
| 设置项没地方填 / 无设置页 | VD-010-011-03 | 0.1.0/0.1.1 壳无设置页，UI 只能自带 |
| 设置里找不到卡片 | VD-012-015-03 | 槽位派发口径，查三代表 |
| 卡片头有、表单空白 | VD-017-020-02 | plugins.item 仅官方卡片头，第三方注册=死代码 |
| 老设置值丢失 / 只生效一次 | VD-016-017-05 | settings.yaml 键名重映射未做 |
| ValidationError: expected string but got [object Object] | VD-012-015-02 | installSection base 必须先 resolveConfig |
| .volatile is not a function | VD-015-016-04 | ≤0.1.6 无该方法，先探测再链式 |
| 改值不热生效 / volatile fields require fixed path | VD-016-017-06 | volatile 更新面约束，查卡 |
| incompatible with this host / 被拒载 | VD-016-017-08 | **唯一开关=放宽 peer range**（见下） |
| 老线全部插件同时失效 | VD-017-020-05 | `<0.2.0-0` 数值型预发布 < rc，上界拒 rc |
| 0.2.1-alpha.4+ 装了带 `engines.dsh` 的包被拒载 | VD-020-021-01 | **新时代**：engines.dsh 单独裁决，peers 被忽略；range 须覆盖全部目标版本或删键回 peer 规则 |
| 读 IncompatiblePlugin/PluginCompatibility 的 `peers` 字段拿不到 | VD-020-021-01 | a.4 起改名 `requirements`（键=engines.dsh 或 peer 包名） |
| `engines.dsh` 写 `workspace:*` 被判不兼容 | VD-020-021-01 | `workspace:` 仅在 peers 合法；engines.dsh 内一律拒 |
| 版本号升了但 bug 还在 | VD-012-015-05 | stale-build：npm pack 只触发 prepack |
| 只有英文标题 / 语言包不生效 / 1 entry did not activate | VD-016-017-09 | 9 语接线缺失 |
| 老会话打不开 / 会话字段读空 | VD-016-017-10 | session format 换代，查投影 |
| props.hooks undefined / 拿不到 tabs | VD-017-020-03 | 宿主剥 hooks 键转 useTab prop |
| 包已装但 client 从不加载 | VD-017-020-06 | bundle 挂载 id ≠ npm 包名 |
| 找不到 dsh-client-runtime / 包名解析失败 | VD-011-012-02 | 客户端包名换代 |
| 0.2.0 要另写一套适配？ | VD-017-020-01 | 否，0.1.7 面基本平移，差异见卡 |
| 按 0.1.6 写 range 打不中 | VD-015-016-01 | 0.1.6 线内 alpha.1↔alpha.2 断代 |
| 未知席位注册后静默无效果 | VD-015-016-02 | 槽位名是宿主内部契约，改名=静默失效 |
| 桌面端插件管理与 web 不一致 | VD-017-020-07 | 查卡 |
| arrowkey / sessions.open 失效 | VD-015-016-06 | 服务面断代 |
| 权限闸门报 not registered | VD-016-017-05 | 同老设置值丢失案 |
| 装了 engines.dsh 后反而被拒载 / 范围写不对 | VD-020-021-01 | **≥0.2.1-alpha.4：engines.dsh 独裁、peers 被忽略**；要 peer 白名单就删 engines.dsh |
| 拒载记录里读 peers 为空 / undefined | VD-020-021-01 | ≥a.4 改名 `requirements`；过渡读 `rec.requirements ?? rec.peers` |
| 升级宿主后插件更新不生效 | VD-020-021-07 | ≥a.4 跨宿主 release 不自动应用，按提示重载 |
| install_bundle 报 already-installed | VD-020-021-02 | ≥a.3 先 remove_bundle 再 install_bundle |
| job_output/job_kill 找不到 job / 事件配不上对 | VD-020-021-02 | ≥a.3 JobId=`<kind>-<short-uuid>`；删 executionId 映射，原样透传 |
| subagent 配置被拒 persona/toolFilter | VD-020-021-02 | ≥a.3 改 agentPreset 组装；fork 继承 |
| JSONL 持久化默认导入报 undefined / instanceof 断言失败 | VD-020-021-02 | ≥a.3 命名空间插件 `import * as`；类型用 SessionPersistence |
| 脚本/SDK 收不到 $events | VD-020-021-02 | ≥a.3 非页面 Connection 默认 interactions:'none'；要答交互显式 answer |
| 凭据 env 注入被存储盖掉 | VD-020-021-02 | ≥a.3 存储 refs > env；headless 默认禁存储 |
| 委派后拿不到后台 job（run_in_background 无效） | VD-020-021-06 | ≥a.2 激活统一化 `{kind:'activation'}`；start→startActivation |
| prompt 模板残留 {{cwd}} 报错 | VD-020-021-06 | ≥a.2 变量已删；改 ctx.workingDirectory |
| BundleInfo 缺 official/availability 断言失败 | VD-020-021-06 | ≥a.2 必填字段；构造方/精确测试补字段 |
| webRuntime.trustedHosts 注入失效 | VD-020-021-06 | ≥a.2 改 webStartup；通配 host 加载即拒 |
| session-title 导入 registerSessionTitleLlmProvider 编译断 | VD-020-021-06 | ≥a.2 三导出删；直注 ctx.sessionTitle.register() |
| 槽注入成功但永远不渲染 / 具名符号 tsc 断 | VD-020-021-03 | ≥a.3 旧名 conversation.message.images 改名进 chat 家族；新面 hero.options/workspace.toast/plugins.tab(a.4)/input.model.label(a.5) |
| 账号通知元数据读空 / orderId 非 UUID 断言炸 | VD-020-021-04 | ≥a.5 可选 JsonValue 需收窄；空 expiresAt=永久 |
| 0.2.1-alpha/rc 互相打不中 | VD-020-021-05 | 同三元组预发布序 alpha<rc：^0.2.1-alpha.1 含 rc.1；>=0.2.1-rc.1 不含 alpha；rc.1 本身=纯 bump 面同 a.5 |
| 签名块不显示 / 签名审计不命中 / 复制得到去签名文本 / 签名计入字数偏少 | VD-020-021-09 | ≥rc.5：body slot `text` 目标口径转"展示文本"（助手仅剥/隐 `<signature>` 签名块，非 `<` 前缀原样透传，多数模型 text===rawText）；需原始含签名全文读 `rawText`；`ReasoningContentInput` 脱钩 `ReasoningBodyOwnerProps` |
| write 不再要求先 read / FS_NOT_OBSERVED 消失 / apply_patch 工具突然出现 | VD-020-021-10 | ≥0.2.2-alpha.3：`fs-observation-policy` 默认 disabled；保留旧行为需显式 `disabled: false`；普通插件零改动 |
| useAnchoredPosition is not a function / composer 胶囊被错误边界卸载 | VD-021-022-01 | ≥0.2.2-**rc.2**（不是 alpha.2）primitives 删该导出；迁 CSS Anchor Positioning，探测只探 `CSS.supports` |
| 拒答被当 MALFORMED_RESPONSE 重试 / 计费统计多出拒答轮 | VD-021-022-02 | ≥0.2.2-rc.4 新错误码 `CONTENT_REFUSED`（终态、不重试）；拒答轮先 yield usage 再 throw |
| 自调搜索走错 provider / `config.searchProvider === undefined` 推不出实际 provider | VD-021-022-03 | ≥0.2.2-rc.5 按模型路由自动选；不传 `llmProvider` = 旧行为 |
| officeToPdf 取不到 / deepseekAccount 从缝变服务 / agent-team 语义收缩 | VD-021-022-04 | ≥0.2.2-rc.2 `officeKit`、`ctx.mcpManager`、account 转 service |
| 桌面端登录态每次重启丢失 | VD-021-022-05 | ≥0.2.2-rc.2 启动清扫 `dsh-auth-*` 前缀 cookie |
| EBADENGINE / 宿主装不上 / CI 装依赖失败 | VD-022-023-01 | ≥0.2.3-alpha.1 Node 地板 `^24.22.3 \|\| >=26.13.1`（插件声明无需改） |
| import 宿主内部包路径解析失败 / ui-settings-plugins 挂不上 | VD-022-023-02 | ≥0.2.3-alpha.1 47 处包重组（`account/`/`connector/`/`interaction/`）；走 `ctx.*` 的零动作 |
| 会话恢复器 / token 统计器跨版本读空或断言炸 | VD-022-023-03 | ≥0.2.3-alpha.1 五类 event SHA 重算；`SESSION_FORMAT_VERSION` 仍 4 |
| 想挂 transcript 旁 Session 级面板但无席位 | VD-022-023-04 | ≥0.2.3-alpha.1 新槽 `conversation.chat.aside`（single/session） |
| DeepSeek 认证态各写一套 / CLI 账户与上游技能无统一入口 | VD-022-023-05 | ≥0.2.3-alpha.1 十条加性缝，`ctx.deepseekAuth` 统一认证 |
| 0.2.2 / 0.2.3-alpha 宿主上枚举式清单拒载 | VD-022-023-06 | 闸门八 tag 同一 blob：判据不变，**枚举必须补 rc.2..rc.5 与 alpha.1/alpha.2 行** |
| `ctx.root` 读到 undefined / `ctx.root.loader` 抛错 | VD-022-023-07 | ≥0.2.3-alpha.1 根上下文改符号键：`ctx.root` → `ctx[Context.root]`（旧宿主上反向不兼容，需版本分支） |
| `rankByName is not a function` / primitives 工具函数消失 | VD-022-023-07 | ≥0.2.3-alpha.1 删 `rankByName`（新增 `MarqueeText`/`useHoverMarquee`）；要旧逻辑就仓内内联 |
| 设置页插件自定义 tab 消失且不报错 | VD-022-023-07 | ≥0.2.3-alpha.1 `settings.plugins.tab` 槽从目录删除（0.1.2–0.1.6 gen-2 遗留） |
| `cannot get property "root" without inject` / `Service.config is not defined` / 注入值被静默覆盖 | VD-022-023-08 | ≥0.2.3-alpha.1 **Cordis 4.x 七项 API 换代**（ctx.root/Service.config/resolveIntercept/mergeIntercept/symbols.decorator/inject 优先级/isolate 回落） |
| `Cannot find module '@deepseek-ai/dsh-llm/brand'` / `rankByName is not a function` / `popupSelect` 的 `searchMode` 无效 | VD-022-023-09 | ≥0.2.3-alpha.1 删七个包子路径；标识类型改 `import type` 自 `/types` |
| CSS 选择器全失效（`_header_` 类名）/ `style[data-plugin-css]` 查不到 / HMR 事件流 404 | VD-022-023-10 | ≥0.2.3-alpha.1 类名 `<hash>_<local>`、属性 `data-plugin`+`data-path`；`settings.plugins.tab` 与两包删除；jobs/subagent/forge 迁 session panel |
| 模型调 `working_directory` 报 unknown tool / `create_worktree` 消失 / `list_agents` 形状变了 | VD-022-023-11 | ≥0.2.3-alpha.1 工具与包删除、subagent `cwd` 移除、新增 `exit_worktree`、`list_agents` 返 `{capacity,agents}` |
| Web 路由突然 401 / DeepSeek 请求要求装 `dsh-deepseek-auth` | VD-022-023-12 | ≥0.2.3-alpha.1 WebServer 路由默认要求认证；DeepSeek 路由要求新认证插件 |
| 自定义 PTC bootstrap 协议不匹配 / Python PTC 导入失败 | VD-022-023-13 | ≥0.2.3-alpha.1 bootstrap 协议 v3、Python PTC 整族删除、Node PTC 默认 scoped REPL |
| `instanceof TypeError` 分支失效 / 工具失败读不到错误码 | VD-022-023-14 | ≥0.2.3-alpha.1 skills provider 抛 `SkillError`+`SKILL_INVALID_DEFINITION`；工具/web 错误码分类化 |
| 桌面/Python SDK 的 Node 与 npm 装的不同 / CI 重闸误删待测产物 | VD-022-023-15 | ≥0.2.3-alpha.2 四个载体统一钉 Node 24.22.3；重闸改显式 `DSH_NODE_COMPAT_BUILD=1`；插件契约零变化 |
| 从包根 import 组件拿到空 `apply()` / 组件不渲染 | VD-022-023-16 | ≥0.2.3-alpha.3 三 Client 包转 immediately 动态包，值/类型/增强统一 `<pkg>/client` |
| `ReactDOM.render is not a function` / 自带 React 18 副本元素不渲染 | VD-022-023-17 | ≥0.2.3-alpha.3 共享模块表 React 19；不自带副本，删 `defaultProps`/字符串 ref 等 |
| 设置页多出一条独立行 / shadow 内置 General 行失效 | VD-022-023-18 | ≥0.2.3-alpha.3 内置行迁 `settings.general.group.*.item` 槽 |
| 非法工具参数不再按 `MALFORMED_RESPONSE` / 该轮被默认重试 | VD-022-023-19 | ≥0.2.3-alpha.3 新码 `INVALID_TOOL_ARGUMENTS` 并进默认重试表 |
| 组合行写 `@deepseek-ai/dsh-session` 报 `invalid plugin, expect function or object with an "apply" method` | VD-022-023-20 | ≥0.2.3-alpha.4 改挂 `@deepseek-ai/dsh-session-store`（保行 id），值导入迁 store 包 |
| `Session.create is not a function` / `ctx.sessionData` 缺位 / `foldRequestHeader` 没替代 | VD-022-023-21 | ≥0.2.3-alpha.4 挂 `session-data-persisted`，构造走 `ctx.sessionData` + `prepare/flush/enter/announce` |
| 新会话 seq 少 1 / `session/end-seed` 消失 / 权限预设变成 `defaultPreset` | VD-022-023-22 | ≥0.2.3-alpha.4 空 seed 不再写 end-seed；要算历史就用 resume/restore |
| `AggregateError` / 监听器移除后当轮还跑 / `waterfall` 中间值丢 | VD-022-023-23 | ≥0.2.3-alpha.4 `ctx.emit` 跑全量并聚合错误；派发中移除的监听器跳过 |
| Session 面板指示点消失 / `SessionPanelIndicatorOwnerProps` 找不到 | VD-022-023-24 | ≥0.2.3-alpha.4 `conversation.session.panel.indicator` 删，改 `sessionActivities` + activity.icon |
| `PresentationInjected` 找不到 / `ChatPresentationPolicy` 缺 `programCallsOpen` | VD-022-023-25 | ≥0.2.3-alpha.4 chat node 从槽 props 取 `usePresentation` |
| `exec.parent === outerToken` 恒 false / 按 parent 建的 Map 查不到 | VD-022-023-26 | ≥0.2.3-alpha.4 `parent` 变 `{ token, environment }` |
| `remote.session.modelCatalog is not a function` / `nativeOpen` 加载失败 / `feedback/committed` 没了 | VD-022-023-27 | ≥0.2.3-alpha.4 Remote 迁 `models/*`、`desktopFiles/*`；feedback 只认活会话 |
| `ctx.sessionFileReferences` undefined / 新缝取不到 | VD-022-023-28 | ≥0.2.3-alpha.4 缝表 +10/−1；新缝需对应插件行在场 |
| 模型不在目录 / 代理拒 `"tools": []` / `ENVIRONMENT_DAEMON_UPGRADE_REQUIRED` / PTC reset 无提醒 | VD-022-023-29 | ≥0.2.3-alpha.4 pi-ai 1.8、环境协议 1.0、`ptc-runtime/state-lost` |
| 自带 React 副本组件空白 / `Invalid hook call` / 新包 import 解析失败 | VD-022-023-30 | ≥0.2.3-alpha.4 新增 `client-ui-react` 模块表行；+16 包 |
| `ctx.environments` 取到 undefined / 组合行 `environment-ssh` 装不上 / `ENVIRONMENT_*` 错误码消失 | VD-023-030-01 | ≥0.3.0-alpha.1 `environment*` 全族改 `exec-host*`（包/缝/错误码/工具契约/持久字段/daemon 路径）；**profile bundles 里的 `dsh-client-ui-environment` 也要改** |
| `data.evaluateState is not a function` / `checkpoint is not a function` / `SESSION_STATE_UNREGISTERED` | VD-023-030-02 | ≥0.3.0-alpha.1 State Map 迁 `ctx.sessionData.register`；checkpoint 六方法删；registry 无提供者不激活 |
| 投影 apply 抛错不再冒泡 / 监听器收到多余的帧 / 批量 append 只来一次回调 | VD-023-030-03 | ≥0.3.0-alpha.1 停摆单元不再抛（读 `snapshot.error`/`meta[key].error`）；`seq` 改 watermark、一批一帧 |
| `cachedPredecessorTitle is not a function` / 会话列表标题读空 | VD-023-030-04 | ≥0.3.0-alpha.1 改 `getProjectionsFromCache(header, keys, { acceptLowerFormatVersion })` |
| `agents:` 行残留导致配置校验失败 / `ctx.agentLoop.createAgent is not a function` / `CONFIGURED_AGENT_IDENTITIES_KEY` 找不到 | VD-023-030-05 | ≥0.3.0-alpha.1 建 Agent 走 `ctx.agents.*`；**`agent-loop` 的 `agents` 配置删（残留即起不来）** |
| `prepareContinuable is not a function` / 子代理不继承父级上下文 | VD-023-030-06 | ≥0.3.0-alpha.1 改 `readonly continuable = true` + `inheritsParentContext`；`childSessionMeta` 去 `isSeeded` |
| `ctx.sessionActivities` undefined / `SessionPanelProps` 找不到 / jobs 与 agent-team 的 section props 没了 | VD-023-030-07 | ≥0.3.0-alpha.1 改 `ctx.sessionPanelActivities.register`；三 client 包删 17 个内部 prop 类型 |
| 想在选择胶囊里加动作 / 活动条目要展开体或自定义状态图标 / 想在开发者工具底栏加页签 | VD-023-030-08 | ≥0.3.0-alpha.1 槽 +5：`conversation.chat.selection-actions`、`activity.item.{content,details,status}`、`devtools.bottom.tab` |
| 模型看不到当前工作目录 / 目录删了不纠正 | VD-023-030-09 | ≥0.3.0-alpha.1 CWD 行与校验迁新插件 `dsh-working-directory-context`（自建组合要补挂） |
| New session 旁的上传按钮没了 / 导入报 512 MiB 上限 / `archive` 变 `archiveFd` | VD-023-030-10 | ≥0.3.0-alpha.1 chat 导入 bundle 退役改挂 `web-app`；上限 5 GiB；新增 `stagingDirectory` |
| 模型不在目录 / `bootstrap protocol mismatch` / Windows CUA 报 `USER_ACTIVE` | VD-023-030-11 | ≥0.3.0-alpha.1 pi-ai 1.9、PTC 协议 6、app-cast 15fps、macOS CUA 30s watch、SSH 设置下沉 `bootstrap` |
| 会话恢复器跨版本读空或断言炸 / `origin` 多出 `rewind` / `source` 多出 `latest-reminder` | VD-023-030-12 | ≥0.3.0-alpha.1 7 个 SHA 换值（含 `workspace-root/change` 加 `host?`）；event 名集合未变 |
| `SESSION_DATA_SERVICE_UNAVAILABLE` / `ArraySessionData` 构造参数不够 | VD-023-030-13 | ≥0.3.0-alpha.1 构造需第二参数 `service`；服务过期即拒（`fiber.restart` 后不可 fork） |
| `assertNever` 编译失败 / `listForViewer` 参数不够 / `reviewLists` 签名变了 | VD-023-030-14 | ≥0.3.0-alpha.1 Forge 加 `'tool-missing'`、`ForgeViewerQuery` 三必填、`reviewLists` 收 `ForgeReviewQuery` |
| `0.3.0-alpha.1` 宿主上被拒载 / 枚举清单少一行 / `<0.3.0-0` 上界不再覆盖 | VD-023-030-15 | ≥0.3.0-alpha.1 闸门 blob 未变**但上界要抬到 `<0.4.0-0`**；枚举补 `0.3.0-alpha.1` 一行 |
| `ctx.rewind` 取到 undefined / `RewindRequest` 找不到 / profile 里 `id: rewind` 行加载失败 / 撤回按钮消失 | VD-030-030-01 | ≥0.3.0-rc.1 `client-ui-rewind` **整包删除**（`ctx.rewind` 缝 −1、`rewind` Remote 与两类型删、槽 occupant 清空、包 445→444）；**`origin:'rewind'` 会话数据仍可读，别删解析分支** |
| 活动条目行尾想要自定义操作 / 注册 `activity.item.actions` 后不渲染 / 行尾出现两个箭头 | VD-030-030-02 | ≥0.3.0-rc.1 槽 +1 `conversation.session.panel.activity.item.actions`（keyed/session/inline，key 已占 `subagents`）；占位后**取代 `goto` 箭头** |
| `blockAnimations` 配置不被识别 / 想给「减少动态效果」做联动 / `animationsAvailable` 缺失 | VD-030-030-03 | ≥0.3.0-rc.1 `@deepseek-ai/dsh-cua` 加 `blockAnimations`（默认 false）+ Remote `animationsAvailable()` + 实验缝 `ctx.cuaAnimationPreference`（由 ui-cua 提供） |
| 担心 rc.1 又要改 peer / 又要改会话解析——不用 | VD-030-030-04 | ≥0.3.0-rc.1 闸门同 blob（第 13 连续）、`SESSION_FORMAT_VERSION` 仍 4、`engines.node` 未变、工具目录/primitives/persistence 全零 diff；代码零动作 |
| 以为 cordis 4.2.0 转正 = 框架换代 / devDeps 里钉了 cordis 预发布串 | VD-030-030-05 | ≥0.3.0-rc.1 vendor 18 包**只改版本串**、`vendor/cordis/src/**` 零 diff；七项 API 结论原样 |
| 照指南目录名判断「alpha.1 就该没了」 / 迁移清单版本写错 | VD-030-030-06 | 指南挂 `v0.3.0-alpha.1/` 而删包**落地在 rc.1**——第五例；一律先 `git ls-tree` 看真文件在不在 |
| 读到实验包（app-cast / cua-animations / cua-windows / ui-subagent）源码变化想跟着改 | VD-030-030-07 | ≥0.3.0-rc.1 变更全在实验区内部；`SubagentCatalogInjected` 形状未变、primitives 导出未变 → 外部零动作 |
| `dsh-cua-bundle` 加载失败 / import 那个退役 patch 解析失败 / 设置页找不到 Computer use 开关 / 升级后 CUA 没开 | VD-030-030-08 | ≥0.3.0-rc.2 Computer use **转内置设置** `ui-cua.enabled`（rc.2 默认 false，⚠ **rc.3 起默认 true**，见 VD-030-030-17）；包与 `cua.patch.yml` 退役，替代 `@deepseek-ai/dsh-web-app/cua.patch.yml`；profile 启动自动迁移 |
| 想在内置项卡片与详情页头放同一个控件 / 注册 `plugins.item.control` 后不渲染 / 旧 `dsh-cua-bundle` key 还占着 bundle 槽 | VD-030-030-09 | ≥0.3.0-rc.2 槽 +1 `plugins.item.control`（**keyed**/root，已占 key `ui-cua`）；`plugins.item` 加 occupant `ui-cua`；两 bundle 槽清掉 cua key |
| import 宿主内部包路径断（`packages/experimental/cua*`）/ 文档链接 404 / 按目录名 grep 的门禁失效 | VD-030-030-10 | ≥0.3.0-rc.2 CUA 包群 `experimental/`→`computer-use/`、`frame-forwarding`→`shared-texture/`、`cua-bundle` 删除；**包名不变，走包名的导入不受影响** |
| 按旧行号（708/758/894/900）定位 `data-plugin-config` / CSS order 压卡片失效 | VD-030-030-11 | ≥0.3.0-rc.2 行号 → **711/761/897/903**；CSS `.detailSections` 仍 `display:flex`（`:1604` 未漂） |
| 担心 rc.2 又要改 peer / 又要改会话解析 / 又要改 JSONL 解析——不用 | VD-030-030-12 | ≥0.3.0-rc.2 闸门同 blob（第 14 连续）、`SESSION_FORMAT_VERSION` 仍 4、`engines.node` 未变、工具目录/primitives/缝表/persistence 全零事实 diff |
| 照指南目录名判断「rc.1 就该没了」 / 源码构建 `make clean` 报 `unknown entries remain` | VD-030-030-13 | 指南挂 `v0.3.0-rc.1/` 而**落地在 rc.2**（第六例）；删旧原生产物只动已无 `package.json` 的 `packages/experimental/{app-cast,cua-animations,cua-macos,cua-windows}` |
| 插件管理器里 CUA 行不见了 / Experimental 徽标位置变了 / 扩展列表长度变了 | VD-030-030-14 | ≥0.3.0-rc.2 `cua-bundle`/`cua-mcp` 撤出 EXPERIMENTAL 徽标集、`experimental-auto-review` 从 MORE 升 EXTENSION |
| 想在窗口预览里画指针/高亮/标注 / 注册 `app-cast.overlay` 后永久空白 / `ctx.appCastOverlays` 取到 undefined | VD-030-030-15 | 查卡 |
| 无人值守审批把 Turn 挂死 / `AskUserQuestionRequest` 报 `wait` 与 `timeout` 互斥 / 想显示宿主级倒计时 | VD-030-030-16 | 查卡 |
| 升级后 Computer use 自己开了 / 内置 `computer-use` 技能盖住我的同名技能 / 没改代码行为却变了 | VD-030-030-17 | 查卡 |
| Chat 里调用工具报 `UNKNOWN_TOOL` / Chat 不再显示工作目录行 / 覆盖过 `preset-chat` 想复刻官方行为 | VD-030-030-18 | 查卡 |
| 担心 rc.3 又要改 peer / 又要改会话解析 / 又要刷 DOM 锚——不用 | VD-030-030-19 | 查卡 |
| 照指南目录名判断「rc.2 就该只留 Web 工具 / CUA 就该默认开」 | VD-030-030-20 | 查卡 |
| 读到 CUA 首次使用提示 / `cua-animations` 双 tsconfig / Swift·C# 大改想跟着改 | VD-030-030-21 | 查卡 |
| 省略 `description` 的 bash 调用报 `missing required property "description"` / `presentCall` 省略时没有 description 键或 content 键 | VD-030-030-22 | 查卡 |
| 无 description 的 bash 结果显示成通用行 / 退出码徽标不见了 / 持久 shell 被误渲染成终端卡 / `description: null` 或空白 | VD-030-030-23 | 查卡 |
| 担心 rc.4 又要改 peer / 又要改会话解析 / 又要刷 DOM 锚——不用 | VD-030-030-24 | 查卡 |
| 省略 `description` 调 `pwsh` 报 `missing required property "description"` / `pwsh.presentCall` 省略时没有 description 键或 content 键 | VD-030-030-25 | 查卡 |
| 无 description 的 `pwsh` 结果显示成通用行 / 超时转后台（`moved to background job`）的 bash·pwsh 结果被标退出码或显示完成 / `isSpilledShellCall` 找不到导出 | VD-030-030-26 | 查卡 |
| 担心 rc.5 又要改 peer / 又要改会话解析 / 又要刷 DOM 锚——不用 | VD-030-030-27 | 查卡 |
| ⚠ `engines.dsh` 写 `<0.4.0-0` 的插件在 0.4.0-alpha.1 上被拒载 / 枚举清单少 `0.4.0-alpha.1` / 以为闸门没变就没事 | VD-030-040-01 | 查卡 |
| `ctx.toolExecHosts` undefined / `ctx.workflowEngine` undefined / `ctx.execHostPolicy`、`ctx.auxiliaryModel`、`ctx.worktreeUi` 取不到 | VD-030-040-02 | 查卡 |
| `connectors.actions` 的按钮不见了 / 想在 hero、插件详情节、侧栏工作区头部、workspace 目录流挂东西没席位 | VD-030-040-03 | 查卡 |
| 按旧 SHA 白名单解析 `session.v4.jsonl` 丢事件 / 解析第五条 event 失败 / 不认识 `environment/change` | VD-030-040-04 | 查卡 |
| `inject: ["remote", "remote.goals"]` / `ctx.get("connection.authentication")` / `uiSession.sessionStatus` 要改 / 升级后没坏但以后会坏 | VD-030-040-05 | 查卡 |
| `ctx.on(ev, fn, true)` 不再前置 / tsc 报 boolean 不能赋给 `EventOptions` / `agentCarrier`、`parentAgentOptionsForDelegation` 找不到导出 | VD-030-040-06 | 查卡 |
| 模型可见工具少了 `workflow`/`ralph` / profile 报缺插件 / `getSectionOrder("TOOL_WORKFLOW")` 报错 | VD-030-040-07 | 查卡 |
| profile 报缺 `dsh-tool-exec-host` / `change_host` 报 `HOST_NOT_ALLOWED` / 旧会话选了执行主机后调用失败 / `HOST_SWITCH_AFTER_WORKTREE` 找不到 | VD-030-040-08 | 查卡 |
| `Workspace.path`/`status()` undefined / 旧版 DSH 打不开升级后的 workspace / `workspace/follow` 多出 baseline·increment / `forgePanel.*Worktree*` 方法不存在 | VD-030-040-09 | 查卡 |
| `ctx.agents.register is not a function` / 监听 `agent/request-error` 不再触发 / `RequestErrorAction` 编译失败 / `AGENT_INVALID_OPTIONS` / 子代理 `outputSchema` 被拒 | VD-030-040-10 | 查卡 |
| 标题/Timeline/翻译配置字段校验失败插件不启动 / 翻译 provider `deepseek-account`·`deepseek-official` 被拒 / 会话内容发到了别的 provider 或计费变了 | VD-030-040-11 | 查卡 |
| 新会话选择器里预设消失 / Agent presets 报 `never started` / 预设报 `waiting for ptcRuntime` / `dsh-tools` 拒 `mode` 字段 | VD-030-040-12 | 查卡 |
| `session/page` 不存在 / `session.fork` 拒 `origin` / `SessionPersistence` 子类编译不过 / `compactionRetries` 被拒 / `credentials` 启动卡死 / CUA 报 `relative` 无效 / `JobRegistry` 抽象成员缺失 | VD-030-040-13 | 查卡 |
| 按旧行号找 `data-plugin-config` 失效 / `.detailSection` 类名选择器不中 / 内部包路径 import 断 / 想找新 primitives 导出 | VD-030-040-14 | 查卡 |
| `ctx.timer` is undefined / `inject: ["timer"]` 后插件升级不激活 / `ctx.setTimeout` 报未注入 | VD-030-040-15 | 查卡 |
| `ctx.forge.watch is not a function` / `readReview`·`viewerSources`·`listForViewer` 不存在 / `findByHead` 不再 reject / `FORGE_PROVIDER_UNAVAILABLE` | VD-030-040-16 | 查卡 |
| `ctx.remote.session.search is not a function` / `session_search` 报未知参数 `availability` / 搜索空了要配 `openAt` | VD-030-040-17 | 查卡 |
| 配置校验报 `executionMode`·`scriptPersistence`·`replScoped` / `dsh-ptc-runtime-node/configuration` 找不到 / `per-call` 顶层 `return` 被拒 | VD-030-040-18 | 查卡 |
| `ctx.agentLoop.create is not a function` / `ctx.agents.create` 返回的不是 Agent 本身 | VD-030-040-19 | 查卡 |
| `workspaceFiles` 参数错 / `scope.workspaceRoot` undefined / `workspace/session-stop` 拿到 undefined / `session archived` 不匹配 | VD-030-040-20 | 查卡 |
| `agent-preset/locked` / `defaultEnabled.get is not a function` / teamwork 开关被带到新 Session | VD-030-040-21 | 查卡 |
| 自定义 Web 组合 `ui-commands` 加载失败 / `data-conversation-composer-overlay` 无效 / 输入 `/` 无候选 | VD-030-040-22 | 查卡 |
| `step compaction failed: compaction-basic` / `MODEL_SWITCH_COMPACTION_FAILED` / `buildNativeExecutable` 找不到 / `sourceSigning` 不生效 | VD-030-040-23 | 查卡 |
| 想给草稿引用 chip 加图标没席位 / 11 个 event SHA 未知 / `shell.overlay` occupant 或 `sidebar.workspaces` 的 `collapsed` 对不上 / 新包 import 找不到 | VD-030-040-24 | 查卡 |
| `Type '"my-plugin"' is not assignable to type 'MessageSource'` / `declare module '@deepseek-ai/dsh-llm'` 类型时好时坏 | VD-030-040-25 | 查卡 |
| transcript 消息列里 `var(--dsh-chat-content-width)` 失效 / `conversation.chat.node` 变窄或宽度不对 | VD-030-040-26 | 查卡 |
| 缝数断言 148 变 147 / `ctx.config` 不在 seam 表以为被删 / `skill` 缝或 `session/types.ts` blob 变 | VD-030-040-27 | 查卡 |
| 0.4.0-rc.1 要不要改 peer·重算 SHA·刷锚点 / cordis 4.3.0 有没有新行为 | VD-030-040-28 | 查卡 |
| 枚举式 `engines.dsh` 清单少 `0.4.0-rc.1` 一行 / vendor 版本表（cordis 4.3.0） | VD-030-040-29 | 查卡 |

完整卡与 PENDING 项 → `references/version-delta-ledger.md`（**155 卡**，含 §7 0.2.0→0.2.1、§8 0.2.1→0.2.2、§9 0.2.2→0.2.3、§10 0.2.3-alpha.3→alpha.4、§11 0.2.3-alpha.4→0.3.0-alpha.1、§12 0.3.0-alpha.1→rc.1、§13 0.3.0-rc.1→rc.2、§14 0.3.0-rc.2→rc.3、§15 0.3.0-rc.3→rc.4、§16 0.3.0-rc.4→rc.5、§17 0.3.0-rc.5→0.4.0-alpha.1）。未命中症状：Grep 台账文件症状列。

## 核心定论（已裁决，不得与旧文档混读）

1. **兼容性闸门判定面（双时代，VERIFIED@源码锚定）**：
   - **纯 peer 时代（0.1.7-rc.1 ～ 0.2.1-alpha.3）**：宿主只读插件 `package.json.peerDependencies` 中 `@deepseek-ai/dsh`/`@deepseek-ai/dsh-*` 前缀项，`semver.satisfies(runtime, range, {includePrerelease:true})`；**不读 engines.dsh、不读 dsh.plugin.json**（锚 `packages/boot/app-boot/src/plugin-compatibility.ts:61-88@0.1.7-rc.2+0.2.0-rc.2`，0.2.1-alpha.1..3 零 diff）。
   - **engines.dsh 时代（≥0.2.1-alpha.4，含 rc.1/rc.2）**：包自带 `engines.dsh` range **单独决定**兼容性（peers 全忽略）；无该键才回落 peer 规则。`workspace:` 值只在 peers 合法（engines.dsh 内判不兼容）；`engines` 非对象/`engines.dsh` 非字符串 → **拒载**。拒载记录字段 `peers` 改名 **`requirements`**（`IncompatiblePlugin` 与 app-boot `PluginCompatibility` 同步；锚 `plugin-compatibility.ts@0.2.1-alpha.4` + 官方指南 `docs/upgrade-guide/v0.2.1-alpha.3/plugin-engines-dsh/`）。跨线解锁开关：无 engines.dsh 的包仍是放宽 peer range；有则改 range 本身（或删键回退 peer 规则）；`dsh plugin allow-version` 豁免语义两时代不变。
2. **semver 预发布三结论**（semver 包实测）：`^x.y.z-rc.n || …` 只连同三元组 rc，**跨线 caret 是假声明**；`>=a-rc.1 <b-0` 上界健全；精确枚举 `A || B` 无暗坑。`<0.2.0-0` 拒所有 `0.2.0-rc.x`。
3. **三层模型**（适配的实质）：元数据层（hosts.mjs→peerRange→sync-hosts 单源下发）→ 验证层（CI 逐 rc 真机矩阵）→ 运行时层（能力探测窄腰）。只抄 peer 不抄 CI = 把没验证的版本写进白名单。
4. **版本识别三级优先**：能力探测（`typeof x==='function'`，禁止读版本号）> 宿主版本号双锚点（realpath+prefix）> **禁止**用插件自己 node_modules 判宿主。分支决策集中一个窄腰文件。
5. **inject 强校验**：`dsh.client.inject` 清单 0.2.0+ 挂载期报错；插件级 inject 卡 PENDING 会触发启动审计失败——能 scoped 就 scoped。
6. **取证口径红线**：farm 共享格 ≠ 某线能力源（外来 peer hoist「假满足」四例实证）；逐线断言须用 `npm pack <pkg>@<rc>` 读类型面或只装目标包的干净格。npm 查询钉 `--registry`（镜像污染）。
7. **0.2.2 / 0.2.3 两线的判据事实（2026-11-27 复核）**：①删除边界只看真包导出面/真 tag，不照指南目录名（`useAnchoredPosition` 删于 **0.2.2-rc.2**，指南却挂在 `v0.2.2-alpha.2/` 目录）；②闸门 `plugin-compatibility.ts` blob `2e4ca5736a77` 自 0.2.2 全线跨到 0.2.3 双 alpha（八 tag 连续）——**装载判据的重心全在枚举串维护**，α 车同样换 runtime 字符串；③0.2.3 的 Node 地板是**宿主** `engines.node`（`^24.22.3 || >=26.13.1`），不是插件声明面；④包结构重组（47 处）只打「import 宿主内部包路径」的插件，走公开 `ctx.*` 缝的零动作。逐版数据层（含未核实项）→ `<ws>/mine-dsh-plugins/dsh-docs-deliverables/source-analysis/v0.2.2-*`、`v0.2.3-alpha.{1,2}`。
8. **0.3.0 / 0.4.0 线的判据事实（2026-12-27 复核到 `0.4.0-rc.1`；`0.4.0-alpha.2` = `22f5e5ba5f`、`0.4.0-alpha.3` = `aea4633933`、`0.4.0-rc.1` = `a27af8b272`；早前 0.3.0 基点：`0.3.0-alpha.1` = `741a7ae1a5`、`rc.1` = `bb6cdc3826`、`rc.2` = `3c8592f541`、`rc.3` = `181d6850ad`、`rc.4` = `22a53e17f6`、`rc.5` = `42235f1263`、`0.4.0-alpha.1` = `e018ed8b99`）**：
   - **闸门 blob 仍 `2e4ca5736a77`（到 0.4.0-alpha.1 已第 **18** 个连续 tag），判定逻辑零动作——但「唯一安全」的上界逐线外推：`<0.3.0-0` 不覆盖 0.3.0 线、`<0.4.0-0` 也不覆盖 0.4.0-alpha.1**（`0.4.0-alpha.1` 里数值 `0` < 字母 `alpha`，大于 `0.4.0-0` → **拒载**）。跨 0.3 线要 `<0.4.0-0`、跨到 0.4.0 线必须抬到 **`<0.5.0-0`**（VD-023-030-15、VD-030-040-01）。这是每轮最容易被漏的一条：**闸门没变 ≠ peer 不用动**。
   - **alpha.1 主题是「换命名空间」，不是换判定**：`environment*`→`exec-host*`、state 面上移 `sessionData`、创建面上移 `agents`、活动面改名 `sessionPanelActivities`——四处都是「名字变了、逻辑没变」，症状多为 undefined / 配置校验失败 / 编译断，而非装不上。
   - **rc.1 是线内收口车，代码面几乎零动作**：`client-ui-rewind` 整包撤场（`ctx.rewind` 缝 −1、包 445→444，VD-030-030-01）、槽 +1 `activity.item.actions`（-02）、CUA 偏好族补 `blockAnimations`/`animationsAvailable`/`cuaAnimationPreference`（-03）、vendor 18 包只改版本串且 cordis 转正 `4.2.0`（-05）。**闸门、`SESSION_FORMAT_VERSION`、`engines.node`、工具目录、primitives 导出面、persistence 全零 diff**（-04）；其余全是实验区内部改动（-07）。
   - **rc.2 主打「Computer use 转内置」**：`@deepseek-ai/dsh-cua-bundle` 整包退役（含 `cua.patch.yml`），Computer use 变 Web/Desktop 内置设置行 `ui-cua` 的 **`enabled`（默认 false）**，profile 加载时由 `packages/boot/app-boot/src/migrate-cua.ts` 自动迁移（选中过则打开开关并插行，只残留依赖则仅删依赖）；槽 +1 `plugins.item.control`（-09）；CUA 包群 `experimental/`→`computer-use/`、`frame-forwarding`→`shared-texture/`（**包名不变**，只断路径级引用，-10）；详情页 `data-plugin-config` 锚再漂 711/761/897/903（-11）。**闸门/会话格式 4/Node 地板/工具目录/primitives/缝表 138/持久化 event 与 SHA 全部零事实 diff**（-12）。
   - **rc.3 是「Computer Use 收口车」：加性面为主，唯二危险是默认值翻转**：①新缝 **`ctx.appCastOverlays`（139→140）** + 新 keyed 槽 **`app-cast.overlay`（151→152）**——预览里的指针/高亮改由各插件自己在 Client 侧画（Host `register({key, watch})`，**与 Client 槽必须成对**，-15）；②阻塞提问/审批加**宿主级期限**（`AskUserQuestionRequest` 变 `wait`/`timeoutMs` 互斥联合、新 Remote `watchTimeout`/`holdTimeout`、到期 `ASK_TIMED_OUT` 且 **Turn 保持活跃**、CUA `approvalTimeoutMs` 默认 30000，-16）；③⚠ **`ui-cua.enabled` false→true、CUA `offerSkill` false→true**（编译期完全无感，只在升级那一刻改行为，-17）；④内置 **`chat` preset 收紧工具面**（只留 `web_search`/`web_fetch`，其余 `UNKNOWN_TOOL`；Chat 不发 CWD 行；新配置 `tool-registry-native.allow` 与 `working-directory-context.required`，-18）。**闸门第 15 连续、`SESSION_FORMAT_VERSION` 4、`engines.node` 值不变、工具目录/primitives/设置核心/`ctx.root`/persistence 全零 diff、详情页行号未漂（仍 711/761/897/903）、包结构 452→452**（-19）。
   - **rc.4 是「bash `description` 执行期放宽车」：零必做**——模型看到的 `bash` schema 仍必填 `description`（`required: ['description','command']`，描述文本不变），但**执行期/回放接受省略**（`BashToolArgs.description?`；传入仍必须是非空白字符串，`null`/数字仍被 schema 拒；`presentCall` 省略时前景卡无 `description` 键、后台卡无 `content` 键；`:656` 把模型 `required` 补回是**有意分开**，别当 bug 改回去，-22）；配套改终端卡模型 `shellCall(block, parsed)`：**省略 description 不再一律当持久 shell**——仅当 `name==='bash'` 且结果块 `meta.cwd` 是绝对路径才当一次性命令（显示 cwd/输出/退出码），否则 `persistent:true` 通用行；传入 `null`/空白一律退回通用行（-23）。**闸门第 16 连续、`SESSION_FORMAT_VERSION` 4、`engines.node` 值不变、缝 140/槽 152/持久化/工具目录/primitives/错误码/设置核心/`ctx.root`/详情页行号/指南 283→283（+0 篇）/包结构 452→452 全零 diff；450 个 `package.json` 只是 `version` 行**（-24）。
   - **rc.5 是「`pwsh` `description` 执行期放宽 + 终端卡识别收尾车」：零必做**——rc.4 的 bash 放宽镜像到 `pwsh`（模型 schema 仍必填 `description`、`required: ['description','command']`，**执行期/回放接受省略** `PwshToolArgs.description?` `:85`；传入空白串仍拒、`null`/数字仍被 schema 拒；内联 `presentCall` 省略时前景卡无 `description` `:617`、后台卡无 `content` `:611`；`:640` 把模型 `required` 补回，-25）；终端卡模型省略 description 的一次性命令识别**不再限定 `bash`**（`oneShot` 只看 `'kind' in block` 且结果绝对 `meta.cwd` `:214`），新增 **`PROMOTED_MARKER`**（`:255`，尾标 `[still running after …ms; moved to background job …]` 须在输出**末尾**），`isSpilledShellCall` 改名扩义为 **`isStatuslessShellCall`**（`:264`）——前景 `bash`/`pwsh` 结果以该尾标结尾 → 通用行、无 `[data-terminal]`、不推断退出码（显式 `run_in_background` 与尾标后还有输出不受影响，-26）。**闸门第 17 连续、`SESSION_FORMAT_VERSION` 4、`engines.node` 值不变、缝 140/槽 152/持久化/工具目录/config-catalog/primitives/错误码/设置核心/`ctx.root`/DOM 行号/指南 283→283/包 452→452 全零 diff；450 个 `package.json` 只是 `version` 行**（-27）。
   - **0.4.0-alpha.1 是「0.4.0 线开线车 · 迄今单车间隙最大」：不是 alpha 就能跳过**——rc.5→alpha.1 `5486 files / +159633 / −100495`（`vendor/` 80 files / +4612 / −666），**36 篇指南一次性新增（挂 rc.2×7 / rc.3×5 / rc.4×13 / alpha.1×11 四目录）+1 删**。①⚠ **`<0.4.0-0` 同样拒载 → `<0.5.0-0`**（闸门 blob 第 18 连续，-01）；②**Cordis `4.2.2-alpha.3` 家族 18 包**（`vendor/cordis/src` 6 文件 +58/−36，**不再是纯版本串**）：关联服务键 `.`→`:`（`remote:<ns>`/`connection:authentication`/`uiSession:<name>`，`.` 静默归一**是临时的**，-05）、`ctx.on/once` 第三参须 `EventOptions` 对象（`true` 不再 prepend，-06）、删 `agentCarrier`→`scopeTarget(agent, agent)` 与 `parentAgentOptionsForDelegation`（-06）；③**`workflow`/`ralph` 整族移除**（6 包删、`ctx.workflowEngine` 消失、ralph bundle 打开 profile 自动移除，-07）；④`tool-exec-host`→**`exec-host-policy`**、`ctx.toolExecHosts`→`ctx.execHostPolicy`，**会话级允许主机列表默认仅本机**、越界 `HOST_NOT_ALLOWED`、`allowHostSwitch` 删（-08）；⑤**Workspace/Schedule 存储域 v3**（`Workspace.path`/`status()` 删、旧版拒读、`workspaceId`、`environment/change`、worktree 拆 `ctx.worktreeUi`，-09）；⑥Agent 工厂 `AgentFactory.start()`、`ctx.agents.register` 删→`registerTestAgent`、`agent/request-error`→**`agent/request-finish`**（`reason: FinishReason`/`config: LlmCallConfig`）、子代理去 `outputSchema`（-10）；⑦新包 `@deepseek-ai/dsh-auxiliary-model` + core 缝 `ctx.auxiliaryModel`，标题/Timeline/翻译默认改走 DeepSeek Flash、翻译 provider→`llm`（-11）；⑧`agent-tool-presentation` 退役→直写 `tool-registry-native`/`-ptc`（-12）；⑨其余 17 篇指南批（session/fork/persistence、compaction、credentials、CUA `normalized`/系统输入默认开、`JobRegistry.detach()`、`newFilePreview` 失效、pi-ai 1.10/1.11，-13）；⑩数据面：**缝 140→141**（+`auxiliaryModel`/`execHostPolicy`/`worktreeUi`，−`toolExecHosts`/`workflowEngine`，-02）、**槽 152→160**（+9/−1，删 `connectors.actions`，-03）、**event 65→66 且 5 SHA 换值**（+`environment/change`，-04）、**primitives +4**（`FailureNotice`/`useRetryNotice`/`useRetryMenu`/`MenuRetry`）、**DOM 锚 711/761/897/903 → 578/629/861/866**（组件与 CSS Module 大规模重构，`.detailSections` 仍 flex）、工具包行 39→37、**包 452→450**（+6/−8）（-14）。`SESSION_FORMAT_VERSION` 仍 4（`:93`）、`engines.node` 值不变、`llm/error.ts` 与 `settings/src/index.ts` 零 diff。
   - **`SESSION_FORMAT_VERSION` 仍 4、`engines.node` 仍 `^24.22.3 || >=26.13.1`**；alpha.1 的持久化 **event 名集合未变（65 个）但 7 个 SHA 换值**（`origin` +`rewind`、`source` +`latest-reminder`、`workspace-root/change` 加 `host?` 且 `data.environment`→`data.host`），**rc.1 / rc.2 对 persistence 均零事实 diff**（`origin:'rewind'` 变体保留；rc.2 起宿主文档把 `Sources:` 的 `file:line` 收成 `file`，那是文档纪律不是契约）。
   - **指南目录名 ≠ 落地版本（已到第七例，且 rc.3 是三连）**：alpha.1 的 +22 篇全挂 `docs/upgrade-guide/v0.2.3-alpha.4/`；rc.1 的唯一新篇 `client-ui-rewind-removed` 挂 `docs/upgrade-guide/v0.3.0-alpha.1/` 而**删包落地在 rc.1**（VD-030-030-06）；rc.2 新增两篇分别挂 **`v0.3.0-rc.1/`（cua-bundle-retired，落地 rc.2）** 与 `v0.3.0-rc.2/`（cua-native-cleanup）（VD-030-030-13）；**rc.3 新增三篇（chat-tools / computer-use-skill / cua-default-enabled）全挂 `v0.3.0-rc.2/` 目录、全落地在 rc.3**（VD-030-030-20）。
   - **npm 通道（2026-12-24 实测）**：`latest` = **`0.3.0-rc.4`**、`next` = **`0.3.0-rc.5`**、`alpha` = **`0.4.0-alpha.1`**——rc.4 起 `latest` 与 `next` 分开（「latest 仍是 0.2.2-rc.5」「alpha=0.3.0-alpha.1」的结论均已作废）；枚举式清单要补 `0.3.0-rc.4`、`0.3.0-rc.5`、`0.4.0-alpha.1` 三行，**别把 next/alpha 当 latest**。
   - **0.4.0-alpha.2 是「线内功能面大车」**：2447 files / +54553 / −39509。①**Timer 服务键 `timer` → `std:timer`**（读 `ctx.std.timer`，`ctx.timer` 消失；`inject: [timer]` 插件不激活；`ctx.timeout/interval/throttle/debounce/setTimeout/setInterval` 仍挂在 `ctx` 但须 inject `std:timer`）——`VD-030-040-15`；Cordis `4.2.2-alpha.4` 加性 `ctx.std`/`ctx.reflect.namespace()`/`ctx.fiber.signal|task`。②**Forge 拆六子服务** `ctx.forge.{status,actions,code,review,discussion,viewer}`（+6 缝，`inject` 须同时列 `forge:status` 等子键），`readReview→review.read` 等六处改名，`findByHead` 改 resolve `ForgeFailure`（新码 `FORGE_PROVIDER_UNAVAILABLE`/`FORGE_INVALID_ARGUMENT`）——`-16`。③**新缝 `ctx.sessionSearch`** + 新包 `dsh-session-search`/`-sqlite`；**删一元 `session/search` → 流式 `session/searchStream`**；`session_search`/`session_event_search` 删 `availability`/`event_types`/`event_surfaces`/`surfaces` 加 `fields`——`-17`。④**PTC 只留 `scoped-repl`**（删 `executionMode`/`scriptPersistence`/`replScoped` 与 `./configuration`、`resolvePersistentExecution`；`CuaAccess.ptcConfiguration()` 去 `writable`）——`-18`。⑤**`ctx.agentLoop.create()` 删 → `ctx.agents.create({sessionId,agentOptions,meta})`** 返回 handle（取 `handle.agent`）——`-19`。⑥**Workspace Files 六 RPC 改 `(sessionId, {path,hostId?}, ...)`**、`Scope.workspaceRoot` 删改 `roots`、绝对路径；**`workspace/session-stop` 改 `{ sessionIds }`**、job kill 理由 `session stopped`——`-20`。⑦subagent fork 继承到 `startActivation` 前全部事件（`agent-preset/locked`）、teamwork 开关写 `agent-team.defaultEnabled`、`TeamService.Config()` 返回活引用——`-21`。⑧Web 组合须加 `client-commands` 行在 `ui-commands` 之前、`input-trigger` 拆包、滚动标记只认 scrollport、删 `data-conversation-composer-overlay`——`-22`。⑨CUA 预构建 helper（`buildTimeoutMs`/`sourceSigning` 忽略、删 `buildNativeExecutable`）；compaction 触发点改 `floor(min(W×thresholdRatio, W − headroomTokens))`、默认 0.9 / 32768——`-23`。⑩数据面：缝 **141→148（+7）**、槽 **160→161**（+`conversation.input.reference.icon`）、**event 66→66 但 11 个 SHA 换值**、包 **450→457（+7）**、指南 **318→333（+15）**、工具目录仅 1 行 Requires 变、primitives/errors/settings/locale/DOM 锚零 diff、vendor `*-alpha.4`；闸门 blob 第 **19** 连续；枚举补 `0.4.0-alpha.2`——`-24`。
   - **0.4.0-alpha.3 是「类型面收口 + 内部性能/CSS 重构车」**：805 files / +5259 / −1902。①**LLM 类型 map 声明改到 `@deepseek-ai/dsh-llm/types`**（`MessageSourceMap`/`ContentBlockMap`/`FinishReasonMap`/`ModelModalityMap` 的 `declare module`；同一编译别混用 `@deepseek-ai/dsh-llm`，可能静默丢一组 → `Type 'my-plugin' is not assignable to type 'MessageSource'`；仅类型层、运行时不变）——`-25`；②`v0.4.0-alpha.2/transcript-width-variables` 指南**本车落地**：Chat 消息列重置 `--dsh-chat-content-width`/`--dsh-composer-card-max-width`，列内渲染器改 `100%` + `--dsh-chat-bubble-max-width`——`-26`；③seam 表 **148→147**，仅移除 `ctx.config` 表行（声明从 `client/config/src/types.ts` 挪到 `client/index.ts`，**API 仍在**）——`-27`；④其余为 transcript restyle 基准、`boot-graph.ts`、tsconfig 等内部改动；槽 161、持久化（SHA 全不变）、primitives、errors、settings、locale、工具目录、DOM 锚、包 457→457、vendor 全零 diff；指南 333→335（+2）；闸门第 **20** 连续；枚举补 `0.4.0-alpha.3`。
   - **0.4.0-rc.1 是「首个 RC · 零动作车」**：477 files / +494 / −486 = 473 个 `package.json` 只改 `version` + 4 个 `ui-settings-models` 8 语欢迎语文案/测试文件。**16 个受监视面零事实 diff**（闸门第 **21** 连续、会话格式 4、缝 147、槽 161、event 66、包 457、指南 335、工具目录 37、primitives/errors/settings/locale/DOM 锚/skill 缝/`ctx.root` 全不动）。唯一可记：**vendor 18 包转正稳定线**（cordis `4.2.2-alpha.4`→`4.3.0` 等）**仅版本串、src 零改动**——`-28`/`-29`；枚举补 `0.4.0-rc.1`。
   - **勘误（2026-12-27）**：`ctx.root` 自 alpha.1 起就是 **symbol-only `ctx[Context.root]`**（本页/alpha.1 卡曾写「仍 property」，实测 `vendor/cordis/src/context.ts` 无 `get root()`）；alpha.2/alpha.3/rc.1 相同。
   - **npm 通道（2026-12-27 实测，钉 `--registry=https://registry.npmjs.org`）**：`latest` = **`0.3.0-rc.5`**、`alpha` = **`0.4.0-alpha.3`**、`next` = **`0.4.0-rc.1`**——0.4.0 线首个 RC 走 `next`，`alpha` 停在 alpha.3；枚举式清单补齐 `0.4.0-alpha.2`、`0.4.0-alpha.3`、`0.4.0-rc.1`。
   - 逐版数据层（含未核实项）→ `<ws>/mine-dsh-plugins/dsh-docs-deliverables/source-analysis/v0.3.0-alpha.1`、`v0.3.0-rc.1` ～ `v0.3.0-rc.5`、**`v0.4.0-alpha.1`**、**`v0.4.0-alpha.2`**、**`v0.4.0-alpha.3`**、**`v0.4.0-rc.1`**；作者面向叙事 → `plugin-framework/v0.3.0-migration.md`（§十八 = rc.1 段、§十九 = rc.2 段、§二十 = rc.3 段、§二十一 = rc.4 段、§二十二 = rc.5 段、§二十三 = 可复核命令）与 **`plugin-framework/v0.4.0-migration.md`**（§一～§十五 = 0.4.0-alpha.1 开线车、§十六 = 0.4.0-alpha.2、§十七 = 0.4.0-alpha.3、§十八 = 0.4.0-rc.1、§十九 = 复核命令）。

## 老线支持六步配方（对任插件跨任一线）

1. 症状→查 VD 卡（上表）；2. peer range 按 supportedHosts 枚举加宽（hosts.mjs 单源）；3. devDeps 换代到开发线（判「假绿」前先确认该包被 src import 作类型基线——as 强转豁免案）；4. 双清单 version/engines 同步（P2 卫生级，verify-package V1）；5. publishConfig.tag 核对（防 dist-tag 错指）；6. 逐线实证（干净格/npm pack + 矩阵断言）。

## 参考分片（按需加载，勿全读）

- `references/version-delta-ledger.md` — 155 变化卡（本技能核心数据；§15 = rc.4、§16 = rc.5、§17 = 0.4.0-alpha.1、§18 = 0.4.0-alpha.2、§19 = 0.4.0-alpha.3、§20 = 0.4.0-rc.1）
- `references/host-matrix.yaml` — 十三线×5 列矩阵 + git tag 探针取证
- `references/gate-checklist.md` — D1-D11/V1-V6/G1-G6/T 门禁 42 条（分级已按裁决重标）
- `references/settings-registration-migration.md` — installSection 迁移 549 行全篇（三代定性+处方）
- `references/peer-enum-adapt-guide.md` — 09 枚举 peer 指导全篇（含逐插件适配卡）
- `references/enum-peer-index.md` — 七仓执行 INDEX（§G 修正已并入）
- `case-law/PRECEDEIndex.md` — 我方 32 仓先例索引（插件×线→当年坑+当前实态）

## 边界（不重述）

插件 authoring/install/verify 通用机制 → 宿主一方 skill `cordis-plugin-development`；host-farm 保留场启动/冒烟/装插件/取证 → `dsh-host-farm`；文件结构/家族节/判定语义 → `dsh-plugin-dev`；发版投稿 → `dsh-plugin-release`。

## Maintenance

防腐化唯一闸：`.agents/prd/skill-anchor-map.yaml`——宿主每升 rc 重跑锚点 grep，未命中→对应卡加「⚠ 待重新核实 <date>」。源文档（improve-dsh-plugins/*）冻结不改；修订只走本出口。与旧文档/记忆冲突时：version-delta-ledger + family-tab-contract v1.0 优先。
