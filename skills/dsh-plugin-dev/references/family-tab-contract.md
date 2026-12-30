> 溯源｜12-家族节契约 v1.0（自带「与旧文档冲突以本文为准」优先声明） 的冻结副本（2026-10-11）。核验宿主基准：0.2.0-rc.2(MAIN deepseek-harness) + 0.1.7-rc.2(AUX .harness-017rc2-wt) + 0.1.5-rc.2(OLD <ws>/deepseek-harness@dsh-v0.1.5-rc.2)。三态断言台账见 `.agents/plans/skill-drafts/assertions-ledger-improve.md`；锚点唯一闸见 `.agents/prd/skill-anchor-map.yaml`。原文档冻结不改，本副本为 skill 唯一出口。

# 家族节契约 — family-tab-contract（dsh-family 跨版本席位）

> 版本 v1.0（2026-10-08）。生效版本：dsh-thinking-levels ≥4.2.0-beta.26、dsh-session-guard ≥4.1.11、dsh-session-steward ≥0.5.0-beta.13、dsh-input-traffic ≥0.7.2。
> 依据：2026-10-07/08 两轮五格实机取证（台账 `11-测试与发版问题台账-2026-10.md` A3/A4/A6 + 10-08 勘误块）。**与任何旧文档/记忆冲突时以本文为准**；修正归因必须先在五格至少一格实机复测再改本文。

## §1 席位拓扑（id/键恒定，禁改名）

| 项 | 值 | 备注 |
|---|---|---|
| 顶级节 id | `dsh-family` | settings.section 席位；TL/guard/steward 三方注册值严格一致 |
| 顶级节 label | 「起子插件设置」（TL 用 `family.title` locale 键） | 三方一致；宿主导航据此渲染行 |
| 子席位 key | `dsh-family.tab` | kind `list`、scope `root`；每个贡献卡一个 entry |
| 节 order | 40 | 三方一致（次序不敏感，但保持一致便于 diff） |
| 贡献卡 entry | `{ name:'dsh-family.tab', id:<插件卡id>, order, label, locale }` | 经 `ctx.slots.inject('dsh-family.tab', factory)` 注册（§5-4） |

现存贡献卡（账本实测）：思考档位（TL）、会话守护门禁（guard）、搜索索引 + 会话管家（steward）、输入流量（IT）、网页搜索（free-search）、整洁显示（tidy-display）、CDP 浏览器（browser-cdp，仅 0.1.7 格）。

## §2 各代渲染面真表（2026-10-08 五格实证定案）

| 宿主线 | settings.section 声明时机 | 节壳谁渲染 | 卡数据面 |
|---|---|---|---|
| 0.2.0 | 宿主壳原生声明 | TL client 注册正座（native surface，renderSlot 优先） | TL modern ns `dsh-thinking-levels` |
| 0.1.7 | **设置面板打开时**壳声明 | 同上，client 工厂 fire（实机日志） | 同上 |
| 0.1.0–0.1.5 | 同样「面板打开即声明」 | 同上，client 工厂 fire（0.1.0/0.1.1/0.1.5 三格实机日志同现） | TL 服务端 `installLegacySection` ns 注册（beta.22）仍是卡数据出现在宿主 describe 的钥匙 |

**勘误声明**：2026-10-07 A6 所记「settings.section 在 ≤0.1.7 从未声明 / client 注册是死代码 / 宿主原生聚合节是真渲染面」**已被 10-08 复测推翻**——当时的「工厂零触发」是测量窗口问题（声明事件挂在面板打开上，未开面板就测=永远等不到）。宿主原生 describe 面在现构型下不是节壳渲染方。

## §3 单一归属：让位选举契约

**铁律：家族节全局有且只有一个所有者；所有者必须负责内容渲染。**

「有入口无内容」比不接管更差——接管者若不能渲染全家族贡献卡，必须连导航行一起退场（A4 必答项，本文落定）。

归属判定顺序（谁先落座谁拥有，不依赖注册顺序、不依赖 priority 遮蔽）：

