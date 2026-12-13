---
name: dsh-plugin-peer-adapt
contentVersion: "0.2.9"
contentUpdated: "2026-12-13"
contentNote: "2026-12-13：新增 0.3.0-rc.1 线内收口车 7 卡（VD-030-030-01 client-ui-rewind 全量撤场 ctx.rewind/rewind Remote/类型/槽占位一起消失、-02 槽 +1 activity.item.actions 行尾操作位、-03 CUA 偏好族补齐 blockAnimations/animationsAvailable/cuaAnimationPreference、-04 装载判据/会话格式/Node 地板/工具目录/primitives 全零 diff、-05 vendor 18 包仅版本串 cordis 4.2.0 转正源码零 diff、-06 指南目录名陷阱第五例、-07 实验区内部改动对外零动作），host-matrix 新增 dsh-0.3.0-rc.1 条目，核心定论第 8 条补 rc.1 复核 → 105 卡（VERIFIED 99）；基线推至 0.3.0-rc.1｜2026-12-11：新增 0.3.0-alpha.1 执行宿主改名车 15 卡（VD-023-030-01 environment*→exec-host* 全族改名、-02 State Map 迁 ctx.sessionData、-03 投影停摆/发布语义、-04 cachedPredecessorTitle、-05 Agent 创建改 ctx.agents 且 agents 配置删、-06 subagent continuable、-07 sessionActivities→sessionPanelActivities、-08 槽 +5、-09 CWD 行迁插件、-10 chat 导入 bundle 退役、-11 pi-ai 1.9/PTC 6/CUA、-12 持久化 7 SHA、-13 data 服务绑定、-14 Forge 类型加宽、-15 ⚠ 上界 <0.3.0-0 失效），host-matrix 新增 dsh-0.3.0-alpha.1 条目，核心定论新增第 8 条 → 98 卡（VERIFIED 92）；基线推至 0.3.0-alpha.1｜2026-12-07：新增 0.2.3-alpha.4 Session 数据层拆包车 11 卡（VD-022-023-20 session 拆 store/data、-21 ctx.sessionData、-22 空 seed、-23 Cordis 派发语义、-24/-25 槽与 chat 渲染器、-26 exec.parent、-27 Remote 重排、-28 缝表 +10/−1、-29 pi-ai 1.8/环境协议 1.0/PTC、-30 新包 +16），并补齐 alpha.3 的 16~19 路由行 → 83 卡（VERIFIED 77）；基线推至 alpha.4｜2026-12-05：dsh-host-farm 技能实体落地，description/路由行交叉引用改为实指｜2026-11-30：新增 0.2.3-alpha.3 客户端换代车 4 卡（VD-022-023-16 三包转 immediately动态插件包/包根→/client、-17 React 18→19、-18 General Settings 行迁 group item 槽、-19 INVALID_TOOL_ARGUMENTS），host-matrix 新增 dsh-0.2.3-alpha.3 条目 → 72 卡（VERIFIED 66）；基线推至 alpha.3"
description: DSH 插件跨版本适配主技能——同时支持 0.1.0-rc.8 / 0.1.1 / 0.1.2 / 0.1.5 / 0.1.6 / 0.1.7 / 0.2.0 / 0.2.1 / 0.2.2 / 0.2.3 / 0.3.0 十一线宿主（闸门存在 engines.dsh 优先的换代：≤0.2.1-alpha.3 纯 peer，≥0.2.1-alpha.4 engines.dsh 独裁；闸门 blob 2e4ca5736a77 自 0.2.2 全线跨到 0.3.0-rc.1，共 13 tag 连续；⚠ 跨 0.3 线上界须抬到 <0.4.0-0）。凡涉及：配置面适配（cordis Config schema/schemastery/volatile/settings 表单）、老线装不上/被拒载、installSection is not a function、设置卡不派发、卡片头有但表单空白、改值不热生效、语言包不生效、peer range 怎么写、engines.dsh 拒载、requirements 字段改名、宿主换代适配（compat-0.2.0 类）、devDeps 假绿、双清单/tag 门禁、跨线发版核对、write 不再要求先 read / FS_NOT_OBSERVED 消失 / apply_patch 工具突然出现、签名块不显示 / rawText 分流、useAnchoredPosition is not a function、拒答 CONTENT_REFUSED、搜索 provider 自动选、EBADENGINE、import 宿主内部包路径断、会话 JSONL 跨版本读空、dsh-session 不再是插件（invalid plugin）、ctx.sessionData 缺位、AggregateError 监听器改动、会话面板指示点消失、exec.parent 形状变、Remote models/desktopFiles 改名、pi-ai 1.8/1.9 目录与请求默认值、ctx.environments 取到 undefined / environment*→exec-host* 全族改名、evaluateState is not a function / State Map 迁 sessionData、agents: 配置残留导致校验失败 / ctx.agentLoop.createAgent 私有化、ctx.sessionActivities→ctx.sessionPanelActivities、投影 apply 抛错不再冒泡、CWD 行消失、Forge 'tool-missing'、ctx.rewind 取到 undefined / client-ui-rewind 撤场、活动条目行尾要操作位 / activity.item.actions、blockAnimations 不识别、cordis 4.2.0 转正——一律先查本技能症状路由表。与 dsh-host-farm（宿主保留场装格/冒烟/取证）、cordis-plugin-development（宿主一方 authoring）互补不重叠。
---

# DSH 插件跨版本适配（peer-adapt）

