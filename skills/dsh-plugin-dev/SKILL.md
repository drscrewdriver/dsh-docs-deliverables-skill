---
name: dsh-plugin-dev
contentVersion: "0.2.9"
contentUpdated: "2026-12-13"
contentNote: "2026-12-13：family-tab 新增 §9——0.3.0-rc.1 对家族节零影响，但活动条目席位族由四件扩成五件（+`activity.item.actions` 行尾操作位，占 key 取代 `goto` 箭头），另记 rewind 整包撤场（`ctx.rewind` 缝删、**会话 `origin:'rewind'` 解析分支要保留**）与 cordis 4.2.0 转正不是换代；§7 补两条禁则（在官方实验包上建依赖、把数据面变体跟着代码一起删），闸门连续性改 13 tag。｜2026-12-12：三代 waist 分片新增 §11——0.3.0-alpha.1 对设置注册 API 零动作（installSection/settingsNamespace 仍 0 命中、SettingsForms :223、configure :266 未漂），但设置卡内容被 exec-host / sessionPanelActivities / sessionData state / agent-loop agents 配置删四处改名打到；附复核命令。｜2026-12-11：§2 补 0.3.0-alpha.1 锚（DOM 未漂；动的是 sessionPanelActivities / exec-host / sessionData state）；§7 补三条禁则（peer 上界 <0.3.0-0 失效、agent-loop 的 agents 配置删、sessionActivities 改名），§10 分片新增 0.3.0-alpha.1 段。｜2026-12-08：§5/§7 新增「泛语言适配」——语言是渲染时事实而非模块加载快照（宿主 LocaleRuntime.bootstrap 才条件写 <html lang>），新分片 §0 与 i18n 指南 §10；起源 wpm-levels 设置卡「字典齐全但界面全英」三轮返工。｜2026-12-07：§2 补 0.2.3-alpha.4 DOM 锚（data-plugin-config 708/758/894/900）；§7 补 alpha.4 三条禁则（dsh-session 不再是插件、exec.parent 形状、chat node usePresentation）。｜2026-12-05：dsh-host-farm 技能实体落地（.agents/skills），description/路由行交叉引用改为实指。｜2026-12-02：§7 新增两条入口门控禁则（活动状态写成模块级 boolean、用「活动→反注册」做封印），并新增分片 `references/session-subagent-tool-gating.md`（session/子代理感知的工具入口门控，取证 @0.2.3-alpha.2）；2026-11-30：§7 三条作者面向禁则，源于 0.2.3-alpha.3 客户端换代（→ peer-adapt VD-022-023-16~18）"
description: DSH（DeepSeek Harness）插件开发规范——文件结构/双半架构/host-client 声明分离/展示体系（client 卡片·槽位席位 slots·tab·DOM 主题令牌 --dsw-alias·渲染降级链）/家族节契约(family-tab)/10 语本地化（含 pt-BR）/判定语义四值档位与交付陷阱/**会话与子代理感知的工具入口门控（when 按需解锁、restrict 兜底、同实例跨会话不传染）**。凡在 mine-dsh-plugins 或等价仓新写或改造 DSH 插件（dsh.plugin.json、cordis.patch.yml、dsh.client.inject、ctx.slots、locales.ts、settings 表单面、卡片/面板展示、大工具面按会话/编队粒度注入）时用。跨版本装不上/换代适配（含 0.3.0-alpha.1 的 exec-host 改名、sessionPanelActivities、agent-loop agents 配置删除、peer 上界失效）→ 用 dsh-plugin-peer-adapt；宿主保留场沙箱运行/装机冒烟/取证 → dsh-host-farm。
---

# DSH 插件开发（dsh-plugin-dev）

> 读者路径：**新插件从本页速查表起步 → 深查对应 references 分片**。宿主事实分四批取证：设置面/locale/槽位面 **2026-11-27 对 0.2.3-alpha.2（`4b399c39a6d1`）复核**、**2026-12-07 对 0.2.3-alpha.4（`da0d984253`）补锚**、**2026-12-11 对 0.3.0-alpha.1（`741a7ae1a5`）补锚**、**2026-12-13 对 0.3.0-rc.1（`bb6cdc3826`）复核（零动作车）**；0.1.x/0.2.0 的历史断言保留其原取证日（2026-10-11，0.2.0-rc.2 / 0.1.7-rc.2）。跨版本断裂面一律查 `dsh-plugin-peer-adapt` 症状路由表，本页不重复。

## 1. 双半架构（3 行摘要）

- 插件 = host 半（Node，`apply(ctx, config)`，声明 Config schema/服务/inject）+ client 半（浏览器，`window.__ModuleLoader__.load({id, factory})`，**id 必须等于 npm 包名**，否则整体静默失活）。
- 两半通过 `dsh.client.inject` 清单与 slots/命名空间桥接；**注册必须发生在 client apply 期顶层**，关在任何 inject 回调里 = 两代事故根因。
- 骨架与两种文件态（JS 为主/TS 为主）→ `references/file-structure.md`、`references/dual-half-host-client.md`（后者注册骨架已换代，按 §2 分派改写后用）。

## 2. 设置面速查（结论表版；细节与迁移处方在 peer-adapt）

| 宿主线 | 插件怎么有设置 |
|---|---|
| 0.1.0/0.1.1 | 壳里根本没有设置页 → UI 自带（浮窗/命令） |
| 0.1.2–0.1.6 | `installSection(owner, ns, schema, base, hooks)`（base 先 resolveConfig）；0.1.6 线内 alpha.1↔2 有断代 |
| 0.1.7+/0.2.0 | **无命令式注册**：Config 字段标 `.volatile()` 自动成表单；自带页才 `settings.configure({auto:false})`；ns=active profile entry local id，不再自定 |
| 0.2.1–0.2.3 | **同 0.1.7 形态，零断代**：settings 核心/`SettingsForms`/`configForms` 消费点逐 tag 只增不改；0.2.3 的 47 处包重组只动**插件管理面源码位置**（`ui-settings-plugins`/`ui-settings-plugin-inventory` 删除，`ui-plugin-manager` 与 `settings.*` 槽保留）——设置卡片写法不变 |

- ≤0.1.6 无 `.volatile()`——跨代代码必须 `typeof field.volatile === 'function'` 探测。
- VD 卡：installSection→VD-016-017-01、volatile→VD-015-016-04、键名重映射→VD-016-017-05。
- 0.2.3 实测锚（2026-11-27）：`div.detailSections[data-plugin-config]` 仍在 `packages/client/ui-plugin-manager/src/client/PluginManagerPage.tsx:729`，CSS `display:flex; flex-direction:column`（`PluginManagerPage.module.css:1528`）；`plugins.{bundle.activation,item,bundle.config,row.config,detail.*}` 七槽在 `slot-contract.ts:143-185` 未改——**§3 的 order/`data-plugin-config` 手法在 0.2.3 仍成立，仅行号漂移**。
- **0.2.3-alpha.4 实测锚（2026-12-07）**：`data-plugin-config` 行号再漂 → `PluginManagerPage.tsx` 的 **708 / 758 / 894 / 900**（旧 696/745/863/869）；`conversation.session.panel.indicator` 槽已删、`conversation.chat.node` 改由槽 props 供 `usePresentation`——**§3 的 order 手法仍成立，但别再把角标挂在面板开关上**（改用 `ctx.sessionPanelActivities.register` + `conversation.session.panel.activity.icon`）。
- **0.3.0-alpha.1 实测锚（2026-12-11）**：`data-plugin-config` 行号**未漂**（仍 708 / 758 / 894 / 900），settings 面 blob 变但受监视事实未变——**§3 的设置面结论原样成立**。本车动的是别的命名空间：`ctx.sessionActivities` → **`ctx.sessionPanelActivities`**（`register` 取代 `registerSource`，类型改 `SessionPanelActivity*`）、活动条目席位扩成四件（`activity.icon` + `activity.item.{content,details,status}`）、`environment*` 全族改 `exec-host*`、Session state 归 `ctx.sessionData`。→ peer-adapt `VD-023-030-01` ～ `-08`。

## 3. 设置面接线 5 铁律（`references/settings-surface-wiring.md`；新插件开工必读）

> 症状索引：CSS 选择器全失效 / `style[data-plugin-css]` 查不到 → §4.6（0.2.3 换代）；开关全禁 + 「只读挂载」文案 → §1.3；点了不生效 / 刷新丢失 → §1.5 + §2.1；分段钮/控件样式烂 → §4；star/跳过类按钮永久消失 → §5.3。
> **bundle 设置未挂载**（设置卡片整段不出现 / `data-slot-error` 空槽、console 有 `ReferenceError`）→ §7「bundle 漏模块」；**顺序调不动**（设置页拖不动、按键无效、卡片位置不对）→ §3 铁律 8。
> **会话「…」菜单项位置调不动 / 两条同样的行 / 菜单位置在「归档」之上压不下去** → §3.5 + `references/dual-half-host-client.md` §十。

### 3.5 会话菜单扩展面：order 跨不过段边界（0.2.2-alpha.3 起换代）

宿主会话菜单是**三段式**渲染，插件行归哪段决定绝对位置：

```
items 段（afterContent 非真）  → pin 100 / rename 200 / fork 300 / copy-ID 450 / open-in-app 500
children 段（contextMenu.content slot）→ legacy 席位 sidebar.workspaces.session.menu.item 的全部贡献
footer 段（afterContent 为真）  → archive 600
```

判定公式：`位置 = afterContent ? footer : items`；`children` 恒在两者之间。

- **≤0.2.2-alpha.2**：只有 legacy 席位（0.1.7 起），`order` 只在 children 段内排位。
- **≥0.2.2-alpha.3**（`ui-context-menu` 新包）：`ctx.contextMenus.register({ target:'session', order, resolve })`，action 带 `afterContent: true` 才进 footer。
- **破坏性动作正确落位**＝`order ≥ 700` + `afterContent: true` + `separatorBefore: true`，与归档同段成组。
- **要排在归档之后，调 order 无效**——必须换注册面。这就是「order 给到 999 还是压在归档上面」的唯一解释。
- **两代并存时禁止双注册**：`typeof ctx.get('contextMenus')?.register === 'function'` 为真就**只注册新面**。靠 `data-*` 属性或 DOM 对比去重都有竞态窗口（席位行可见性常是异步 `useEffect` 里定的，注入臂会在它渲染前先落一条）。
- **能力探测，不判版本**：同一 minor 版本在不同部署形态下暴露不同 API，版本测试两个方向都会说谎。

1. **`writable: false` 只能来自真实读取**——宿主 `get writable() { return true }` 恒可写；硬编码只读兜底会造出「宿主可写但 UI 全禁」的假只读，文案还会误导排查方向。
2. **namespace 就是 profile entry id**；`status:'unavailable'` = id 错配 / entry 非 ACTIVE / schema 无 volatile 字段（`volatileForm` 为 undefined 时该 entry 直接不进 describe，不报错）。
3. **写入不传 `expectedRevision`**（除乐观锁场景）——宿主 `expected === undefined` 时跳过 revision 比对；写路径 `update` → `replace` → `mutate` 三选一。
4. **一份快照驱动所有控件**；一次性 fetch 读设置 = 永不刷新的快照。乐观回显失败必须回滚（开关弹回 = 用户可见的失败信号）。
5. **每个 className 必须在样式串里有定义**——`tsc`/`vitest`/`build` 全抓不到。用 `scripts/check-surface-classes.mjs --prefix <你的前缀>` 闸（零依赖，接进 `prepack`）。
6. **类名齐全 ≠ 样式到位**（「样式全素」独立一因）：跨 React 根/跨槽位复用的 CSS 必须 `apply()` 期进 `document.head`，**不能**写在组件子树里（设置页是另一个 React 根）、也**不能**等组件挂载（头部/dock 先画出来就是无样式默认按钮，深色头部上是反色块）；每套 CSS 用**独立 style id**（同 id 时后续 CSS 被幂等闸静默吞掉）。详见 §4.4「样式全素三因」。
7. **条件类名禁塞进插值**：`` `x${on ? ' hidden' : ''}` `` 里的 `hidden` 闸扫不到，且是全素事故高发写法 → 写成两个完整分支 `on ? 'x hidden' : 'x'`。

**调整顺序三件基本操作**（顺序类需求先走这三条，别另起炉灶）：
1. **挪 section 位置用 CSS `order`，不碰宿主 DOM**：插件详情页的 `detailSections` 是 `display:flex; flex-direction:column`（app.asar `dsh-client-ui-plugin-manager/lib/client.js` 的 `PluginManagerPage.module.css`），宿主把 `README → config → components → version → source` 写死在 JSX 里 → `rule('section[data-plugin-config]', ['order:99'])` 即可把设置卡片压到页底，实测其余兄弟 `order:0`、卡片 `99` 落到最后。`section` 前缀是必需的：行详情页的容器是 `div.detailSections[data-plugin-config]`，不加前缀会被一并命中。**只对 flex 容器有效**，动手前先 `getComputedStyle(cont).display` 确认是 `flex`。
2. **HTML5 拖动的会话状态必须模块级共享**：`dragSource` 若写在 `makeXxxRow()` 函数体内就是 **per-row 闭包**——源行 `dragstart` 改的是自己的、目标行 `dragover` 读的是自己的（恒为初值 `''`）→ `if (dragSource === '') return` → 不 `preventDefault()` → 浏览器不放行 drop → **拖不动**，且不报任何错（实案 dsh-sidebar-fold 设置页拖动，代码齐全但死于闭包）。另外 `dragstart` 要 `e.dataTransfer.setData('text/plain', label)`，缺它部分浏览器不触发 drop。
3. **排序后的焦点恢复要放进 `paint()`，不是按键处理器**：设置卡片 `paint()` 用 `cardRoot.replaceChildren()` **全量重建**，按键移动行后焦点掉到 body → 只能按一次。但**只在 keydown 里 rAF 聚焦会被二次重建打掉**——`commit()` 在保存确认后还会异步再 `paint()` 一次（实案 dsh-sidebar-fold 0.1.21-rc.1：同步 rAF 聚焦成功，紧接着被 `commit()` 的 paint 打回 BODY）。正确做法：模块级 `pendingFocusLabel`，**在 `paint()` 内** rAF 按标记（如 `data-dshsf-row`）重新 `.focus()`，由 `commit()` 的最终 paint 后清空；焦点跟随**被移动的那一行**（不是它原来的邻居），连续两次 Arrow 才会继续移同一行而不是来回弹；首末行越界直接 return 不回绕。拖动与按键**必须复用同一个 `reorderLabels(labels, from, to)` + `commit()`**，两套顺序语义会互相覆盖。

- 跳转设置页：`settings.launcher` 是 single 且被官方占用、section owner props 只有 `close`；`sidebar.settings` 注册时带 `store`（运行时探测）→ 走「A 尝试 `openSection('plugins')` → B 降级派发快捷键」。
- 「用户点过就别再打扰」的 localStorage 键必须带版本段（`.v2.dismissed`）；**语义一改就升版键名并删除旧键**（不迁值，旧值常是旧 bug 的误判）。

## 4. 家族节契约 5 铁律（`references/family-tab-contract.md` v1.0，冲突以该文为准）

> 适用边界｜契约是 **dsh-family 私有实例**（自家插件群专属 id/选举序列）。其它插件群要共用一个聚合设置节 → 用参数化通用版 `references/generic-aggregation-section-playbook.md`（先填实例化参数表，机制铁律/选举协议/验收断言直接套用）。

1. 席位拓扑 id/键恒定禁改名：顶级节 `dsh-family`、子席位 `dsh-family.tab`、order 40、label「起子插件设置」。
2. 家族节全局**唯一所有者**且所有者必须渲染内容；让位选举=查账本（TL 正座→guard 500ms 兜底→steward 2600ms），⛔ 同 id 遮蔽位选举、⛔ 宽限期后注册。
3. inject 必须 apply 期注册；工厂在「声明事件」（面板打开）统一 fire；**注册必须走 `ctx.slots.inject` 包装管道**（裸 slots.register 的 entry 在 ≤0.1.5 壳不解）。
4. 宿主剥 inject 面 `hooks` 键转 `useTab` prop——组件读 `props.hooks.tabs` 必炸，需自带订阅兜底。
5. 验收硬断言：导航行数=1（ROWS= 计数，includes 文本断言禁作去重依据）+ 工厂日志归因 + 必须在部署产物上无头点击穿越。

## 5. 文件结构与 10 语清单（取代旧四语规范）

- 标准树 → `references/file-structure.md`；语言数=**10**（zh en ja ko fr de it ru es **pt**）：运行时 `src/client/locales.ts`（named-export 式：zh 键集为真理源，其余 9 语 `Record<keyof typeof zh, string>` 编译期对齐，新语言一律排在最后一个 export；map 式需循环注册+人工对键）+ 元数据 `locale/<lang>.json`（**en.json 必需锚**；宿主 `package-meta.ts:124-137` 扫描 `locale/*.json`、拒重复 locale、且**每个 `<lang>.json` 必须与 en.json 同目录**否则抛 `must share the English locale directory`；`:179` 读 en.json 取 title/description/icon）+ 文档镜像 `README/INSTALL/CHANGELOG.<lang>.md` + package.json `exports./locale/*.json`。
  宿主事实（2026-11-27 @0.2.3-alpha.2 复核）：`LOCALE_IDS=['zh','en']`（`client/locale/src/locale-settings.ts:15`，未变）、宿主实发语集 = `SHIPPED_LOCALE_IDS = ['en','zh','ja','es','fr','de','ru','pt']`（`scripts/shipped-locales.ts:2`，8 语，**无 it/ko**）→ pt 向官方资源集对齐、it/ko 属「生态外·保留待治理」；pt 运行时字典当前无宿主 UI 消费路径（属无害前向兼容，勿表述为「已可切换」）。pt 拼写口径 = 巴西葡语（pt-BR）。
- 全量规范与接线配方 → `references/locale-rollout-9-lang.md`（真源；文件名 `9-lang` 为历史命名，内容已扩为 10 语）。死文案（key 定义无人引用）= 漏渲染信号，当静态检查项。
- **泛语言适配：语言是「渲染时事实」，不是模块加载时快照**（与「字典齐不齐」是两个独立故障）。宿主在 `LocaleRuntime.bootstrap` 里才写 `<html lang>`，而且是**条件写入**（值没变就不写），此刻客户端插件模块早已求值完 → 模块顶层读 `document.documentElement.lang` 拿到空串，10 语表明明存在却永远到不了，用户看到的就是「翻译完全不生效 / 界面全英」。处方：每次渲染重新判定，候选顺序 `document.documentElement.lang` → `navigator.languages` → `navigator.language` → `en`，**空 tag 跳过而不是终止**（缺失的只是这一层证据，不等于「语言是空字符串」）。详见 `references/locale-rollout-9-lang.md` §0。

## 6. 判定语义四值档位（诊断/体检/处置类插件的第一原则）

`ok`（正常）/ `warn`（**有据**可疑）/ `fail`（硬损坏）/ `skipped`（**无据、中性、不入聚合**）。
把「无法判定」当「异常」= 全量假阳性（实案：用户看到 30 条假异常）。判定与处置共享一个谓词 `isActionable()`（仅 warn/fail 可处置）；处置返回 `(verdict, explanation, residual)` 三元组。→ 20 条陷阱全表在 `references/judgment-and-delivery-traps.md` 首页速查。

## 7. 不要做（事故直译，含出处）

- ⛔ 只看 git log 宣布修好 → 核对装机产物哈希==仓库产物哈希（#13）；⛔ 浮动 ref 装东西 → 钉 SHA（#14）。
- ⛔ remove+add 裸重装（add 失败=插件消失）→ 先备份依赖行（#15）；⛔ `pnpm add` 当装好 → 不补 `dsh.profile.bundles`，须 `dsh plugin add` 对账（#16）。
- ⛔ 单测全绿宣布交付 → 四层 typecheck→test→build→**dist 冒烟**（#19）；⛔ 门禁语义只写文档 → 写进代码注释（#20）。
- ⛔ **从 `dsh-client-ui-{primitives,slots,dockkit}` 包根 import 组件值**（≥0.2.3-alpha.3 换代）：这三包已转 `immediately` 动态插件包，包根 `src/index.ts` 降为 stub `src/index.js`（仅 `apply(){}`），真实导出在 **`<package>/client`** 子路径；从包根 import 值运行期拿到 `undefined`/组件不渲染，而 **tsc 常仍过**（root types 与 /client types 同一声明，`declare module '<pkg>'` 仍可用）→ 值/类型/增强统一写 `<package>/client`（`dsh-client-store` 不变）。详见 peer-adapt VD-022-023-16。
- ⛔ **自带 React 18 副本 / 用 React 19 删的 API**（≥0.2.3-alpha.3 换代）：宿主共享模块表已升 **React 19**（不再支持 18），自带打包的 React 18 副本创建的元素不渲染；`ReactDOM.render`/`findDOMNode`/`unmountComponentAtNode`/字符串 ref/函数组件 `defaultProps`・`propTypes` 均报错；ref 现为普通 prop（读 `element.props.ref`）→ 不自带 react/react-dom 副本、走共享模块表，按 React 19 指南迁移。详见 peer-adapt VD-022-023-17。
- ⛔ **shadow 内置 General Settings 行仍写 `settings.general.item`**（≥0.2.3-alpha.3 换代）：内置行已迁 `settings.general.group.*.item`，旧槽 + 行 ID 不再生效（反而多出一行）→ 改目标 group item 槽 + `PropsRuntime` 泛型（映射表见 peer-adapt VD-022-023-18）。
- ⛔ **拼接式 bundle 的 `MODULES` 漏文件**：`stripRelativeImports` 会删掉 `./x.ts` 的 import，而该模块的函数体根本没拼进来 → 单测全绿、bundle 照样 parse，`ReferenceError` 只在**运行时**才炸，且宿主把崩掉的 slot 塞进 `data-slot-error`——页面只表现为「设置卡片整段不出现」，不报任何构建错误（实案 dsh-sidebar-fold **0.1.16-0.1.18**，`settings-card.ts` import `star-row-copy.ts` 却不在 `MODULES`，设置面空了三个版本）→ **build 加相对 import 覆盖闸**：凡被 `./x.ts` import 的模块必须在 `MODULES` 里，缺了直接 build 失败；闸必须**破坏自证**（移除该模块 → 必须报红，还原 → 必须复绿）。
- ⛔ 面板挂载即干重活/落盘缓存不露生成时间（#7-9）；⛔ `settings.plugin.item` 以为有外壳——只分发不给壳（#10）。
- ⛔ stale-build：配 `prepublishOnly` 不等于 `npm pack` 会构建（只触发 `prepack`）——三层防线见 peer-adapt VD-012-015-05。
- ⛔ runtime 引入的 native binary（dll/.node/.so）与宿主已加载同名文件同进程共存——Windows LoadLibrary 按文件名去重、worker_threads 不隔离，ABI 不匹配崩溃或静默损坏（实案 prime-memory #11 sharp/libvips）→ 子进程隔离，判据与清单比对配方见 `references/native-module-isolation.md`（发版闸 G7）。
- ⛔ 「重活出问题就去调库参数」——先分因：**库机制（峰值多大）/ Electron 运行时（这一下会不会致命）/ 宿主装配（能否自动装/启用）**三层混谈必开错药。macOS 分配器 trap 不可在 Windows 复现、asar 内原生模块打不开、desktop profile 被独占、`pluginDependencies` 装≠跑 → `references/electron-host-constraints.md`。
- ⛔ 「很多条/很长一段」的处理无上界、无失败半径、无终局态，且与后台填充/重依赖并存 → 六面不变量与面间冲突裁决见 `references/execution-scale-control.md`。
- ⛔ **import 宿主内部包路径当公开契约**（0.2.3 线 47 处重组实证）：`packages/credentials/*`→`account/*`、`packages/experimental/*` 五 UI/推荐包转正到 `client/`·`interaction/`·`extensions/`、新增 `connector/` 域、`session/tool-working-directory` 与 `client/ui-settings-plugins`/`ui-settings-plugin-inventory` **删除**——只走 `ctx.*` 缝与公开 slot；确需内部包时按 peer-adapt VD-022-023-02 迁址并钉宿主上界。
- ⛔ **把宿主 Node 地板当插件声明面**：0.2.3 起宿主 `engines.node = ^24.22.3 || >=26.13.1`（undici 安全修复驱动）——受影响的只有自托管/CI/源码检出/`DSH_RUNTIME_MODE=node` 载体；插件 `package.json` 不用改，但 CI 镜像与本地 Node 钉版必须跟（否则装不上宿主，也就装不上你的插件）。
- ⛔ **用生成的 CSS Modules 类名或 `data-plugin-css` 做选择器**（≥0.2.3-alpha.1 换代）：类名从 `_<local>_<hash>` 变为 **`<hash>_<local>`**，样式属性从 `style[data-plugin-css]` 变为 **`style[data-plugin][data-path]`**（实测 `data-plugin-css` rc.5=4 → alpha.2=0，`data-path` alpha.2=53）→ 改锚 `data-*`/可访问角色；新 preset 下样式交给 renderer（`meta.stylesheets`），手插 `<style>` 会抢 DOM。详见 `references/settings-surface-wiring.md` §4.6。
- ⛔ **大工具面（≥10 个工具）无条件全量注册**：冷会话一开口就吃掉上万 token，且一个会话解锁会连带同进程其它会话与所有子代理。工具是否进入声明要做成 `(agent, session) → boolean` 的纯函数——`ctx.tools.register(tool, { when })`，根会话按需解锁、子代理默认只留核心工具 + `subagentAllow` 白名单；`delegationDepthOf(agent)` 读的是持久 header，`agent/created.source` **没有** `delegation` 不能用来判子代理。判定必须 `try/catch` fail-open——谓词抛错会让**整个 step 准备失败**。细节与陷阱清单 → `references/session-subagent-tool-gating.md`。
- ⛔ **用「活动 → 反注册」做工具封印 / 把活动状态写成模块级 `boolean`**：前者让 `restrictableNames` 动态缩水，冷会话里任何静态 `restrict({deny})` 或 preset `allow` 都会抛 `names unknown global tool`；后者是「A 会话解锁、B 会话白送」的唯一来源（必须 `Map<sessionId, …>`）。`ctx.tools.restrict()` 从插件 fiber 调用必抛 `requires a scoped context`——要用就用 `agent.ctx`。见 `references/session-subagent-tool-gating.md` §1/§4/§5。
- ⛔ **在模块顶层算一次语言并缓存**（泛语言适配·独立于字典完整性）：`<html lang>` 由 `LocaleRuntime.bootstrap` 在客户端插件求值**之后**条件写入 → 顶层快照把 `en` 永久锁死，字典完好无损而卡片全英。判定必须**每次渲染重跑**；`navigator.language` 只能当兜底（它是 OS/Chromium 语言，不等于 GUI 里选的语言），且 `'zh-CN'`/`'zh-Hant'` 必须按**语言前缀**归并到 `zh`——白名单是语言，不是区域。回归断言要覆盖「模块求值后才设置 `<html lang>` 仍能切中文」，否则该缺陷无法在单测里复现。详见 `references/locale-rollout-9-lang.md` §0。
- ⛔ **枚举式 `engines.dsh` 漏 alpha/rc 行**：闸门跨 0.2.2 全线 + 0.2.3 四车 + 0.3.0 双车同一 blob（`2e4ca5736a77`，**13 tag 连续**），**α/rc 车同样改变 runtime 字符串**——补 `0.3.0-alpha.1` 与 `0.3.0-rc.1` 行，caret `^0.2.2-alpha.1` 免动。
- ⛔ **把 peer 上界钉在 `<0.3.0-0` 后升 0.3.0 宿主**（≥0.3.0-alpha.1）：闸门 blob 一个字没改，但 `0.3.0-alpha.1` 落在 `<0.3.0-0` 之外 → **直接拒载**。「闸门没变 ⇒ peer 不用动」是错的推断；跨 0.3 线抬到 **`<0.4.0-0`**。详见 peer-adapt `VD-023-030-15`。
- ⛔ **`agent-loop` 配置里留 `agents:` 键**（≥0.3.0-alpha.1）：该配置**已删除**，残留（含空 `agents: []`）在 `agent-loop` 装载时**配置校验失败**——这是「装上就起不来」，不是「功能失效」。建 Agent 改 `ctx.agents.create/resume/createFromData`，`ctx.agentLoop.createAgent` 已转 private。详见 peer-adapt `VD-023-030-05`。
- ⛔ **在 Session 面板上按旧 API 注册活动**（≥0.3.0-alpha.1）：`ctx.sessionActivities` 已改 **`ctx.sessionPanelActivities`**（`registerSource`→`register`），且 `client-ui-session-panel/client` / `-jobs/client` / `-agent-team/client` 删了 17 个内部 prop 与快照类型再导出——`ctx.inject(['sessionActivities'])` **永远等不到且不报错**。详见 peer-adapt `VD-023-030-07`。活动条目席位族到 0.3.0-rc.1 已扩成**五件**：`activity.icon` + `activity.item.{content,details,status}` + **`activity.item.actions`（行尾操作位，keyed/inline，占 key 后取代该活动每行的 `goto` 箭头）**。详见 `references/family-tab-contract.md` §9、peer-adapt `VD-030-030-02`。
- ⛔ **在官方实验包上建依赖**（≥0.3.0-rc.1 教训）：`@deepseek-ai/dsh-client-ui-rewind` 在 **0.3.0-alpha.1 发布、rc.1 整包删除**，生命周期只有一车——`ctx.rewind` 缝、`rewind` Remote、`RewindRequest`/`RewindResponse` 类型、`conversation.chat.user-actions` 的 occupant 全部消失，源码 import 编译断、`ctx.inject(['rewind'])` 静默等不到。**`experimental/` 下的包默认按「可能撤场」对待**：要么自带实现，要么把依赖收在一个可替换的窄腰后面。详见 peer-adapt `VD-030-030-01`。
- ⛔ **把数据面变体跟着代码一起删**（≥0.3.0-rc.1 教训）：rewind 包删了，但 `SessionOrigin = 'subagent' | 'side' | 'rewind'` **没变**、`docs/persistence-catalog.md` 零 diff——旧 `origin:'rewind'` 会话仍必须可读。删功能 ≠ 删历史数据的解析分支；穷尽 switch 少一个变体 = 老会话读崩。

## 参考分片

`three-generation-settings-waist.md`（10 号全篇，三代 waist+六线槽位实测）· `settings-surface-wiring.md`（设置面接线 5 铁律/写路径三选一/跳转设置页分级/样式类名闸，起源 manage-session 2.0.26 四类故障）· **`session-subagent-tool-gating.md`（session/子代理感知的工具入口门控：`when` 主判定 + `restrict` 兜底、唯一规则表、9 条陷阱、per-session doctor 断言，起源 browser-cdp 34 工具 × mcp-registry 全局 catalog 的 token 税事故）** · `family-tab-contract.md`（12 号全篇）· `judgment-and-delivery-traps.md`（08 号全篇 591 行）· `dual-half-host-client.md` · `file-structure.md` · **`locale-rollout-9-lang.md`（10 语真源 + §0 泛语言适配：运行时语言判定通道与 5 条判据）** · `native-module-isolation.md`（native 模块子进程隔离模式，起源 prime-memory #11）· `electron-host-constraints.md`（Electron 运行时/装配面限制与不可自证项，起源 prime-memory Electron 事故）· `execution-scale-control.md`（六面执行资源控制与冲突裁决，起源 prime-memory #22）· `settings-nav-icon-override.md`（设置面板 nav 图标去重 DOM CSS 覆盖三件套，起源 better-sidebar）· **`ask-relay-host-compat.md`（IM 桥接的审批/提问远程对接：七家实现的注册姿态与缺通道兜底对照，`ctx.on` 探测式订阅为何在 cordis 上从根上不成立、`{answers:[]}` 伪造兜底与「没人能答」的语义分界，起源 dsh-im-union#3 双面静默失效）** · `historical/`（compat-012 与 version-distribution，仅沿革用，均带废止横幅）。

**随附脚本**（拷进插件仓 `scripts/` 后接进 `prepack`）：`scripts/check-surface-classes.mjs` —— 设置面样式类名完整性闸，抓「className 用了但样式串没定义」（`tsc`/`vitest`/`build` 全抓不到）。用法 `node scripts/check-surface-classes.mjs --prefix <你的前缀>`，退出码 1 即有漏定义。

## 边界（不重述）

authoring 通用机制/主题令牌/禁 import 客户端包 → 宿主一方 skill `cordis-plugin-development`；host-farm 保留场命令/冒烟链路/取证 → `dsh-host-farm`；跨版本断裂面与门禁 → `dsh-plugin-peer-adapt`；投稿发版 → `dsh-plugin-release`；宿主内部原理 → `dsh-host-internals`。

## Maintenance

锚点唯一闸 `.agents/prd/skill-anchor-map.yaml`；宿主升 rc 后重跑 grep，未命中段落加「⚠ 待重新核实」。重复即腐化：任何事实两处出现改为一处+see-also。