1. **TL**（正座，缺省所有者）：工厂 fire 时查账本，已有 `dsh-family` 条目 → 退场；否则注册（带 children 声明，冲突降级为无 children）。
2. **guard**（第一兜底）：apply 期注册 settings.section inject（§5-1）；工厂 fire 后**延迟 500ms**（`FAMILY_YIELD_MS`）查账本——已有 `dsh-family`（TL 已落座）→ stand down；仍空（TL 缺席/落账失败）→ 注册接管，组件 `GuardFamilySection` 经账本 hooks 渲染全部贡献卡。
3. **steward**（第二兜底）：apply 后 2600ms 查账本，同 id 已在 → 静默放弃；否则接管（`StewardFamilySection`）。

**禁用的旧模式**：
- ⛔ 同 id 异 priority 遮蔽位选举——≤0.1.7 壳对遮蔽位**也各列导航行**，双注册=双「起子插件设置」行（guard 4.1.10 + TL beta.25 五格全现的事故）。
- ⛔ 宽限期后注册（grace-late）——工厂只在声明事件触发，声明（面板打开）过后注册的 inject 永远等不到下一次（guard 4.1.7/4.1.8 教训）。

## §4 贡献卡契约（新卡三问，全过才准进家族）

1. **注册在顶层吗？** 注册必须发生在 client apply 期（不能关在任何 inject 回调里——A2/A3 两代事故根因）。
2. **数据桥化了吗？** 卡数据走自家 webServer 桥（describe/mutate），不依赖 client settings 句柄（settingsScope 在 ≤0.1.5 是死路）。
3. **各代节体谁渲染？** 本卡不自渲染节体；节壳由 §3 所有者统一渲染，本卡只保证 component + inject 面在账本可取。

## §5 机制铁律（宿主行为，写卡/改节必读）

1. **inject 必须 apply 期注册**，工厂在「声明事件」（=设置面板打开）统一 fire，fire 顺序 = inject 注册顺序。
2. **注册必须经 `ctx.slots.inject` 包装管道触发**——裸 `slots.register` 的 entry.inject 在 ≤0.1.5 壳不解（EMPTY_INJECTED_PROPS），guard 4.1.5「半补位」真相。
3. **宿主 `bindInjectHooks` 剥掉 inject 面的 `hooks` 键**，转成 `use<Tab>` prop（0.1.0 起各代皆然）——组件读 `props.hooks.tabs` 必炸，必须读 `useTabs` 舱；组件需自带 useState+useEffect 订阅兜底（壳不传 useTabs 的代）。
4. **cordis inject 回调收 `(ctx, config)`**——服务按名从 scope 对象读（`scope.configForms`）；按裸参数调 `.get/.bind` = 每代 TypeError、纤维暗死（input-traffic 0.7.1 教训）。
5. **子席位声明冲突**：children 表被先到者占 → 去 children 重试重注册（账本是全局的，渲染等价）；同 id 同 priority 双抛 → 放弃。

## §6 组件与 UI 契约（节壳/卡通用）

- 节壳 props 面：`renderSlot? / useTabs? / hooks? / renderContributor? / tFallback?`；渲染降级链 `renderSlot → renderContributor`，tabs 数据 `useTabs → hooks 订阅兜底 → 账本直读`。
- tab 条 `flexWrap: nowrap + overflowX: auto`，按钮 `flex: 0 0 auto`——多卡不孤行（0.1.0 整洁显示孤行事故）。
- 控件配色：`background: var(--dsw-alias-bg-surface, rgba(127,127,127,0.12))` + `color: var(--dsw-alias-label-primary, inherit)` + `colorScheme` 按体亮度一次性探针——禁写死 `#fff`（暗色壳白控件事故）。
- `t` 解析链：宿主 prop → `tFallback`（locale bind 闭包）→ key 直返。

## §7 数据面契约

- **TL 双 ns**：modern `dsh-thinking-levels`（0.1.7+）/ legacy `thinking-levels`（≤0.1.6）；client 侧 `getSnapshot().status === 'unavailable'` 探测降级。
- **服务端 ns 注册**是卡数据进宿主 describe 的唯一钥匙（≤0.1.5 线靠 TL `installLegacySection`）；谓词只做 register 形状检测（describe 四代全在，禁用 describe→skip）、schema 禁 volatile、base 层禁活引用（三层叠 bug 史见台账 A6）。
- **写入纪律**：所有设置写入走宿主 `dsh-settings-file` 统一原子通道（writeFileAtomic：tmp `wx` + rename）；`settings.yaml.*.tmp` 是事实快照备份**禁清理**（A7 零化事故遗产）。