> 用法（context7 式三段）：**①症状在本页路由表命中 VD-ID → ②到 `references/version-delta-ledger.md` 取完整卡（≤20 行/卡）→ ③可选：拿卡内锚点 grep 宿主源码现场核验**（**探针基线 = `<ws>/deepseek-harness`**：完整克隆，**48 个 `dsh-v*` tag**（0.1.0-rc.7 ～ 0.3.0-rc.1），非 shallow——各线探针直接 `git show|rev-parse|ls-tree <tag>`；零改动实证树可 `git worktree add <dir> <tag>`。老线（0.1.5-rc.2）也在这个仓里（`git show dsh-v0.1.5-rc.2:<path>`）——原独立旧仓 `dsh-repo` 是 shallow 浅克隆，会给出「找不到该 blob/tag」的假阴性，**已删除**；辅证 `<ws>/.harness-017rc2-wt`@0.1.7-rc.2；`<ws>`=本知识库所在工作区根，基线清单见 `maintenance/skill-anchor-map.yaml` meta.baselines，缺口计算跑 `dsh-version-docs-sync`）。
> 实证纪律：一切结论三态标注 VERIFIED/FARM/PENDING；原文档冻结，本技能为修订版唯一出口。

## 症状路由表（症状词 → VD-ID）

| 症状（用户/日志原话） | VD-ID | 处方一句话 |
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

完整卡与 PENDING 项 → `references/version-delta-ledger.md`（**105 卡**，含 §7 0.2.0→0.2.1、§8 0.2.1→0.2.2、§9 0.2.2→0.2.3、§10 0.2.3-alpha.3→alpha.4、§11 0.2.3-alpha.4→0.3.0-alpha.1、§12 0.3.0-alpha.1→rc.1）。未命中症状：Grep 台账文件症状列。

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
8. **0.3.0 线的判据事实（2026-12-13 复核到 `rc.1`；`alpha.1` = `741a7ae1a5`、`rc.1` = `bb6cdc3826`）**：
   - **闸门 blob 仍 `2e4ca5736a77`（到 rc.1 已第 13 个连续 tag），判定逻辑零动作——但「唯一安全」的上界 `<0.3.0-0` 已不覆盖 0.3.0 线**（`0.3.0-*` 落在 `<0.3.0-0` 之外 → **拒载**）。跨 0.3 线必须抬到 **`<0.4.0-0`**。这是本轮最容易被漏的一条：**闸门没变 ≠ peer 不用动**（VD-023-030-15）。
   - **alpha.1 主题是「换命名空间」，不是换判定**：`environment*`→`exec-host*`、state 面上移 `sessionData`、创建面上移 `agents`、活动面改名 `sessionPanelActivities`——四处都是「名字变了、逻辑没变」，症状多为 undefined / 配置校验失败 / 编译断，而非装不上。
   - **rc.1 是线内收口车，代码面几乎零动作**：`client-ui-rewind` 整包撤场（`ctx.rewind` 缝 −1、包 445→444，VD-030-030-01）、槽 +1 `activity.item.actions`（-02）、CUA 偏好族补 `blockAnimations`/`animationsAvailable`/`cuaAnimationPreference`（-03）、vendor 18 包只改版本串且 cordis 转正 `4.2.0`（-05）。**闸门、`SESSION_FORMAT_VERSION`、`engines.node`、工具目录、primitives 导出面、persistence 全零 diff**（-04）；其余全是实验区内部改动（-07）。
   - **`SESSION_FORMAT_VERSION` 仍 4、`engines.node` 仍 `^24.22.3 || >=26.13.1`**；alpha.1 的持久化 **event 名集合未变（65 个）但 7 个 SHA 换值**（`origin` +`rewind`、`source` +`latest-reminder`、`workspace-root/change` 加 `host?` 且 `data.environment`→`data.host`），**rc.1 对 persistence 零 diff**（`origin:'rewind'` 变体保留）。
   - **指南目录名 ≠ 落地版本（已到第五例）**：alpha.1 的 +22 篇全挂 `docs/upgrade-guide/v0.2.3-alpha.4/`；rc.1 的唯一新篇 `client-ui-rewind-removed` 挂 `docs/upgrade-guide/v0.3.0-alpha.1/` 而**删包落地在 rc.1**（VD-030-030-06）。
   - **npm 通道**：`next` = `0.3.0-rc.1`，`latest` 仍 `0.2.2-rc.5`、`alpha` 仍 `0.3.0-alpha.1`——**稳定通道没换线**，枚举式清单要为 `next` 通道单独加 `0.3.0-rc.1` 一行。
   - 逐版数据层（含未核实项）→ `<ws>/mine-dsh-plugins/dsh-docs-deliverables/source-analysis/v0.3.0-alpha.1`、`v0.3.0-rc.1`；作者面向叙事 → `plugin-framework/v0.3.0-migration.md`（§11 = rc.1 段）。

## 老线支持六步配方（对任插件跨任一线）

1. 症状→查 VD 卡（上表）；2. peer range 按 supportedHosts 枚举加宽（hosts.mjs 单源）；3. devDeps 换代到开发线（判「假绿」前先确认该包被 src import 作类型基线——as 强转豁免案）；4. 双清单 version/engines 同步（P2 卫生级，verify-package V1）；5. publishConfig.tag 核对（防 dist-tag 错指）；6. 逐线实证（干净格/npm pack + 矩阵断言）。

## 参考分片（按需加载，勿全读）

- `references/version-delta-ledger.md` — 105 变化卡（本技能核心数据）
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