## §8 验收断言（回归闸，farm probe 用）

1. **导航行计数是去重硬断言**：`起子插件设置` 行数必须 = 1（diag 类工具 ROWS= 输出；includes 类文本断言测不出重复，禁作去重依据）。
2. **工厂日志是归因铁证**：TL 在场时 console 须出现 `settings.section factory fired` + `dsh-family already seated — stand down`（guard），且**禁出现** `family takeover registered`。
3. 内容断言：节体含全部在场贡献卡 label + TL 卡真数据（如「默认档位」），console 无 `slot entry crashed` / `Unhandled`。
4. 验收必须在部署产物上以无头浏览器点击穿越（stale-build 三防线：prepack + verify-package V6 + probe）。

## §9 版本账与变更史

| 日期 | 版本 | 变更 |
|---|---|---|
| 2026-10-07 | TL 4.2.0-beta.25 / guard 4.1.10 / IT 0.7.2 | T18 全链：五格家族节真数据（A6 首版归因，后被勘误） |
| 2026-10-08 | TL 4.2.0-beta.26（b1be6a2）/ guard 4.1.11（b03aaba） | T20-a：让位选举替代遮蔽位选举；五格单行验收；本契约 v1.0 立 |

## §7 0.2.3-alpha.4 波及（2026-12-07 @da0d984253）

本车对**家族节本身零影响**（`dsh-family` / `dsh-family.tab` 席位与声明时机未变；`settings.section` 仍在），但同车两处槽变会打周围 UI：

| 变化 | 对本契约的含义 |
|---|---|
| 删 `conversation.session.panel.indicator` | 家族节插件若在 Session 面板开关上画过角标，注册会**静默不渲染**（`ctx.slots.inject` 等不到声明）；改用 `ctx.sessionActivities.registerSource` + `conversation.session.panel.activity.icon`（`key: id`，id 与 `conversation.session.panel.section` 注册 id 对齐） |
| `conversation.chat.node` 渲染器改由槽 props 供 `usePresentation`；`PresentationInjected` 删除 | 若家族节里内嵌自绘 chat 节点，删 `hooks:{presentation}` 与 `PresentationInjected`，从 props 取 `usePresentation`，并给 `ChatPresentationPolicy` 补必填 `programCallsOpen` |
| 新增 `conversation.chat.user-actions` | 加性：消息行操作可挂这里，与家族节无关 |

> 证据：`git diff dsh-v0.2.3-alpha.3 dsh-v0.2.3-alpha.4 -- packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`；处方见 peer-adapt `VD-022-023-24` / `-25`。

## §8 0.3.0-alpha.1 波及（2026-12-11 @741a7ae1a5）

本车对**家族节本身仍然零影响**（`dsh-family` / `dsh-family.tab` 席位与声明时机未变；`settings.section` 仍在；`data-plugin-config` 行号未漂），但 alpha.4 那两处槽变的**后续**在本车落地，家族节插件若在 Session 面板上有活动展示，必须一起改：

| 变化 | 对本契约的含义 |
|---|---|
| `ctx.sessionActivities` → **`ctx.sessionPanelActivities`**（`registerSource`→`register`） | §7 给的处方（`ctx.sessionActivities.registerSource`）**已过期**——本车改名并改方法名。家族节插件若在面板开关上画过角标，必须写 `ctx.sessionPanelActivities.register(...)`；`ctx.inject(['sessionActivities'])` 会**永远等不到且不报错** |
| 活动条目席位扩成四件：`activity.icon` + `activity.item.{content,details,status}` | 家族节里想在面板上展示「子插件工作明细」现在有正式席位（key = activity `id`）：展开体挂 `content`、hover 卡挂 `details`、状态图标挂 `status`。§7 说的「id 与 `conversation.session.panel.section` 注册 id 对齐」仍然成立 |
| `client-ui-session-panel/client` 删 13 个内部 prop/快照类型再导出（`SessionPanelProps`/`SessionPanelInjected`/`SessionIsland`/`SessionIslandPart`/`SessionPanelDockable`/`SessionPanelVisibility`/`SessionPanelProbes`/`SessionPanelSectionEntry`/`ProjectRowProps`/`ProjectRowInjected`/`EnvironmentSectionProps` 等） | 家族节的自绘 section 若 import 过这些类型 → **编译断**。改用 `SessionPanelSectionOwnerProps` / `PanelFoldProps` / `PanelDetailsProps` / `SessionPanelActivityItem*OwnerProps` |
| `environment*` → `exec-host*` 全族改名 | `EnvironmentSectionProps` 被删是同一个改名的客户端侧表现；家族节若展示「执行环境」相关行，读 `ctx.execHostOption` / `ctx.toolExecHosts`（旧 `ctx.environmentOption` / `ctx.toolEnvironments` 取到 undefined） |

> 证据：`git diff dsh-v0.2.3-alpha.4 dsh-v0.3.0-alpha.1 -- packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`（key: +5/−0）、`git grep -rn 'sessionActivities' dsh-v0.3.0-alpha.1 -- packages` = 空；处方见 peer-adapt `VD-023-030-01` / `-07` / `-08`。

## §9 0.3.0-rc.1 波及（2026-12-13 @bb6cdc3826）

本车对**家族节本身零影响**（`dsh-family` / `dsh-family.tab` 席位、声明时机、`settings.section`、`data-plugin-config` 行号全未变；`settings` 包 blob 未变）。家族节插件在本车**代码面零动作**，唯二可选项：

| 变化 | 对本契约的含义 |
|---|---|
| 槽 +1：`conversation.session.panel.activity.item.actions`（**keyed/session/inline**，已占 key `subagents`） | §8 说的「活动条目席位族四件」现在扩成**五件**：`icon` + `item.{content,details,status}` + **`item.actions`（行尾操作位）**。家族节若想给自己贡献的 activity 条目加「打开于别处 / 重跑 / 取消」这类**不属于行点击语义**的操作，挂这里；⚠ 占 key 后该活动**每一行**的 `goto` 箭头被取代（行本身已导航），其后保留 `expand` 折叠箭头——别自己再画 `goto`。owner props：`itemId` / `status`（`SessionPanelActivityItemStatus` 7 值）/ `dismissOverlay()`（docked 时无效果） |
| `@deepseek-ai/dsh-client-ui-rewind` 整包撤场（`ctx.rewind` 缝 −1、`rewind` Remote 与 `RewindRequest`/`RewindResponse` 类型删） | 家族节**从未依赖**这条缝；若某个贡献卡画过「撤回并从此处重来」入口，那是依赖实验包，本车起**编译断/注入永不触发**，删掉即可。⚠ **别顺手把会话解析里的 `origin:'rewind'` 分支删掉**——持久化契约未动，旧会话仍以该 origin 存在 |
| `@deepseek-ai/dsh-cua` +`blockAnimations`（默认 false）、`computerUse` +`animationsAvailable()`、新实验缝 `ctx.cuaAnimationPreference` | 与家族节无直接关系，但若贡献卡里有自绘动画/特效，可 `ctx.inject(['cuaAnimationPreference'])` 读 `blocked` + `onChange`，在用户打开「减少动态效果」时降级（缝由 ui-cua 提供，自建组合需挂该行） |
| vendor cordis `4.2.0-alpha.4` → **`4.2.0`**（转正，源码零 diff） | **不是框架换代**：§5-2 的 `ctx.slots.inject` 管道、§5-3 的 hooks 剥离、§7 的服务读法全部原样。别据「转正」去改任何读法 |

> 证据：`git diff dsh-v0.3.0-alpha.1 dsh-v0.3.0-rc.1 -- packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`（key: +1/−0，另清空两处 rewind occupant）、`git ls-tree -d --name-only dsh-v0.3.0-rc.1 packages/experimental/ | grep rewind` = 空、`git diff --stat … -- docs/persistence-catalog.md` = 空；处方见 peer-adapt `VD-030-030-01` / `-02` / `-03` / `-05`。

## §10 0.3.0-rc.2 波及（2026-12-17 @3c8592f541）

本车对**家族节本身仍然零影响**（`dsh-family` / `dsh-family.tab` 的席位、key/注入时机、`settings.section`、`settings.plugin.item` 全未变；`packages/settings/settings/src/index.ts` 与 `packages/skill/skill/src/index.ts` 零 diff）。家族节插件在本车**代码面零动作**；可选项集中在「插件管理器的展示面」：

| 变化 | 对本契约的含义 |
|---|---|
| 槽 +1：`plugins.item.control`（**keyed/root**，已占 key `ui-cua`，`slot-contract.ts:168`） | 语义是「**内置项卡片与详情页头共享的一个可选控件**」，按该项注册 id 派发 key。家族节若被列进 Plugins 页 Official 组（`plugins.item` 一个 entry，`label`/`order` 控卡片），想在卡片**头部**再挂一个小控件（开关/状态点/快捷入口）现在有正式席位，且**一个 entry 同时出现在卡片头与详情页头**——别再塞 `plugins.detail.actions`（那是操作区列表槽）。⚠ keyed 槽：owner 不 dispatch 你的 key 就**静默不渲染**；`plugins.item` 仍是 `list`，顺序仍由 `order` 决定 |
| `plugins.item` occupant +`cua ComputerUseSettings id 'ui-cua'`；`plugins.bundle.activation` / `plugins.bundle.config` 清掉 `cua … key '@deepseek-ai/dsh-cua-bundle'` | 内置项列表多了一行（Computer use）；**在 bundle 槽上钉 `dsh-cua-bundle` 这个 key 的旧卡永不 dispatch**（包已退役）——若你的卡用它做激活/配置入口，改挂 `plugins.item.control` 或自己的 key |
| 官方 bundle 分档表（`packages/util/official-bundles/src/plugin-manager.ts`） | `EXTENSION_BUNDLES` −`cua-bundle` +`experimental-auto-review`（从 MORE 升档）；`EXPERIMENTAL_BUNDLES` −`cua-bundle` −`cua-mcp`。家族节若按「Experimental 徽标」做推荐/分组，口径要改；**别断言这三张清单的内容**（宿主内部表） |
| 详情页 DOM 锚 `data-plugin-config`：708/758/894/900 → **711/761/897/903**；CSS 未漂（`.detailSections` 仍 `display:flex`，`PluginManagerPage.module.css:1604`） | §9 的「行号未变」在本车**不成立**：行号是消耗品，选 `section[data-plugin-config]` / `div.detailSections[data-plugin-config]`，别写行号 |

> 证据：`git diff dsh-v0.3.0-rc.1 dsh-v0.3.0-rc.2 -- packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`（key: +1/−0；`plugins.item` occupants +1；两 bundle 槽各删一条 cua occupant 与其 keyDomain 里的 key）、`git show dsh-v0.3.0-rc.2:packages/client/ui-plugin-manager/src/client/slot-contract.ts | grep -n 'plugins.item'`（`:166`/`:168`）、`git diff … -- packages/util/official-bundles/src/plugin-manager.ts`；处方见 peer-adapt `VD-030-030-09` / `-11` / `-14`。

## §11 0.3.0-rc.3 波及（2026-12-16 @181d6850ad）

本车对**家族节本身仍然零影响**（`dsh-family` / `dsh-family.tab` 席位、key、注入时机、`settings.section`、`settings.plugin.item` 全未变；`packages/settings/settings/src/index.ts` 与 `packages/skill/skill/src/index.ts` 零 diff，`data-plugin-config` 行号**未漂**仍 711/761/897/903）。家族节插件**代码面零动作**；与家族节相关的只有一类场景——**想在窗口预览上画东西**：

| 变化 | 对本契约的含义 |
|---|---|
| 槽 +1：`app-cast.overlay`（**keyed / scope root**，`declaredBy` = `shell.overlay` 的 children，已占 key `cua-pointer`，`replaceRisk: shadows-shipped-ui`） | 语义是「provider 在应用预览里渲染自己的最新快照，**位于视频之上、面板控件之下**」；owner props `{ data, width, height, frameRate }`（尺寸是**原生窗口单位**，不是 CSS px）。它是**别人的 children 槽**（app-cast 挂载期间才存在），**不是** `shell.overlay` 的平级席位——家族节自带的独立面板仍用 `shell.overlay`，两者不要混 |
| 新缝 `ctx.appCastOverlays`（seam，owner `app-cast`，消费方 `cua-animations`） | **Host 供数据、Client 渲染**成对：Host `register({ key, watch(target, changed) })`、Client 注册同 key 的槽。**只做一半 = 静默失效**（只注册槽永久空白 / 只注册 source 无人消费），两种都不报错；每 key 单 owner，注册已占 key 是**替换**不是叠加 |
| 阻塞提问/审批的宿主级期限（`QuestionCardSnapshot.autoReject{remainingMs,hold}`、`ApprovalCardInput.rejectCountdown{remainingMs,onClear}`） | 家族节的设置卡片不涉及；但**家族节里若嵌了审批/提问预览或代理转发**（IM 桥接、审批中转），要区分宿主强制的 `autoReject` 与本地可编辑的 `countdown`，且**不要自行判到期并拒绝** |
| `ui-cua.enabled` / `offerSkill` **默认值翻转** | 与家族节无关；但家族节若在插件详情页展示「Computer use 是否开启」这类状态，升级后默认是**开**——值与影响见 peer-adapt `VD-030-030-17` |

> 证据：`git diff dsh-v0.3.0-rc.2 dsh-v0.3.0-rc.3 -- packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`（key: +1/−0，`app-cast.overlay` 位于 `CLIENT_SLOT_API` 首位）、`git show dsh-v0.3.0-rc.3:packages/computer-use/app-cast/src/client/mount.ts | grep -n 'app-cast.overlay'`（`:32` 声明 + children 接线）、`git diff … -- docs/capability-seams.md | grep appCastOverlays`；处方见 peer-adapt `VD-030-030-15` / `-16` / `-17`。

## §12 0.3.0-rc.4 / rc.5 与 0.4.0-alpha.1 波及（2026-12-24 @22a53e17f6 / @42235f1263 / @e018ed8b99）

**rc.4 与 rc.5 对家族节零影响**：两车对 `dsh-family` / `dsh-family.tab` 的席位、key、注入时机、`settings.section`、`settings.plugin.item` 全未动；槽目录均零 diff（仍 152），`data-plugin-config` 行号均未漂（711/761/897/903）。rc.4 = `bash` 的 `description` 执行期放宽；rc.5 = 同一放宽镜像到 `pwsh`、终端卡模型一次性命令识别扩到 `pwsh`、`isStatuslessShellCall` 新增超时转后台尾标。

**0.4.0-alpha.1（0.4.0 线开线车）对家族节的影响**：

| 变化 | 对本契约的含义 |
|---|---|
| 槽 **152 → 160**（+9/−1）：+`conversation.hero.headline`（hoc/root）、+`conversation.hero.workspace.mark`（list/session）、+`conversation.input.model.teamIcon`（single/session）、+`plugins.bundle.settings`（list/root）、+`plugins.item.preview`（keyed/root）、+`plugins.section.detail`（keyed/root）、+`sidebar.right.tab.document.office.pdf.action`（keyed/session）、+`sidebar.workspaces.header.action`（list/root）、+`workspace.dialogs.directoryFlow`（single/root）；**删除 `connectors.actions`**（list/root） | 家族节自身席位（`dsh-family` / `dsh-family.tab`）未动；新增的 `plugins.section.detail`（keyed/root）与 `plugins.bundle.settings`（list/root）是插件详情/内置 bundle 设置的新扩展点，家族节若想在详情页多一节可评估（加性）；挂在 `connectors.actions` 的按钮静默失效 |
| 详情页 DOM 锚 `data-plugin-config`：**711 / 761 / 897 / 903 → 578 / 629 / 861 / 866**；`PluginManagerPage.tsx` 1816 行规模改动、`.module.css` 599 行改动；CSS Module 类名换代（`unified.section` ×2、`css.detailSections`、`css.detailSection`）；`.detailSections` 仍在且仍 flex（CSS `:1604` → `:1739`） | 继续只用属性锚 `[data-plugin-config]` + CSS `order`，**不写类名与行号**（`VD-030-040-14`） |
| Cordis `4.2.2-alpha.3`：关联服务键 `.`→`:`（`remote:<ns>`/`connection:authentication`/`uiSession:<name>`）、`ctx.on/once` 第三参须 `EventOptions` 对象、删 `agentCarrier`/`parentAgentOptionsForDelegation` | 家族节若在 `inject`/`ctx.get` 里点号取关联服务、或 `ctx.on(ev, fn, true)` 做前置注册、或用 `agentCarrier`——照 `VD-030-040-05`/`-06` 改（`.` 的静默兼容是临时的） |
| `tool-exec-host`→`exec-host-policy`、`ctx.toolExecHosts`→`ctx.execHostPolicy`、`HOST_NOT_ALLOWED`、允许主机列表默认仅本机；`workflow`/`ralph` 整族移除；`agent-tool-presentation` 退役；`agent/request-error`→`agent/request-finish`；Workspace/Schedule 存储域 v3；`auxiliary-model` | 与本契约（家族节 tab 席位）无直接关系，但同一宿主上运行的家族节插件若碰到这些面，照 peer-adapt `VD-030-040-07` ～ `-13` 改 |
| 包（全量）452 → 450（+6/−8）；primitives +4（纯加性）；工具目录工具包行 39→37 | 家族节若 import 被删的内部包路径或 `workflowEngine` 会断；新 primitives 可用 |

> 处方与检测点：peer-adapt `VD-030-030-22` ～ `-27`（rc.4/rc.5）、`VD-030-040-01` ～ `-14`（alpha.1）；锚点台账见 host-internals `references/anchors.md` 的 **0.3.0-rc.5 / 0.4.0-alpha.1 漂移段**；作者面向叙事见 `dsh-docs-deliverables/plugin-framework/v0.4.0-migration.md`。

## §13 0.4.0-alpha.2 / alpha.3 / rc.1 波及（2026-12-27 @22f5e5ba5f / @aea4633933 / @a27af8b272）

**三车对家族节契约（`dsh-family` / `dsh-family.tab` 席位、key、注入时机、`settings.section`、`settings.plugin.item`、`sidebar.workspaces` 的 `collapsed` ownerProp）零断裂**：

| 车 | 槽位 / DOM / 家族节相关 | 对本契约的含义 |
|---|---|---|
| **0.4.0-alpha.2**（功能面大车，2447 files） | 槽 **160 → 161（+1 / −0）**：+`conversation.input.reference.icon`（**keyed / session**，草稿引用 chip 的装饰性图标，key = source 名；ownerProps `reference`/`size`/`className`；由 `conversation.composer.bar` 的入口挂载时声明；open key 域无占用、replaceRisk none）。非计数：`shell.overlay` 的 occupant 增 `client-ui-plugin-recommendations FailureToast id 'plugin-recommendations.failure'`；**`sidebar.workspaces` ownerProps 增 `collapsed: boolean`**（侧栏关闭时也为 true，含保留宽布局的抽屉）。`PluginManagerPage.tsx/.module.css` 零 diff、DOM 锚仍 `578/629/861/866`、primitives 导出 224 不变 | 家族节若要给引用 chip 提供图标 → 注册 `conversation.input.reference.icon` 并先抬最低宿主到 `0.4.0-alpha.2`；消费 `sidebar.workspaces` ownerProps 的组件可用 `collapsed` 判断侧栏是否收起（旧宿主拿不到该 prop）；`plugins.*` / `settings.plugin.item` 席位零变化。**Cordis 4.2.2-alpha.4：Timer 键 `timer` → `std:timer`**、`ctx.timer` 消失 → 家族节若用 `ctx.timer`/`inject:['timer']` 照 `VD-030-040-15` 改；`ctx.agentLoop.create`→`ctx.agents.create`（`-19`）；Forge 六子服务（`-16`）；`ctx.sessionSearch`（`-17`）；PTC 收敛（`-18`）；Workspace Files/`session-stop`（`-20`）；Chat transcript 消息列内 `--dsh-chat-content-width`/`--dsh-composer-card-max-width` 被重置（`-26`，alpha.3 落地）；自绘 tab 若只用家族节样式不受影响 |
| **0.4.0-alpha.3**（类型面收口，805 files） | **槽目录零 diff（仍 161）**、DOM 锚未漂（`578/629/861/866`）、primitives 导出 224 不变（新增 `input-modality.ts` 未进 index）；`ctx.config` 从 `docs/capability-seams.md` 缝表移除（148→147）**只是声明从 `client/config/src/types.ts` 挪到 `src/client/index.ts`，`ctx.config` 仍由 `client-modules` 提供** | 家族节读 `ctx.config` 照常；LLM 类型 map 声明改 `@deepseek-ai/dsh-llm/types`（`VD-030-040-25`，仅 TS）；消息列渲染器宽度变量换 `100%` + `--dsh-chat-bubble-max-width`（`-26`）；无家族节 API 变更 |
| **0.4.0-rc.1**（零动作车，477 files = 473 清单版本串 + 4 欢迎语文件） | **全部受监视面零事实 diff**：槽 161、DOM 锚、primitives、settings、locale、缝 147、持久化 66（SHA 全不变）、工具目录 37、指南 335、包 457→457；vendor 18 包转正 cordis `4.3.0` 等仅版本串、src 零改动 | 家族节零动作；枚举式 `engines.dsh` 补 `0.4.0-rc.1` 一行（`VD-030-040-28`/`-29`） |

> 处方与检测点：peer-adapt `VD-030-040-15` ～ `-29`；锚点台账见 host-internals `references/anchors.md` 的 **0.4.0-alpha.2 / 0.4.0-alpha.3 / 0.4.0-rc.1 漂移段**；作者面向叙事见 `dsh-docs-deliverables/plugin-framework/v0.4.0-migration.md` §十六～§十八、`compatibility-guide.md` §三十七～§三十九。闸门 blob `2e4ca5736a77` 已连续 **21** tag；`SESSION_FORMAT_VERSION` 4；`engines.node` 值不变；上界保持 `<0.5.0-0`；npm（2026-12-27 实测）`latest`=0.3.0-rc.5、`alpha`=0.4.0-alpha.3、`next`=0.4.0-rc.1。

## §14 0.4.0-rc.2 / 0.4.1-alpha.1 波及（2026-12-30 @29eacede0b / @c66d095128）

**两车对家族节契约（`dsh-family` / `dsh-family.tab` 席位、key、注入时机、`settings.section`、`settings.plugin.item`、`sidebar.workspaces`）的波及面：**

| 车 | 槽位 / DOM / 家族节相关 | 对本契约的含义 |
|---|---|---|
| **0.4.0-rc.2**（维护车，587 files / +2868 / −742） | 槽 **161（零 diff）**；`PluginManagerPage` DOM 锚仍 `578/629/861/866`；primitives 224 不变；settings 零 diff。唯一行为变化：POSIX 上 `write`/`apply_patch`/`ctx.fs.writeText` 新建文本文件默认 **`0644`**（原 0600；敏感文件 `umask 077` 或 `mkdir -m 700` 私有目录） | 家族节无动作；若家族节/插件用 `ctx.fs.writeText` 写私有文件，注意新文件权限变宽（`VD-030-040-30`） |
| **0.4.1-alpha.1**（0.4.1 线开线，3996 files / +64766 / −27442） | 槽 **161 → 163（+2 / −0）**：+`permission.confirmation.content`（权限确认内容位，keyed）、+`tool.call.annotation`（工具调用注解位，keyed）；**旧槽零删改**；DOM 锚仍 `578/629/861/866`（`PluginManagerPage` 零 diff）；primitives 导出 **224 → 229**（+`DisclosureAccessoryProvider`、`DisclosureAccessoryProviderProps`、`PermissionIconAutoReviewOffMedium`、`PermissionIconAutoReviewOffRegular`、`RiskConfirmationRemember`）；缝 147→149（`cuaTools`、`deepseekAccountNotifications`）；包 457→460；指南 +17 | 家族节席位/key 无删除，**现有 `dsh-family` / `dsh-family.tab` 注入代码不用改**；想给权限确认弹层/工具调用注解加内容可迁到两个新槽；新 primitives 纯加性可 import。`settings.plugin.item` 与 `settings.section` 行为不变（`settings/src/index.ts` blob 变仅内部，受监视事实未变）。 |

> 处方与检测点：peer-adapt `VD-030-040-30`（rc.2）、`VD-030-041-01`（a1 数据面）；锚点台账见 host-internals `references/anchors.md` 的 **0.4.0-rc.2 / 0.4.1-alpha.1 漂移段**；数据层 `source-analysis/v0.4.0-rc.2/README.md`、`v0.4.1-alpha.1/README.md`。
