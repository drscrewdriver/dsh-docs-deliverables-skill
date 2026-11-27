> 溯源｜本计划核心交付（定稿 2026-10-11；2026-10-17 增补 §7；2026-11-27 增补 §8/§9、§9 补遗卡、以及把 0.2.3-alpha.1 落地的 **56 篇官方指南**归并为 8 卡 → **68 卡**：VERIFIED 62 / FARM 2 / PENDING 4 / UNVERIFIED 0）。与旧文档冲突时以本台账+源码为准；farm 级结论自带共享格假满足警示。

# A. version-delta-ledger —— DSH 宿主跨线变化点台账（草案 v0.1）

> 组织方式：按六个线间迁移分节，**一变化一卡**；稳定 ID `VD-<from>-<to>-<序>`；卡头即症状词。
> 检测点一律 **typeof / inject 探测**，禁止读宿主版本号（10 号手册:9-10 铁律）。
> 基线坐标：MAIN=`deepseek-harness`(0.2.0-rc.2) / AUX=`.harness-017rc2-wt`(0.1.7-rc.2) / OLD=`<ws>/deepseek-harness`@dsh-v0.1.5-rc.2。
> 探针方式：MAIN 为 git 仓、含 26 个 `dsh-v*` tag，故 0.1.0-rc.8…0.2.1-alpha.1 六线均可 `git grep -l` 取**文件数**做源码级断代（下表简称「tag 探针」）。
> 证据等级：`VERIFIED`=三基线或 tag 探针源码锚定；`FARM`=仅六线 farm 实测（**共享格≠某线能力，外来 peer hoist 假满足**）；`PENDING`=有反证/两说并存待裁决；`UNVERIFIED`=文档口径未核到。

**全局探测配方（所有卡共用，禁读版本号）**

| 代号 | 探测 | 含义 |
|---|---|---|
| P-gen1 | `typeof (await import('@deepseek-ai/dsh-settings')).installSettingsSection === 'function'` | 第 1 代注册面在 |
| P-gen2 | `typeof sctx.settings.installSection === 'function'`（在 `ctx.inject(['settings'])` 内） | 第 2 代注册面在 |
| P-gen3 | `ctx.get('configForms') !== undefined` / `typeof ctx.settings.configure === 'function'` | 第 3 代声明式面在 |
| P-vol | `typeof field.volatile === 'function'` | 支持 `.volatile()` |
| P-scope | `ctx.get('settingsScope') !== undefined` | 老服务面在（0.1.7 起恒为 undefined） |
| P-gate | 装一个 peer 写 `>=99.0.0` 的探针包看是否拒载 | 兼容性闸门在（0.1.7-rc.1 起） |

---

## §1 0.1.0 → 0.1.1

### VD-010-011-01 · 两线零断代（症状：升级到 0.1.1 什么都不用改）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.1.0-rc.8 → 0.1.1-rc.2 在 settings/client/boot 三面**无 API 断代** |
| 断裂面 | 无。tag 探针：`installSettingsSection` 11↔11、`installSection` 0↔0、`settingsScope` 40↔40、`settings.plugin.item` 11↔11、`snapshotEvents` 0↔0；`git diff --stat` 0.1.0-rc.8↔0.1.1-rc.2（settings/ui-settings/ui-settings-plugins/boot）= 17 files / +27 / −25，全为版本行级 |
| 运行时症状 | 无（此卡的作用是**阻止误判断代**而写入不必要的能力探测） |
| 检测点代码 | 直接沿用 P-gen1；两线共用同一份 bundle |
| 兜底处方 | 把 0.1.0 与 0.1.1 当作**同一档**做 peer 与代码分发，不要拆两份清单 |
| 证据 | VERIFIED：tag 探针 + `git diff --stat`；席位账本见 migration:437-439 前置口径 |
| 先例仓 | 第一批七插件（09）中 brief/canvas/tidy-display 三线共用同一 range 写法 |

### VD-010-011-02 · gen-1 注册骨架形状（症状：`installSettingsSection is not a function`）

| 字段 | 内容 |
|---|---|
| 变化点 | 第 1 代 waist = **模块级** `settingsNamespace()` + `installSettingsSection()`，内部自行 `ctx.inject(['settings'])` |
| 断裂面 | dsh-study-docs 0.1.0-rc.5 快照 `settings/settings/src/index.ts`:19 `NAMESPACE_PATTERN`、:26-31 `settingsNamespace()` 导出、:863-875 `installSettingsSection(ctx, ns, schema, entry, hooks)`，函数体 :870 `ctx.inject(['settings'], sctx => { :871 sctx.settings.register(ns, schema, { base: entry, … }) :875 hooks.setSource(() => scope.get())` |
| 运行时症状 | 在 0.1.2+ 上解构该模块级导出 → `undefined`/`TypeError: … not a function`，插件 host 半 fiber FAILED；compat-guide:10-17 记为 `Failed to load plugins` |
| 检测点代码 | P-gen1（模块导入后 typeof），失败即转 P-gen2/P-gen3 |
| 兜底处方 | 三态分派：P-gen1 → gen-1 骨架；P-gen2 → `installSection`；P-gen3 → `ctx.settings` 声明式（VD-016-017-01） |
| 证据 | VERIFIED：`settingsNamespace` tag 探针 0.1.0-rc.8=34 文件 → 0.1.5-rc.3=2（且那 2 处为无关局部命名，见 `git grep -n` 定位 `packages/api/settings-controller/src/index.ts`:33,:266 与 `ui-settings-models/tests/onboarding-dialog.client.spec.tsx`:70,:119,:248）；快照行号仅作引用坐标 |
| 先例仓 | compat-guide:64-98 ✅新写法（:85-94 typeof 守卫 + register 回退）；:115-130 `settingsNamespace` → 字符串字面量 |

### VD-010-011-03 · 无宿主设置页 → shell.overlay 浮窗兜底（症状：设置项没地方填）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.1.0/0.1.1 壳内无可用的宿主设置页，`settings.*` 槽休眠 |
| 断裂面 | 10 号手册:47-48（老线槽位全集与「settings.* 槽休眠」）、:87-88（§4 兜底：`shell.overlay` 浮窗 + `commandUi`） |
| 运行时症状 | `settings.plugin.item` 注册成功但 UI 无任何呈现；用户看不到表单，插件静默「无设置」 |
| 检测点代码 | 探测宿主是否存在设置页渲染面：`ctx.get('configForms')`/`plugins.*` 席位皆 undefined 即视为无页；**不要靠 DOM 判断线**（见证据栏） |
| 兜底处方 | 自带 `shell.overlay` 浮窗或命令面板入口写值；值仍走当期 waist 注册，保证 host 半可读 |
| 证据 | FARM（**假满足警示**：共享格可能由别的线提供 UI）；tag 级无法证 DOM 渲染与否——`SettingsPage` 字符串全线 0 命中不构成判据，故不升 VERIFIED |
| 先例仓 | 10 号 §4 处方；OLD `ui-settings-plugins/src/client/index.ts`:157-165 证明 gen-2 才有真设置页 |

---

## §2 0.1.1 → 0.1.2

### VD-011-012-01 · 模块级导出被删（症状：`Failed to load plugins`）

| 字段 | 内容 |
|---|---|
| 变化点 | gen1→gen2：`installSettingsSection` 模块级导出删除，改为服务实例方法 `settings.installSection(owner, ns, schema, entry, hooks)` |
| 断裂面 | tag 探针 `installSettingsSection` 11 → **0**（0.1.2-rc.1 起），`installSection` 0 → **15** 同步出现 |
| 运行时症状 | 旧骨架在 0.1.2+ 载入即抛，宿主侧表现为整包 `Failed to load plugins`（compat-guide:10-17 明确点名 0.1.2-alpha.1→alpha.2） |
| 检测点代码 | P-gen1 失败 ∧ P-gen2 成功 → 走 gen-2；两者皆失败 → P-gen3 |
| 兜底处方 | dual-waist 分派（compat-guide:85-94）；一份源码 + 三态探测，而非分线两份码 |
| 证据 | VERIFIED：tag 探针 + OLD `settings/settings/src/index.ts`:472-478 方法签名、:479-495 注册与回退体 |
| 先例仓 | compat-guide:27-59 ❌旧写法 / :64-98 ✅新写法对照 |

### VD-011-012-02 · client 包改名（症状：`Cannot find package '@deepseek-ai/dsh-client-runtime'`）

| 字段 | 内容 |
|---|---|
| 变化点 | `@deepseek-ai/dsh-client-runtime`（≤0.1.1）→ `@deepseek-ai/dsh-client-store`（≥0.1.2） |
| 断裂面 | version-distribution:9-14 包重构表；MAIN tag 探针 `git ls-tree packages/client/`：0.1.0-rc.8 → `runtime` 目录，0.1.2-rc.1/0.1.7-rc.1/0.2.0-rc.2 → `store` |
| 运行时症状 | peer/import 指向旧包名 → 装载期解析失败，client 半永不 apply（无红字，静默） |
| 检测点代码 | 探测 `exports['./client']` 是否存在 + bundle 挂载 id 是否等于 npm 包名（09:105），不靠包名硬判断线 |
| 兜底处方 | peer 段按线窄枚举（INDEX §A）；一份 client 代码经 type-only import 双包名兼容时须两腿证据（见 C 文件 G6） |
| 证据 | VERIFIED：`git ls-tree` 目录名实测；文档口径 version-distribution:9-14 |
| 先例仓 | host-matrix-rollout:5-13 五线矩阵的「关键包名差异」列 |

### VD-011-012-03 · 宿主设置页出现（症状：升级后突然多出表单页）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.1.2 起宿主自带插件管理器/设置页，`settings.plugins.tab` + `settings.plugin.item` 席位激活 |
| 断裂面 | OLD `ui-settings-plugins/src/client/index.ts`:157-165 `ctx.slots.inject('settings.plugins.tab', …)` 内嵌 `children: { 'settings.plugin.item': { kind:'keyed', scope:'root' } }`；:167-192 四张官方卡 `key: SHELL_NS / AGENT_LOOP_NS / SUBAGENT_MODEL_SELECTION_NS / WEB_SEARCH_NS` |
| 运行时症状 | gen-1 时代自带浮窗的插件在 0.1.2+ 出现「双入口」；反之老代码不挂卡则「有页无卡」 |
| 检测点代码 | P-gen2 ∧ 挂卡探测：老线卡 key = **命名空间**（NS），非插件包名 |
| 兜底处方 | ≤0.1.6-alpha.1 用 `key: <ns>`；≥0.1.6-alpha.2 改挂 `plugins.bundle.config`/`plugins.row.config`（entryKey=`<pkg>#<rowId>`） |
| 证据 | VERIFIED（OLD 源码）+ 10 号:49 口径 |
| 先例仓 | 08:271-283 ConfigurablePluginsTab `renderSlot('settings.plugin.item', {}, { entryKey: ns })`；08:288-297 卡片 DOM 与默认 `open=false` |

### VD-011-012-02b · snapshotEvents 面出现（症状：`session.events` 读不到数组）

| 字段 | 内容 |
|---|---|
| 变化点 | 会话快照事件访问器 `snapshotEvents` 自 0.1.2-rc.1 全面存在 |
| 断裂面 | tag 探针：0.1.0-rc.8=**0** → 0.1.2-rc.1=**167** → 0.1.5-rc.3=181 → 0.1.6-alpha.1=200 → alpha.2=204 → 0.1.7-rc.1=209 → 0.2.0-rc.2=211 |
| 运行时症状 | 在 0.1.0/0.1.1 上按数组读会话事件 → `undefined` 遍历崩溃 |
| 检测点代码 | `Array.isArray(session.snapshotEvents) ? session.snapshotEvents : session.events ?? []`（能力探测，不判线） |
| 兜底处方 | 两形并存读取；写侧统一走会话服务提供的方法 |
| 证据 | VERIFIED：tag 探针文件数。**并推翻** version-distribution:84 把该迁移归给 0.1.5 的说法（见未裁决清单 #4） |
| 先例仓 | 09:11-23 三层模型；migration:394 W7 会话格式 V3→V4 属另一断代（VD-016-017-10） |

### VD-011-012-05 · 控制器包 0.1.2 起才存在（症状：老线装不上 API 控制器）

| 字段 | 内容 |
|---|---|
| 变化点 | `dsh-api-session-controller` / `dsh-api-workspace-controller` 自 0.1.2-rc.1 起才进入分发 |
| 断裂面 | INDEX:27 六线全集表；INDEX:29 结论：分包窄枚举若漏掉老线，**老线宿主在闸门处整体拒载**（tidy-display 15/15 绿实证） |
| 运行时症状 | 老线上缺包 → 依赖解析失败；0.1.7+ 上 peer 段不覆盖 → 兼容性闸门直接判不兼容 |
| 检测点代码 | 不适用（属分发元数据，非运行时探测）；用 `dsh plugin list` 与装载日志判断 |
| 兜底处方 | peer 采用全枚举或宽 caret + 精确豁免 `dsh plugin allow-version`（plugin-compatibility.ts:101） |
| 证据 | VERIFIED（INDEX 实测口径）；闸门本体见 VD-016-017-07 |
| 先例仓 | enum-peer-migration 第一批（INDEX §F 批次状态表:67-75） |

---

## §3 0.1.2 → 0.1.5

### VD-012-015-01 · gen-2 内部零断代（症状：0.1.2→0.1.5 迁移无感）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.1.2-rc.1 → 0.1.5-rc.3 之间 settings 面**无 API 断代** |
| 断裂面 | tag 探针三面一致：`installSection` 15↔15、`settingsScope` 40↔40、`settings.plugin.item` 13↔13、`configForms` 0↔0；`git diff --stat`（settings 三包）= 19 files / +43 / −120，无 API 面断代 |
| 运行时症状 | 无 |
| 检测点代码 | 单次 P-gen2 覆盖 0.1.2~0.1.6 全段 |
| 兜底处方 | 合并为一档写 peer（如 `>=0.1.2-rc.1 <0.1.7-rc.1`），避免逐 rc 枚举 |
| 证据 | VERIFIED：tag 探针 + diff 计数 |
| 先例仓 | 10 号:4 六线覆盖声明；INDEX:14-21 §A 七 rc 基线 |

### VD-012-015-02 · installSection base 须已解析配置（症状：`ValidationError: $.provider expected string but got [object Object]`）

| 字段 | 内容 |
|---|---|
| 变化点 | gen-2 `installSection(owner, ns, schema, entry, hooks)` 的 `entry`（base）必须是 **resolveConfig 之后**的值 |
| 断裂面 | OLD `settings/settings/src/index.ts`:472-482（`const scope = this.register(ns, schema, { base: entry, … })`）；10 号:55 §3.1 |
| 运行时症状 | 直接把未解析的 Config schema/对象当 base 传入 → 校验期 `[object Object]` 类错误，host 半 fiber FAILED |
| 检测点代码 | `const base = typeof ctx.resolveConfig === 'function' ? ctx.resolveConfig(raw) : raw`；或在 `ctx.effect` 内取已生效值 |
| 兜底处方 | base 只填字面默认值；派生值经 `hooks.setSource` 注入 |
| 证据 | VERIFIED（OLD 源码）+ 10 号:55 实测错误文案 |
| 先例仓 | 10 号:58 §3.2 出口解包同族陷阱 |

### VD-012-015-03 · 设置卡派发三条件交集（症状：卡片注册了但不出现）

| 字段 | 内容 |
|---|---|
| 变化点 | 卡的可见性 = 三条件交集（席位注册 ∧ entry 命中 ∧ view/form 就绪），缺一即静默不渲染 |
| 断裂面 | 10 号:67 §3.5；OLD `ui-settings-plugins/src/client/index.ts`:157-192（官方四卡的 keyed 派发） |
| 运行时症状 | 无报错、无占位，「设置里找不到」；用户以为功能丢失 |
| 检测点代码 | 用 entryKey/`key` 对账：老线 `entryKey = ns`；先确认 P-gen2 再确认卡 key 拼写 |
| 兜底处方 | key 与注册 ns 逐字一致；注册期在 apply 期（12 号:52「inject 必须 apply 期注册」） |
| 证据 | VERIFIED（OLD 源码）+ 10 号 FARM 实测 |
| 先例仓 | 08:271-283、08:288-297（DOM 结构与默认折叠） |

### VD-012-015-04 · sub-inject settingsScope 永不 resolve（症状：client 半整段不执行）

| 字段 | 内容 |
|---|---|
| 变化点 | ≤0.1.5（含 gen-2 全段）在 client bundle 的子级 `ctx.inject(['settingsScope'])` 中嵌套注入**永不 resolve** |
| 断裂面 | 11 号 A2:15-19；`settingsScope` tag 探针 40 文件 @0.1.0-rc.8~0.1.6-alpha.2 → **0** @0.1.7-rc.1 |
| 运行时症状 | 无异常、无日志，`inject` 回调永不执行 → UI 完全缺失但插件显示「已启用」 |
| 检测点代码 | `ctx.get('settingsScope')` 单次软读；缺服务时 `const s = ctx.get('settingsScope')` 判空而非嵌套 inject（10 号:61 §3.3「插件级 inject 缺服务 = 整段 apply 静默死」） |
| 兜底处方 | 顶层只 inject 必然存在的服务；可选服务一律 `ctx.get(name)`；跨线改用 `configForms`（VD-016-017-03） |
| 证据 | VERIFIED：`check-017-compat.ps1` D11 HARD 规则 `:145-148`（`inject\s*[:=]\s*\[[^\]]*settingsScope` 判「client apply NEVER runs」）+ 探针 40→0 |
| 先例仓 | migration:446「比 Tier2 更严重：依赖门禁 → client 半永不 apply」；migration:452-457 六仓硬注入行号表 |

### VD-012-015-05 · stale-build / npm pack 只触发 prepack（症状：改了码发出去还是旧行为）

| 字段 | 内容 |
|---|---|
| 变化点 | 发布链路：`npm pack`/`npm publish` **只跑 `prepack`，不跑 `prepublishOnly`** → lib 陈旧产物被打包 |
| 断裂面 | 11 号 A1:9-13；10 号:196（§10 实测）、:200-201（prepack 注入 + V6 闸）、:190（dsh-settings@0.1.5 `lib/index.js`:327-343 setSource 同步调用的冤案本体） |
| 运行时症状 | 版本号已升、源码已改，装到 farm 上仍复现旧 bug；排查方向被误导为「宿主行为断代」 |
| 检测点代码 | 不适用；靠构建产物对账 |
| 兜底处方 | 三防线：① `prepack` 内强制 build ② V6a/V6b（tgz↔仓 lib 逐字节 + src mtime ≤ lib mtime+5000ms）③ browser-probe 部署产物点击穿越（10 号:202） |
| 证据 | VERIFIED（脚本判据 `verify-package.mjs`:102-131 已实现）+ 10 号 §10 事故 FARM 实测 |
| 先例仓 | mine-dsh-plugins `_tools/verify-package.mjs`；10 号:203「孤儿 lock」 |

---

## §4 0.1.5 → 0.1.6

### VD-015-016-01 · 0.1.6 非单一体（症状：按「0.1.6」写 range 打不中）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.1.6 线只有 `0.1.6-alpha.1` 与 `0.1.6-alpha.2` 两个 tag，**无 rc**；且两 alpha 之间存在断代 |
| 断裂面 | MAIN tag 实测（`git tag -l`：… 0.1.5-rc.1/2/3、**0.1.6-alpha.1/alpha.2**、0.1.7-alpha.1/2、0.1.7-rc.1/2 …）；INDEX:27 六线全集口径 |
| 运行时症状 | 写 `^0.1.6` 或 `>=0.1.6-rc.1` 之类 range → 对 alpha 线不命中；按「0.1.6 = 一代」写的探测分支错位 |
| 检测点代码 | 运行时不得读版本；分发元数据侧用**具体 tag 枚举**（INDEX §A） |
| 兜底处方 | 0.1.6 段拆成 alpha.1 / alpha.2 两个能力档；09 号批次若只测一个 0.1.6 格，结论不得外推 |
| 证据 | VERIFIED：`git tag -l` 直读 |
| 先例仓 | INDEX:14-21 §A 七 rc 基线 + `developmentHost` |

### VD-015-016-02 · plugin-manager 卡面在 alpha.2 诞生（症状：`plugins.row.config` 未知席位）

| 字段 | 内容 |
|---|---|
| 变化点 | `plugins.bundle.config` / `plugins.row.config` / `data-plugin-config` 均在 **0.1.6-alpha.2** 出现，不在 0.1.7 |
| 断裂面 | tag 探针：`plugins.row.config` 0.1.5-rc.3=0 / 0.1.6-alpha.1=0 / **0.1.6-alpha.2=12** / 0.1.7-rc.1=10 / 0.2.0-rc.2=10；`data-plugin-config` 0→**2**（同一 alpha.2）；`plugins.detail.section` 直到 0.1.7-rc.1 才 =8（alpha.2 仍 0） |
| 运行时症状 | 在 alpha.1 上挂 `plugins.row.config` → 未知席位静默不渲染（09:106/:218「槽位改名静默失效」） |
| 检测点代码 | 注册前后对账 `ctx.slots` 已知席位；不可用「0.1.6」整体判断 |
| 兜底处方 | 双挂策略：老 key `settings.plugin.item`(keyed) + 新 `plugins.row.config`，由宿主择一渲染 |
| 证据 | VERIFIED：tag 探针文件数。**注意**与 migration §7.2 表口径不同（见未裁决清单 #5/#6） |
| 先例仓 | AUX `ui-plugin-manager/src/client/slot-contract.ts`:94/:102/:108/:113/:120 五面定义 |

### VD-015-016-03 · settings.plugin.item 塌缩（症状：老 keyed 卡 seat 突然没人认领）

| 字段 | 内容 |
|---|---|
| 变化点 | keyed 席位 `settings.plugin.item` 的**认领方**从 13 文件塌缩到 1 处注释，发生于 **0.1.6-alpha.2** |
| 断裂面 | tag 探针 `settings.plugin.item`：0.1.0-rc.8=11 / 0.1.2-rc.1..0.1.6-alpha.1=13 / **0.1.6-alpha.2=1** / 0.1.7-rc.1=1 / 0.2.0-rc.2=1 |
| 运行时症状 | 插件继续 `slots.inject('settings.plugin.item', …)` → 无宿主 renderSlot，卡消失且无报错 |
| 检测点代码 | 见 VD-016-017-04 的 D2 闸（`slots.inject\(\s*('settings\.plugin\.item'…)` 首参匹配） |
| 兜底处方 | ≥0.1.6-alpha.2 改挂 `plugins.bundle.config`/`plugins.row.config`；跨该边界发布须双挂 |
| 证据 | VERIFIED：tag 探针。文档口径记为「0.1.7 移除」（migration §7.2 表计数 12/12/1，本次探针 13/13/1）→ 断代点差一档、计数差属扫描口径，见未裁决清单 #6 |
| 先例仓 | migration:541（试点实证：必须补挂新面）；08:271-283 老线 renderSlot 侧 |

### VD-015-016-04 · volatile 在 0.1.6 全无（症状：设置页改动不热生效）

| 字段 | 内容 |
|---|---|
| 变化点 | `.volatile()` 直到 0.1.7-rc.1 才存在；0.1.5/0.1.6（含两 alpha）vendor 内**零实现** |
| 断裂面 | tag 探针 `prototype.volatile`（vendor）：0.1.0-rc.8…0.1.6-alpha.2=**0** → 0.1.7-rc.1=**1**；AUX `vendor/schemastery/src/index.ts`:480-483 `Schema.prototype.volatile = function volatile() { if (this.meta.volatile) throw new TypeError('volatile schema is already wrapped'); return this.extra('volatile', true) }` |
| 运行时症状 | 无条件链式 `.volatile()` 在 0.1.6 上模块求值期 `TypeError: … .volatile is not a function` → fiber FAILED（migration:147） |
| 检测点代码 | P-vol：`typeof field.volatile === 'function' ? field.volatile.call(field) : field`（migration:542 已实测**可单 bundle 跨 0.1.5~0.2.0**） |
| 兜底处方 | 一律 feature-detect，禁止无条件链式；0.1.6 侧接受「改值需重启」 |
| 证据 | VERIFIED（源码级：探针 + AUX 定义）；「0.1.6 装机调用即抛」半边保留文档原断言，运行时表现 **PENDING**（无装机证据） |
| 先例仓 | 定谳事实 3；09:116（volatile 必须 typeof 探测）；migration:141-145（0/0/18 表）、:151-153 方案 A/B/C |

### VD-015-016-05 · settings.register() 服务方法三代皆不存在（症状：`sctx.settings.register is not a function`）

| 字段 | 内容 |
|---|---|
| 变化点 | 文档/模板中「`settings.register()` 作为服务方法」的写法**从未存在**，三代统一无效 |
| 断裂面 | OLD `settings/settings/src/index.ts`:445 —— 该字符串实为**错误/释放标签模板** `` `settings.register(${JSON.stringify(String(parsedNs))})` ``；:472 才是真方法 `installSection` 定义。tag 探针 `installSection` @0.1.7-rc.1/0.2.0-rc.2=**0**（三代注册面全删） |
| 运行时症状 | 按 compat-guide:29-30「0.1.0/0.1.1 register ✅ 存在」写出的代码在真机上抛 |
| 检测点代码 | 只认三代真面：P-gen1 / P-gen2 / P-gen3，不给 register 留分支 |
| 兜底处方 | 见 D 台账：compat-guide dual-API 表标 SUPERSEDED；模板回改以 migration:321 指出的 `dsh-docs-deliverables/plugin-framework/dsh-plugin-template/src/client/index.ts:155` 为首个改动点 |
| 证据 | VERIFIED：定谳事实 2 + OLD 源码复核 |
| 先例仓 | compat-guide:27-36（误）、migration:29（正） |

### VD-015-016-06 · arrowkey 会话断点删于单提交（症状：老代码的 sessions.open 不见了）

| 字段 | 内容 |
|---|---|
| 变化点 | `sessions.open` / `list.current` 类断点删除发生在 **0.1.6-alpha.1 → alpha.2 单提交 `6830e1460d`** |
| 断裂面 | 09:236（arrowkey 断点定位） |
| 运行时症状 | 依赖旧事件/旧方法的插件在 alpha.2 上静默失效（事件名不在 `declare module Events` 中即无发布方） |
| 检测点代码 | `ctx.eventNames?.includes?.(...)` 不可用；改为「订阅后观察是否真被触发」的探针包法，或读当期 `Events` 声明 |
| 兜底处方 | 事件面迁移逐条列账（migration:437-439：事件 53→56，+3/−0）；不把 0.1.6 当单点 |
| 证据 | PENDING（提交号来自文档口径，未在本次三基线内独立复现 diff） |
| 先例仓 | 09 §arrowkey；migration §7.7 三面 diff |

---

## §5 0.1.6 → 0.1.7

### VD-016-017-01 · installSection 全删 → SettingsForms 声明式（症状：`ctx.settings.installSection is not a function`）

| 字段 | 内容 |
|---|---|
| 变化点 | gen2→gen3：命令式注册全删，改 `ctx.settings`=`SettingsForms` 声明式（Config + 自动页） |
| 断裂面 | AUX `settings/settings/src/index.ts`:222-224 `export class SettingsForms extends Service` / `static inject = ['configEditor','profileContext']`、:231 `super(ownerContext, 'settings')`；tag 探针 `installSection` 16 → **0**、`settingsScope` 40 → **0**、`configForms` 0 → **67** |
| 运行时症状 | 老骨架在 0.1.7 上抛；`SettingsForms` 成员为 configure/prepareDocument/describe/update/replace/mutate（migration:62-67），无 installSection |
| 检测点代码 | P-gen3：`typeof ctx.settings.configure === 'function'`；ns 语义变化见 VD-016-017-05 |
| 兜底处方 | 三代分派单文件；`configure({ auto: false }, fiber)` **只关自动页**，不是「退回老注册」（MAIN `product-analytics/src/index.ts`:38） |
| 证据 | VERIFIED：AUX 源码 + tag 探针 |
| 先例仓 | migration:81-121 四步公式；10 号:24-41 三代骨架代码 |

### VD-016-017-02 · settingsScope 删除 → client 半整块不 apply（症状：UI 全无但插件已启用）

| 字段 | 内容 |
|---|---|
| 变化点 | 服务 `settingsScope` 被移除；仍硬 inject 它的插件其 client bundle **永不 apply** |
| 断裂面 | tag 探针 40 → 0；`check-017-compat.ps1` D11 `:145-148` HARD（`inject` 内含 settingsScope）；migration:444「settingsScope 40/40/0」 |
| 运行时症状 | 无任何报错（cordis 缺服务即不执行），比 fiber FAILED 更难发现 |
| 检测点代码 | 静态：D11 HARD grep；运行时：`ctx.get('settingsScope') !== undefined` 软读 |
| 兜底处方 | 硬 inject → 软读；两腿证据（type-import 宿主包 + `ctx.get` 服务面），见 C 文件 G6 |
| 证据 | VERIFIED |
| 先例仓 | migration:452-457 六仓硬注入行号表、:459 三例软读；11 号 A2 |

### VD-016-017-03 · configForms 新服务面（症状：0.1.7 上找不到绑定入口）

| 字段 | 内容 |
|---|---|
| 变化点 | 新 seam `configForms` 提供 `get(entryId)` / `describe()` / `whileServed`；bind 面成员同名迁移 |
| 断裂面 | AUX `client/ui-settings/src/client/config-form.ts`:241 `export class ConfigForms extends Service`、:266 `super(ctx, 'configForms')`；tag 探针 0 → 67 @0.1.7-rc.1 → 75 @0.2.0-rc.2 |
| 运行时症状 | 老 `ctx.settingsScope.bind(...)` 在 0.1.7 无挂载方 → 静默不执行（D11 CALL 规则 `:155-160` 专捕此写法） |
| 检测点代码 | `const cf = ctx.get('configForms'); if (cf) cf.get(entryId)…` |
| 兜底处方 | 迁移公式 migration:485-489；`describe().form` 三条件（fiber state 2 + 导出 Config + 含 volatile 字段，migration:544） |
| 证据 | VERIFIED：AUX 源码 + 探针 |
| 先例仓 | migration:463-469 configForms 提供方与 API；09:119 configForms 槽 |

### VD-016-017-04 · plugins.item 仅官方卡片头（症状：第三方挂 plugins.item 无效果）

| 字段 | 内容 |
|---|---|
| 变化点 | `plugins.item` 是 **list** 且已被官方设置页占用，只作卡片头；配置内容必须走 `.bundle.config`/`.row.config` |
| 断裂面 | AUX `ui-plugin-manager/src/client/slot-contract.ts`:80-88 `'plugins.item': { kind:'list', … }` + 原文注释「OCCUPIED by the official settings pages… belongs in `plugins.bundle.config` or `plugins.row.config` instead」；:78 `'plugins.bundle.activation': { kind:'keyed', scope:'root', owner: … }` |
| 运行时症状 | 注册成功、页面空白（死代码），或卡片头重复 |
| 检测点代码 | 静态闸 D2 `check-017-compat.ps1:62-73`：`regPat = slots\.inject\(\s*('settings\.plugin\.item'|…|CARD_SEAT)\s*[,)]`（首参限定，:63-64 说明不误计 SETTINGS_SEAT） |
| 兜底处方 | 第三方卡一律 `plugins.row.config`（key=`<pkg name>#<row id>`，AUX :473/:491/:495）或 `plugins.bundle.config`（仅 `view:'page'`，:94） |
| 证据 | VERIFIED：AUX slot-contract + PluginManagerPage 源码 |
| 先例仓 | migration:541 试点实证；10 号:49 |

### VD-016-017-05 · namespace → entryId + settings.yaml 键名重映射（症状：老设置值「丢了」/只生效一次）

| 字段 | 内容 |
|---|---|
| 变化点 | ① bind/Config 键名 `namespace` → `entryId`；② `settings.yaml` 旧 section 键经**一次性导入器**重映射；③ ns 语义变为 active profile entry 的 local id |
| 断裂面 | AUX `settings/settings/src/index.ts`:200-206 `LEGACY_SECTION_ENTRIES`（'ui-developer-tools'→'ui-settings'、'ui-onboarding'→'ui-settings-general'、shell→win32?'pwsh-sandbox':'bash-sandbox'）、:235 `loader.await().then(() => importLegacyDocument())`、:244 `existsSync(path)` 否则 return、:246 `await rename(path, imported)`、:249 `const ns = LEGACY_SECTION_ENTRIES[section] ?? section`、:251 `await this.update(ns, values)`、:253 `logger.warn('settings: section %s of %s was not imported into entry %s')`；migration:492 |
| 运行时症状 | 升级后首启值被搬走（原文件被 rename），第二次不再跑 → 「老值在、新值不生效」或「值丢失」的假象；键名对不上 → 表单空白 |
| 检测点代码 | 读值一律经当期 bind 面（`describe()` 拿 entryId），不要按老 ns 直读 settings.yaml |
| 兜底处方 | 迁移映射表 migration:266-271（已核实键名）；未映射 section 靠 :253 warn 定位；路径 A/B 见 migration:277-287 |
| 证据 | VERIFIED：AUX 源码逐行 + migration:242-244/:266-271 |
| 先例仓 | migration §3 四步公式 :81-121；:201-206 导入器三条硬事实 |

### VD-016-017-06 · volatile 独有 + loader/volatile-update（症状：改值后不热更新）

| 字段 | 内容 |
|---|---|
| 变化点 | 第 3 代独有：Config 字段 `.volatile()` + 事件 `loader/volatile-update` 携带变更 paths |
| 断裂面 | AUX `vendor/schemastery/src/index.ts`:480-483（定义）、:488 `validateVolatileSchema(...)`、:494 `throw new ValidationError('volatile fields require a fixed object path without an enclosing volatile field', { path })`；MAIN `vendor/loader/src/index.ts`:30-34 `'loader/volatile-update'(paths: readonly (readonly string[])[])` @mode emit；MAIN 实产命中：`web-search-deepseek/src/index.ts`:66-77 七字段（:67 `apiKey … role('secret').volatile()`、:68 `role('credential-ref')`、:72-76 baseURL/model/apiVersion/maxTokens/maxUses）、`product-analytics/src/index.ts`:30 `enabled … .volatile()` 与 :37 `ctx.on('loader/volatile-update', …)` |
| 运行时症状 | 0.1.6 及以下：`.volatile()` 不存在（VD-015-016-04）；0.1.7+ 若嵌套 volatile → ValidationError（:494） |
| 检测点代码 | P-vol + 事件名存在性（`loader/volatile-update` 只在 gen3 声明中） |
| 兜底处方 | schemastery 版本约束 `>=3.18.2`、嵌套用 `^3.18.4`（10 号:80 §3.7）；订阅事件而非轮询 |
| 证据 | VERIFIED：定谳事实 3 的三处 MAIN 命中 + AUX vendor 定义 |
| 先例仓 | 09:156（preset-manager volatile 断点）、09:116 |

### VD-016-017-08 · 兼容性闸门诞生：只读 peer（症状：`incompatible with this host`）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.1.7-rc.1 起新增 `evaluatePluginCompatibility`：peer-only + `includePrerelease` + 可精确豁免 |
| 断裂面 | MAIN `packages/boot/app-boot/src/plugin-compatibility.ts`:61-88（AUX 同行号命中）：:68 无 `peerDependencies` → `return undefined`（**零校验**）、:72-73 range 非 string → throw、:75 只匹配 `@deepseek-ai/dsh` / `@deepseek-ai/dsh-*`、:76 `workspace:`/`^`/`~`/`*` → runtimeVersion、:77 `semver.satisfies(runtimeVersion, requirement, { includePrerelease: true })`、:81-86 豁免键 `name@version` + runtime 数组、:96-103 告警文案含 :101 `dsh plugin allow-version`；同文件 AUX `README.md`:52 明文「These checks use peer declarations, not `engines.dsh`」 |
| 运行时症状 | peer 不覆盖当前 runtime → 插件被拒载并打出 incompatible 告警；**不读 engines.dsh、不读 dsh.plugin.json、不读 dependencies** |
| 检测点代码 | 无运行时探针——唯一开关是放宽 peer range；临时豁免用 `dsh plugin allow-version <name>@<ver> <runtime>` |
| 兜底处方 | 见 VD-017-020-04/05（上界 semver、窄枚举拒载）；双清单/engines 漂移只算元数据卫生（P2） |
| 证据 | VERIFIED：定谳事实 1 + 两基线同锚复核；tag 探针 `evaluatePluginCompatibility` 0 @≤0.1.6-alpha.2 → 7 @0.1.7-rc.1，`allow-version` 0 → 4 |
| 先例仓 | migration:415（无 peerDependencies 时早退 → 零校验零告警）、:417（engines.dsh 全宿主零读取方） |

### VD-016-017-09 · locale 宿主读取诞生 + 9 语取代四语（症状：只有英文标题/整个 locale 目录被忽略）

| 字段 | 内容 |
|---|---|
| 变化点 | ① 宿主开始读取插件 `locale/<lang>.json`（`en.json` 为锚）；② 规范从四语升为 **9 语** |
| 断裂面 | MAIN `packages/boot/app-boot/src/package-meta.ts`:148-155 `readPluginMeta`（:151 `${specifier}/locale/en.json`；:152 `englishPath === undefined` → 空 Map，即**缺 en.json 则整个 locale/ 被忽略**）、:101-122 `dictionariesOf`（:104 只收 `.json`、:107 LANGUAGE_ID 校验、:109 重复语言 throw、:111-112 必须同目录、:117-118 `meta.title`/`meta.description`）、:124-133 `localizedText`；tag 探针 `locale/en.json`（boot）0 → 2 |
| 运行时症状 | 缺 en.json → 卡名/描述回落包名；`exports` 未映射 `./locale/*.json` → ESM 解析失败、语言包读不到；家族页缺 inject `'locale'` → "1 entry did not activate"（10 号:64 §3.4） |
| 检测点代码 | 静态闸 D10 `check-017-compat.ps1:125-143`（patch=array / locale meta.title / exports `./locale/*.json`） |
| 兜底处方 | 单次 `locale.register(NS, dictionaries)` 激活全语（_locale_rollout_spec:9-11、:50-63）；TARGET LANGUAGES (9) = zh,en(base)+ja,ko,fr,de,it,ru,es（:20-21）；九语文件见 :68-75 |
| 证据 | VERIFIED：MAIN 源码 + 探针；规范来源 `_locale_rollout_spec.md`（**取代** file-structure:32-33/:71-72 的四语） |
| 先例仓 | 定谳事实 4；11 号 A6 伴生 locale 契约 |

### VD-016-017-10 · 会话格式 V3 → V4（症状：老会话打不开/字段读空）

| 字段 | 内容 |
|---|---|
| 变化点 | session.jsonl 格式 V3→V4，且存在 14 处直读点 |
| 断裂面 | migration:394 W7；`check-017-compat.ps1` D7 `:121-122` `session\.jsonl|SESSION_FORMAT_VERSION|sessionFormatVersion` → expect 0 |
| 运行时症状 | 插件直读磁盘会话文件在新宿主上字段错位/解析失败 |
| 检测点代码 | 不提供跨线探测；处方为**禁止直读**，改用会话服务面 |
| 兜底处方 | D7 静态清零；确需历史数据走宿主导出 |
| 证据 | PENDING（判据与直读点计数来自文档口径，本次未逐处复核 14 个行号） |
| 先例仓 | migration §7.2 跨版本约束表 :341-347 |

### VD-016-017-11 · codeRuntime → ptcRuntime 及三项清理（症状：inject 的服务名查无此物）

| 字段 | 内容 |
|---|---|
| 变化点 | 服务/事件改名与移除：`codeRuntime`→`ptcRuntime`；`patchReload`、`cordis-plugin-hmr`、`agent-team-web-profile` 清零 |
| 断裂面 | migration:437-439（服务 seam 97→115，+20/−2，其中 −2 = `settingsScope`+`codeRuntime`）、:505-508 面 E；`check-017-compat.ps1` D5 `:105-106`、D6 `:109-110`、D8 `:117-118`（均 expect 0） |
| 运行时症状 | 硬 inject 已改名服务 → 与 settingsScope 同型：整段 apply 静默不执行 |
| 检测点代码 | 静态 D5/D6/D8；运行时改软读 `ctx.get('ptcRuntime') ?? ctx.get('codeRuntime')` |
| 兜底处方 | 可选服务一律 `ctx.get(name)`；D11 SOFT 规则 `:150-154` 捕 `ctx.get(` 用法作对照 |
| 证据 | VERIFIED（D5-D8 判据已实现）；改名后服务面的成员等价性 PENDING |
| 先例仓 | 11 号 B1:112-115 / B2:117-120 / B3:122-125 |

---

## §6 0.1.7 → 0.2.0

### VD-017-020-01 · 设置面零 diff（症状：为 0.2.0 另写一套适配）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.2.0-rc.2 的设置面与 0.1.7-rc.2 **逐字节相同**（试点实证） |
| 断裂面 | migration:540（✅2026-10-01 实证，`_artifacts/dual5-shots/verdicts.md`）；tag 探针对照：`installSection` 0↔0、`settingsScope` 0↔0、gate 7↔7、detail 8↔8、rowcfg 10↔10、dpc 2↔2、card 1↔1、loc 2↔2；仅 `configForms` 67→75（消费点增加，无断代） |
| 运行时症状 | 无。为 rc.2 新写分支属**多余适配** |
| 检测点代码 | 不需新探测；沿用 P-gen3/P-vol/P-scope |
| 兜底处方 | 0.1.7 与 0.2.0 共用同一份适配代码；rc.1→rc.2 差异仅在 Desktop profile 插件管理（见 VD-017-020-07） |
| 证据 | VERIFIED（探针）+ FARM（双 5 截图实证） |
| 先例仓 | migration:538-549 未核实项清单 |

### VD-017-020-02 · 自动表单页不成立（症状：导出 Config 却没有设置页）

| 字段 | 内容 |
|---|---|
| 变化点 | 「声明 Config 后表单自动出现」在 0.2.0-rc.2 web UI **不成立**；`autoGenerate`/`configure({auto})` 无消费点 |
| 断裂面 | migration:541（试点实证）；必须补挂 `plugins.bundle.config`/`plugins.row.config`；AUX `PluginManagerPage.tsx`:449/:494 `<section … data-plugin-config>` / `<div … data-plugin-config>` 即挂载位；:446 `plugins.item view:'summary' {only:item.id}`、:450 `plugins.item view:'page' form`、:491/:495 `plugins.row.config`（view summary/page + `{entryKey:key}`）、:482 `plugins.detail.actions`、:496 `plugins.detail.section` |
| 运行时症状 | 只有卡片头、无表单区；用户报「设置页空白」 |
| 检测点代码 | 挂卡后运行时对账 entryKey：`plugins.row.config` 的 key = `<package name>#<row id>`（AUX :473 `rowConfigKey(pkg.name, row.rowId)`） |
| 兜底处方 | **entry id ≠ 包名时（如 tidy-display）`formFor` 永不命中，卡必须自绑 entry id**（migration:544） |
| 证据 | VERIFIED（AUX 源码）+ FARM（dual5 实证） |
| 先例仓 | migration:541/:544；VD-016-017-04 |

### VD-017-020-03 · hooks → use<Tab> 转换三代皆然（症状：props 里拿不到 hooks 对象）

| 字段 | 内容 |
|---|---|
| 变化点 | **变化点=无**（防误判断代）：ui-slots 一直把 `hooks` 源名转成 `use<Name>` prop 并剥掉 `hooks` 键 |
| 断裂面 | MAIN `packages/client/ui-slots/src/renderer.ts`:42-44 `export function standardHookPropName(name: string): string { return \`use${name[0]?.toUpperCase() ?? ''}${name.slice(1)}\` }`；`ui-slots/src/index.ts`:557-560 `PropsSlotHooks<HS>`、:563-564 `SlotInjectFace<I> = I extends { hooks: infer HS } ? Omit<I,'hooks'> & PropsSlotHooks<HS> : I`、:584-591 `InjectFace`（`Omit<I,'hooks'|'keyedHooks'> & …`）。文档所称 `bindInjectHooks` 在 MAIN/AUX `packages/` **全量 0 命中** |
| 运行时症状 | 组件写 `props.tabs.forEach(...)` → undefined；须写 `useTabs()` |
| 检测点代码 | 类型层判据：`SlotInjectFace` / `InjectFace` 的 `Omit<…,'hooks'>`；运行期直接按 `use*` 命名取 prop |
| 兜底处方 | 12 号契约 §机制铁律 :52-56（apply 期注册、裸 register 的 `entry.inject` 在 ≤0.1.5 不解 EMPTY_INJECTED_PROPS、inject 回调收 `(ctx, config)`、children 冲突降级） |
| 证据 | VERIFIED（真实锚点）；**命名** `bindInjectHooks` 无法核验，列未裁决清单 #9 |
| 先例仓 | 11 号 A6:53-56（:55 原述）、12 号:24/:54；10 号:120 §8 族面只在 0.1.7-rc.1+ |

### VD-017-020-04 · `<0.2.0-0` 上界 semver 拒 rc（症状：range 写着对，装不上）

| 字段 | 内容 |
|---|---|
| 变化点 | 上界 `<0.2.0-0` 与 caret+prerelease 写法会**漏掉 rc 线**（宿主 runtime 本身就是 `0.2.0-rc.2`） |
| 断裂面 | INDEX:31-39 §B semver 三结论（caret+rc 漏 0.1.7 线）；09:49-55 §1.2 semver 表；闸门用 `includePrerelease:true` 判定（MAIN plugin-compatibility.ts:77） |
| 运行时症状 | 闸门判 incompatible → 拒载告警（:98），或 farm 上 15rc 全绿但真实线打不中 |
| 检测点代码 | 不适用（纯 range 语义）；用「逐线装载试装」代替推理 |
| 兜底处方 | 显式枚举各线具体 tag（INDEX §A），或放宽为上界含 `-0` 之外的等价写法；临时用 `dsh plugin allow-version`（:101） |
| 证据 | PENDING（本地三基线 node_modules 均无 `semver` 包，无法自证 satisfies 行为；结论仅引文档实测） |
| 先例仓 | INDEX §B；09 §1.2 |

### VD-017-020-05 · 分包窄枚举致老线整体拒载（症状：一个 peer 漏写，老线全插件失效）

| 字段 | 内容 |
|---|---|
| 变化点 | peer 若只枚举新线包，老线宿主在闸门处**整体拒载**（而非局部降级） |
| 断裂面 | INDEX:29（tidy-display 15/15 绿实证）；plugin-compatibility.ts:69-77 逐 peer 校验、:72 range 非 string 直接 throw、:81 无匹配 peer 项则返回 undefined |
| 运行时症状 | 老线上全部插件被拒（用户视角=宿主坏了），无细粒度原因 |
| 检测点代码 | 不适用；靠闸门日志 + `dsh plugin list` |
| 兜底处方 | peers **全枚举**且每项都要有 peerDependenciesMeta 背书（V3，`verify-package.mjs:62-67`）；D4（`:94-102`）确认 peers 是唯一强制字段、engines 仅展示 |
| 证据 | VERIFIED（闸门源码）+ FARM（15/15 实测）；引用 farm 数字时带**假满足警示** |
| 先例仓 | INDEX §A/§G 六修正（:86 tidy-display peers 实为 14 项） |

### VD-017-020-06 · inject 空数组 = 不编组（症状：包已装但 client 从不加载）【两说并存】

| 字段 | 内容 |
|---|---|
| 变化点 | 文档口径：`dsh.client.inject: []` 视为不编组；源码复核：0.2.0 未见「非空才编组」判据 |
| 断裂面 | 支持侧：10 号:169-179 §9、11 号 A5:35-39、`verify-package.mjs` V2 `:61`（inject 非空断言）。反对侧：MAIN `client/modules/src/client/manifest.ts`:161-181（:170 `optionalStringArray`，:177 仅 `!== undefined` 透传，空数组保留）、`index.ts`:841-851（入表只看 `platform==='web'` + `./client` 导出，:851 原样带上 inject）、`compose()`:758-768（**无 inject 非空过滤**）；仅 `test-support/roster.ts:39`、`modules/tests/loader.client.spec.ts:139` 出现 `inject.length > 0` |
| 运行时症状 | 若口径为真：忘写 inject 数组 → client bundle 不加载（无报错）；若口径为假：V2 拦截的是「作者意图漏写」而非运行时行为 |
| 检测点代码 | 运行时不可探测；静态一律用 V2/D10 拦 |
| 兜底处方 | 保留 V2 为**高危（非 runtime 阻断）**闸；发布前 browser-probe 点击穿越确认 bundle 是否真加载 |
| 证据 | PENDING（FARM 实测与源码判据并存，未裁决；见未裁决清单 #3） |
| 先例仓 | 10 号 §9 悬案；11 号 A5 |

### VD-017-020-07 · rc.1 → rc.2 的 Desktop profile 差异（症状：桌面端插件管理行为变了）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.1.7-rc.1 → 0.2.0-rc.2 的**唯一**已记差异集中在 Desktop profile 的插件管理 |
| 断裂面 | migration:540（其余设置面逐字节相同） |
| 运行时症状 | 同一份插件在 rc.1 桌面 profile 与 rc.2 表现不一致（装卸/可见性），Web 面无感 |
| 检测点代码 | 不适用；分端冒烟（web / desktop 两条 UI 路径） |
| 兜底处方 | 桌面端单列冒烟项；不要把桌面端差异写成「跨线 API 断代」 |
| 证据 | FARM（dual5 实证；**假满足警示**适用） |
| 先例仓 | migration:540-541；10 号:131 browser-cdp 分线分版本 |

### VD-017-020-08 · data-plugin-config 非 0.2.0 独有（症状：文档说没有，DOM 里却有）【推翻文档】

| 字段 | 内容 |
|---|---|
| 变化点 | 10 号手册:50 称 `data-plugin-config` 为 0.2.0 独有、0.1.7 没有 —— **被源码推翻** |
| 断裂面 | AUX(0.1.7-rc.2) `PluginManagerPage.tsx`:449 `<section className={css.detailSection} data-plugin-config>`、:494 `<div className={css.detailSections} data-plugin-config>`；tag 探针 `data-plugin-config` 0 @≤0.1.6-alpha.1 → **2** @0.1.6-alpha.2 起（含 0.1.7-rc.1、0.2.0-rc.2） |
| 运行时症状 | 若信文档，会为 0.2.0 另写 DOM 锚点分支；实际 0.1.7 上同一选择器已可用 |
| 检测点代码 | `document.querySelector('[data-plugin-config]') !== null`（DOM 锚点探测，不判线）；08:190-196 DOM data-* 锚点表 |
| 兜底处方 | 以 0.1.6-alpha.2 为真实边界改写锚点可用范围；D 台账把 10 号:50 标 SUPERSEDED |
| 证据 | VERIFIED：AUX 源码行号 + tag 探针双证 |
| 先例仓 | 未裁决清单 #1 |

---

## §7 0.2.0 → 0.2.1（含线内 alpha.1..5 / rc.1 断代；逐段全量细节见 `<ws>/mine-dsh-plugins/dsh-docs-deliverables/source-analysis/v0.2.1-*`）

### VD-020-021-01 · 兼容性闸门换代（症状：0.2.1-alpha.4+ 装了带 `engines.dsh` 的包被拒载 / 读 `peers` 字段拿不到）

| 字段 | 内容 |
|---|---|
| 变化点 | **闸门存在时代切换**：≤0.2.1-alpha.3（含 0.1.7～0.2.0）纯 peer 判定；**≥0.2.1-alpha.4 起 `engines.dsh` 单独裁决**（peers 被忽略），无该键才回落 peer 规则 |
| 断裂面 | `packages/boot/app-boot/src/plugin-compatibility.ts`@a.3→a.4 的 +43/−29：新增 `unmetRequirements()`；`PluginCompatibility.peers`→**`requirements`**（`IncompatiblePlugin` 同步）；`workspace:` 仅 peers 合法（engines.dsh 内判不兼容）；`engines` 非对象/`engines.dsh` 非字符串 → manifest 不可读**拒载**。官方指南 `docs/upgrade-guide/v0.2.1-alpha.3/plugin-engines-dsh/` |
| 运行时症状 | 同一包在 a.3 能装、a.4 被拒（或反之）；拒载提示键名从包名变 `engines.dsh`；读拒载记录的脚本/测试拿 `peers` 得 undefined |
| 检测点代码 | 探测 runtime 版本属合法范围（例外：此处只能读版本号判定）或用探针包：带 `engines.dsh: ">=99"` 的包在 a.4+ 必拒、a.3 必收（engines 被忽略） |
| 兜底处方 | 双保险策略：**要广兼容则删 `engines.dsh`（回 peer 规则）**；若声明则 range 必须覆盖全部目标线版本（`0.2.1-alpha.1 \|\| 0.2.1-alpha.2 \|\| … \|\| 0.2.1-rc.1` 或 `>=0.2.1-alpha.1 <0.2.2-0`）；消费拒载记录的代码同时读 `requirements ?? peers` |
| 证据 | VERIFIED：tag 探针（`git diff dsh-v0.2.1-alpha.3 dsh-v0.2.1-alpha.4 -- plugin-compatibility.ts`）+ 指南原文；a.4→a.5、a.5→rc.1 闸门零 diff |
| 先例仓 | 全部六线 peer 枚举写法需重审（dsh-im-union 类六连枚举包：只要不写 engines.dsh 即不受影响） |

### VD-020-021-02 · 0.2.1-alpha.3 编排面契约换代（症状：JSONL 默认导入炸 / JobId 拼不出来 / 子代理配置被拒）

| 字段 | 内容 |
|---|---|
| 变化点 | 一处集合（a.3 段）：① `dsh-session-persistence-jsonl` 无 default 导出（命名空间插件）；② JobId `<kind>-N`→`<kind>-<16hex>`，删 `executionId`/`JobExecutionId`；③ `dsh-tool-subagent` 拒 `persona`/`toolFilter`，改 `agentPreset`；④ HMR 下 `installBundle` 对已装包报 `already-installed`；⑤ 凭据优先级反转（存储 > env）；⑥ 非页面 Connection 默认 `interactions:'none'`（无 `$events/$on/$stream`） |
| 断裂面 | 升级指南 14 篇（`v0.2.1-alpha.2/`×10 + `v0.2.1-alpha.1/`×3 + `v0.2.0-rc.2/`×1）；`SESSION_FORMAT_VERSION` 恒 4，+2 同版本承认（job-session-lifecycle/user-rpc-principal） |
| 运行时症状 | 默认导入得 undefined；拼 id 404；`persona` 配置键拒收；install 返 `already-installed`；脚本订阅 `$events` 永不到来 |
| 检测点代码 | `import * as NS` 后 `typeof NS.apply === 'function'`；错误码穷尽 switch 补 `already-installed` 分支 |
| 兜底处方 | 逐类处方见 `source-analysis/v0.2.1-alpha.3/plugin-migration-guide.md`（七类必做 + 行为核对表） |
| 证据 | VERIFIED：tag 探针符号级（MAIN `git diff dsh-v0.2.1-alpha.2 dsh-v0.2.1-alpha.3`）+ 指南原文 |
| 先例仓 | cci（prompt 形状）、perm-gate（agents.create 包装面未变）、自研安装自动化脚本 |

### VD-020-021-03 · 0.2.1-alpha.3 客户端契约符号换代（症状：`tsc` 报 import 的具名符号不存在）

| 字段 | 内容 |
|---|---|
| 变化点 | 首批**成批删除的客户端具名导出**（grep 全仓无残影）：`projectUserText`/`UserTextReferences`（→`UserTextRun`/`ReferenceChip`）、`RenderMessageImages`（→`MessageImagesOwnerProps`/`MessageImagesContentInput`）、`OperatorPeer`（→`Peer`+`PeerAdmission`）、`TURN_PROCESS_INDEPENDENT_KINDS`、`TerminalAttachmentId`（注：符号扫描曾报的 `WorkspaceTypertGenerator` 删除系误报——实现移 `workspace.ts` 后 index 仍再导出）；槽 `conversation.message.images` 拆为 `conversation.chat.message.images`+`conversation.chat.user.images`；新槽 `conversation.hero.options`/`conversation.user.text.node`/`workspace.toast`（a.4 +`plugins.tab`，a.5 +`conversation.input.model.label`） |
| 断裂面 | slot-catalog（`packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`）a.2→a.3 +627/−179；旧槽名注入**静默失效**（不报错无渲染） |
| 运行时症状 | 类型面 `tsc` 即炸；槽面旧名注入无效果 |
| 检测点代码 | typecheck 即闸；注入后检查 registry 命中（参考 dsh-msg-adjacency 的 `slot:registered` 探针模式） |
| 兜底处方 | 以 MAIN tag 探针（`git grep <符号> dsh-v0.2.1-alpha.3`）grep 替换；旧槽双注（新名优先、旧名兜底）过渡 |
| 证据 | VERIFIED：符号级 diff + grep 全仓 0 命中双证 |
| 先例仓 | 自渲染用户消息/images 的 client 半插件（tidy-display/brief-sidebar 类） |

### VD-020-021-04 · 0.2.1-alpha.5 账号通知形状放宽（症状：通知元数据读空/UUID 断言炸）

| 字段 | 内容 |
|---|---|
| 变化点 | `AccountBonusNotification`：`campaign/amount/currency/grantedAt` 可选且 `JsonValue` 未校验；`orderId` 任意串；空 `expiresAt`=永不过期；新增可选 `title`。指南 `v0.2.1-alpha.4/account-notification-fields` |
| 兜底处方 | 存在性收窄 + 空 `expiresAt` 当永久；fixture 换非 UUID id + 空过期各一例 |
| 证据 | VERIFIED：指南原文 + 6 个 account commit 锚（`2dcd031a8e` 等） |

### VD-020-021-05 · 0.2.1-rc.1 = a.5 逐面全等 + vendor 正式线（症状：rc.1 与 a.5 行为差异归因）

| 字段 | 内容 |
|---|---|
| 变化点 | 纯版本 bump（355 个 package.json ±355 对称，零代码）；唯一实际变化：**runtime 版本字符串 `0.2.1-rc.1`**（peer/engines 命中判定对象换了）+ vendor 转正式线（cordis 4.0.5 / schemastery 3.18.5 / loader 1.0.6 / hmr 1.0.20 等 9 件，PR #6388） |
| 兜底处方 | `^0.2.1-alpha.1` 形式经 `includePrerelease` 可命中同三元组 rc.1；枚举写法无需追加 rc.1 以外的项 |
| 证据 | VERIFIED：tag 探针（`git diff --name-only a.5 rc.1` 全部为 package.json） |

### VD-020-021-06 · 0.2.1-alpha.2 编排 API 与 provider 面换代（症状：run_in_background 无效 / BundleInfo 断言炸 / {{cwd}} 残留报错 / webRuntime 注入失效）

| 字段 | 内容 |
|---|---|
| 变化点 | 指南级 breaking ×10 集合（官方指南 20 篇）：①子代理激活统一化（委派只返 `{kind:'activation',subagentId}`；`start()/startContinuable()`→`startActivation()`；`backgroundMode`/`run_in_background` 删；`subagent-in-process-driver` 包移除）；②`{{cwd}}` 提示词变量删除与子代理 `cwd` 配置键删（→ `ctx.workingDirectory`）；③`BundleInfo` 新增必填 `official`/`availability`（slot `PluginPackageRef` 同步）；④session-title 三导出删（改 `ctx.sessionTitle.register()` + `executeSessionTitleLlm`）；⑤`webRuntime`→`webStartup` 且拒通配 host；⑥SSH/PTC `launch` 换代（protocol 2）；⑦`TerminalBlockLabels` 新增必需 `commandLine()`；⑧tool presentation 拒 `both`；⑨Python PTC 强制 sandbox；⑩可选包显式 bundle 挂载（装包≠挂载） |
| 断裂面 | 逐提交证据见 `<ws>/mine-dsh-plugins/dsh-docs-deliverables/source-analysis/v0.2.1-alpha.2/`（README/diff/migration 全套）；新缝 +4（workingDirectory/worktrees/translator/cotTranslation）；持久化 +5 同版本承认 |
| 运行时症状 | 旧 prompt 模板残留 `{{cwd}}` 发请求前失败；精确校验 BundleInfo 的测试编译/运行双断；注入 `webRuntime` 的 profile 加载即拒 |
| 检测点代码 | `ctx.get('workingDirectory') !== undefined`（a.2+）；委派返回体 `res.kind === 'activation'` |
| 兜底处方 | 按 `v0.2.1-alpha.2/plugin-migration-guide.md` 十分类逐类过；a.3/a.4/a.5 不回收任何 a.2 处方 |
| 证据 | VERIFIED：source-analysis a.2 目录（tag 探针 + 指南原文） |
| 先例仓 | CCI（prompt 形状）、msg-adjacency（activation 返回体）、任何读过 data.stream/webRuntime 的包 |

### VD-020-021-07 · 0.2.1-alpha.4 宿主 release 刷新语义 + 插件市场进门（症状：升级宿主后插件不更新 / 想要官方市场入口）

| 字段 | 内容 |
|---|---|
| 变化点 | ① client-modules 解析图前先比宿主 release；**来自其它宿主 release 的插件更新不自动应用**，宿主 release 变化时弹重载提示（`a7a40f93d9`/`f52abc04fa`/`7c9e54b3ef`）；② 插件市场族：新缝 `ctx.pluginMarket` + 新槽 `plugins.tab` + 5 新包（Discover 页/索引校验/参考生成器） |
| 断裂面 | 安装原语仍走 plugin manager（a.3 的 `already-installed` 等语义照常）；市场只 fetch/validate 不安装 |
| 运行时症状 | 宿主换代后插件仍旧版且无错（需重载）；自挂市场入口插件与官方页重叠 |
| 检测点代码 | 不适用（版本层行为）；发布说明中告知重载步骤 |
| 兜底处方 | 升级宿主 = 重启/重载两步写进插件 README；市场类插件优先对接 `ctx.pluginMarket` + `plugins.tab` |
| 证据 | VERIFIED：`git log dsh-v0.2.1-alpha.3..dsh-v0.2.1-alpha.4` 锚定 + source-analysis v0.2.1-alpha.4 |
| 先例仓 | dshmarket 类第三方市场页插件 |

### VD-020-021-08 · 0.2.1-rc.2 功能补丁车（症状：模型标签被官方 1017 徽章遮蔽 / web 搜索多了 provider）

| 字段 | 内容 |
|---|---|
| 变化点 | 两新包零契约断裂（当前 master tip `687f282e86`）：① `web/web-deepseek-api`——DeepSeek Search/Fetch API 作为**既有 `ctx.web` 缝 provider** 进门（settings 开关后，`tool-web` 工具名不变；`fda98dadd2` PR #6103）；② `client/ui-deepseek-model-label-1017`——Flash 1017 徽章成 `conversation.input.model.label` 槽**首个官方 occupant**，`replaceRisk: none→shadows-shipped-ui`（`3c937cd0ba`；改 bundled 显示名前案已 revert `32efe36a4e`）；③ +1 同版本承认 deepseek-search-thinking |
| 断裂面 | 闸门/settings 核心/vendor/slot 结构/`types.ts` 零 diff；探针 13 列 rc.1↔rc.2 逐项全等；升级指南 0 篇 |
| 运行时症状 | 同挂 `conversation.input.model.label` 的自定义标签与官方徽章同屏竞争（注入仍生效） |
| 检测点代码 | 不适用（版本层行为）；同槽插件用运行态截图核对 |
| 兜底处方 | peer/engines 写法无需为 rc.2 改动（同三元组，`^0.2.1-alpha.1` 天然命中；枚举直接追加 `0.2.1-rc.2`） |
| 证据 | VERIFIED：tag 探针（`git diff rc.1 rc.2` 逐面）+ slot-catalog occupants diff + capability-seams provider 行 |
| 先例仓 | 自挂模型标签/徽章类插件（tidy-display 族） |

### VD-020-021-09 · 0.2.1-rc.5 reasoning body slot 双轨文本换代（症状：签名块不显示/签名审计不命中/复制得到去签名文本/签名计入字数偏少）

| 字段 | 内容 |
|---|---|
| 变化点 | **`conversation.chat.reasoning.body` slot 的 `ReasoningBodyOwnerProps` 契约换代**（tag `b830ec950f`，PR #7572）：①新增 **必填** `rawText: string`（模型原始输出）；② **`text` 字段目标语义反转**——从"Complete or streaming reasoning text"（旧 raw）变"Reasoning text prepared for display"（实读助手 `reasoningText()`（2026-10-31 重核）仅处理 `<signature>` 签名块：闭合剥体返正文、未闭合/前缀流式态置空（触发 `hidden` 整块不渲染）、非 `<` 前缀原样透传——**多数模型下 text===rawText 无值差**；`**` 仅折叠摘要层清洗不影响 body）；③ `ReasoningContentInput` **不再 `extends ReasoningBodyOwnerProps`**——字段独立化为 `{ text, running, labels? }`（`conversation.chat.reasoning.content` Factory 签名不变）；官方包 `client-ui-cot-translation` 作范例仅改 JSDoc，代码 `props.text` 消费点不动（展示文本翻译方兼容） |
| 断裂面 | API 形状 + 语义双重变化——旧代码 只要读 `text` 且不引用 `rawText` 就 **类型仍通，行为静默漂移**（不报编译错）；曾对 `ReasoningContentInput extends ReasoningBodyOwnerProps` 做泛型约束的 → **类型不通**；严格 props schema（zod strict 类）将因新字段 **reject**。闸门/capability-seams/slot key 集合/settings 核心/vendor/持久化 **零 diff**；升级指南 1 篇（目录 `docs/upgrade-guide/v0.2.1-rc.4/reasoning-body-props/`——按迁移源命名而非目标版本目录） |
| 运行时症状 | 仅当模型输出带 `<signature>` 签名块（DeepSeek 官方 thinking 形态）时分岔：签名体在 `text` 中已被剥/整块隐（字数少计、签名审计不命中、复制缺签名）；其余模型 `text === rawText` 无症状；默认官方 `DefaultReasoningBody` 将处理后的 `text` 传给 Content Factory，行为与旧版一致 |
| 检测点代码 | `grep -R "conversation\.chat\.reasoning\.body" your-plugin/src`——命中即需语义自查；`grep -R "ReasoningContentInput\|ReasoningBodyOwnerProps"` 命中且存在 `extends` 约束 → 需拆开声明 |
| 兜底处方 | ①将 `text` 用于展示（直接渲染 Markdown/DOM） → 零改动；②需要**含签名块的原始全文**（签名审计/字数含签名/原文复制/以 raw 为源二次翻译） → **切 `rawText`**（非签名形态 text===rawText，`**`/`<thinking>` 类正则不受影响，2026-10-31 重核）；③曾依赖 `ReasoningContentInput extends ReasoningBodyOwnerProps` → 拆开显式声明 `{ text, running, labels? }`；④严格 props schema → 将 `rawText` 加入白名单；⑤ peer/engines 写法：同三元组，caret `^0.2.1-alpha.1` 天然命中；枚举式清单必须加 `0.2.1-rc.5` 行否则拒载 |
| 证据 | VERIFIED：`git diff dsh-v0.2.1-rc.4 dsh-v0.2.1-rc.5 -- packages/client/ui-chat/src/client/contract/slots.ts packages/extensions/cordis-client-runner/src/client/slot-catalog.ts packages/experimental/client-ui-cot-translation/src/client/TranslationBody.tsx` + `git show dsh-v0.2.1-rc.5:packages/client/ui-chat/src/client/reasoning-text.ts` + source-analysis/v0.2.1-rc.5/ 四件套 |
| 先例仓 | 自定义推理 renderer（字数统计、原文复制、二次处理、自定义高亮正则、非官方翻译包装） |

---

### VD-020-021-10 · 0.2.2-alpha.3 fs-observation-policy 默认关闭 + apply_patch 进门（症状：write 不再要求先 read / FS_NOT_OBSERVED 消失 / apply_patch 工具突然出现）

| 字段 | 内容 |
|---|---|
| 变化点 | **`fs-observation-policy` 行默认 `disabled: true`**（tag `05b1cae8db`，0.2.2-alpha.3）：①`write` 覆盖不再拒绝未读文件、`edit` 替换不再要求先 read；②`tool-fs` 新增 config 键 `applyPatch: true`（base/sdk/web-standard 默认开启，ptc/cordis 保持关闭）；③模型 guidance 不再引用 observation policy。另伴随 cordis loader 换代（`EntryTree.write()`→`commit(change)`）、`applyEntryPatches` 全返 clone、Include journal 持久化、bundle row 运行态 `disabled:true` 不再落盘 |
| 断裂面 | **行为级而非 API 形状级**：闸门/slot/持久化/settings 核心零 diff，插件装载不受影响；依赖 `FS_NOT_OBSERVED`/`FS_STALE_VERSION` 错误码做分支处理的插件（如自定义工具结果展示/安全审计日志）触发路径消失；插件的 cordis.patch.yml 若按 id override `fs-observation-policy` 行需确认仍生效 |
| 运行时症状 | write/edit 工具调用不再因“未先 read”报错；`apply_patch` 工具出现在模型可用工具列表中。模型 guidance 文案变化（不再提“请先 read 再 write”） |
| 检测点代码 | `grep -R "FS_NOT_OBSERVED\|FS_STALE_VERSION\|fs-observation-policy" your-plugin/src`——命中即需自查是否依赖该拒绝行为；插件 `cordis.patch.yml` 中若有 `- id: fs-observation-policy` 行需确认 `disabled: false` 显式声明 |
| 兆底处方 | ①保留旧 read-before-write 行为：profile `cordis.patch.yml` 加 `- id: fs-observation-policy` + `disabled: false`；②关 apply_patch：`- id: tool-fs` + `config: { applyPatch: false }`；③SDK 插件消费 `onUserQuestion` 返回值需处理 `{ cancelled: true }` 分支；④普通 DSH 插件（非工具拦截型、非 SDK）代码零改动；⑤枚举式清单加 `0.2.2-alpha.3` 行否则拒载，caret `^0.2.2-alpha.1` 天然命中 |
| 证据 | VERIFIED：`git diff --stat dsh-v0.2.2-alpha.2 dsh-v0.2.2-alpha.3 -- docs/capability-seams.md`（+6/−3）+ `git show dsh-v0.2.2-alpha.3:packages/bundle/base/cordis.patch.yml`（disabled:true + applyPatch:false）+ `docs/upgrade-guide/v0.2.2-alpha.2/fs-observation-policy-default-off/guide.md` + `docs/upgrade-guide/v0.2.2-alpha.2/cordis-loader-entry-trees/guide.md` + source-analysis/v0.2.2-alpha.3/README.md |
| 先例仓 | 工具拦截型插件（perm-gate 类、安全审计类）、自定义工具展示插件（工具结果渲染依赖错误码）、SDK 消费者（union-search、session-steward 若用 SDK 入口） |

---

## §8 0.2.1 → 0.2.2（含线内 alpha.2..rc.5 断代；逐版数据层见 `<ws>/mine-dsh-plugins/dsh-docs-deliverables/source-analysis/v0.2.2-*`）

### VD-021-022-01 · primitives 导出面收缩：`useAnchoredPosition` 移除（症状：`useAnchoredPosition is not a function` / composer 胶囊被错误边界卸载）

| 字段 | 内容 |
|---|---|
| 变化点 | `@deepseek-ai/dsh-client-ui-primitives` 的具名导出 `useAnchoredPosition` 在 **0.2.2-rc.2** 被删（rc.1 仍在）；同批 `useDismissOnOutsidePointer` 与 `Icon*` 系列**保留**。官方指南 `docs/upgrade-guide/v0.2.2-alpha.2/css-anchored-menus/` 要求迁 **CSS Anchor Positioning**（`anchor-name` / `position-anchor` / `anchor()`） |
| 断裂面 | 客户端渲染期才炸（`tsc` 能过是因为 devDeps 里仍装老 primitives）；删除边界 = `rc.2`，**不是指南目录名所示的 alpha.2** |
| 运行时症状 | 「`useAnchoredPosition is not a function`」；使用该 hook 的 dock/菜单被 React 错误边界卸载，页面其余部分正常 |
| 检测点代码 | `grep -R "useAnchoredPosition" src/`；能力探测只许探 W3C 标准能力：`CSS.supports('anchor-name: --probe')`，**禁止**探测包私有导出（会把 peer 门禁永久吞掉） |
| 兜底处方 | 迁 CSS Anchor Positioning + 同时把 peer 翻到 `>=0.2.2-rc.2 <0.3.0-0`（代码与声明成对改）；桌面 Electron ≥44 原生支持，`--profile web` 远程部署态按 `CSS.supports` 留降级分支 |
| 证据 | VERIFIED：`git show dsh-v0.2.2-rc.1:packages/client/ui-primitives/src/index.ts \| grep -c useAnchoredPosition` = 2；同命令 @rc.2 = 0；@alpha.3 = 2。事故链：dsh-live-token-stats 0.4.6（上游 PR #16/#17/#19） |
| 先例仓 | 所有用 `useAnchoredPosition` 做下拉/胶囊定位的 UI 插件 |

### VD-021-022-02 · 新错误码 `CONTENT_REFUSED` + 拒答轮先 yield usage（症状：拒答被当 `MALFORMED_RESPONSE` 重试 / 计费统计突然多出拒答轮）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.2.2-rc.4 起 DeepSeek `stop_reason: "refusal"` 从 `MALFORMED_RESPONSE` 独立成 **`CONTENT_REFUSED`**（无 `retryChoice`，不进默认重试集）；同一车把拒答轮的 usage 从「不产出」改为「**先 yield usage 再 throw**」。该错误码在 0.2.3-alpha.2 保持 |
| 断裂面 | 按错误码做分支的插件：未知 code 走默认分支 → 拒答被当可重试错误；按 usage 累加计费的插件开始统计到拒答轮 |
| 运行时症状 | 拒答轮被自动重试（重复计费/重复日志）；token 统计比旧版多出拒答轮的 usage |
| 检测点代码 | `grep -R "MALFORMED_RESPONSE\|contentFiltered\|stop_reason" src/`——命中即需加 `CONTENT_REFUSED` 分支 |
| 兜底处方 | 错误分类显式加 `CONTENT_REFUSED`（终态、不重试）；usage 累加按事件流而非「成功才统计」 |
| 证据 | VERIFIED：`git show <tag>:packages/llm/llm/src/error.ts \| grep -c CONTENT_REFUSED` = rc.3 **0** / rc.4 **1** / rc.5 1 / 0.2.3-alpha.2 1；指南 `docs/upgrade-guide/v0.2.2-rc.3/deepseek-refusal-code/` |
| 先例仓 | 计费/统计类（live-token-stats 系）、自动重试类包装插件 |

### VD-021-022-03 · 搜索默认值翻转 + `WebSearchRequest.llmProvider`（症状：自调 web 搜索突然走错 provider / 设置页 `config.searchProvider === undefined` 推不出实际 provider）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.2.2-rc.5：base 组合删掉 `searchProvider: deepseek-search-api`，`dsh-web` 改为**按模型路由自动选**——DeepSeek 路由走 `deepseek-official`（服务端搜索，无按次费用、按 token 计费，追加 `web/deepseek-search-llm-request` 事件），其余仍 `deepseek-search-api`；`WebSearchRequest` 新增可选 `llmProvider`（`tool-web` 由 `session.requestContext().provider` 填充，**不传 = 旧行为**）；设置页 `providerLegacy` 8 语改名（旧版→**服务端搜索**）+ 新键 `searchAutoHint` |
| 断裂面 | 行为面（provider 选择）+ 文案面（设置页选项名）；`config.searchProvider === undefined` 不再是「未配置」，而是「自动选」 |
| 运行时症状 | 自调用搜索拿到与服务端搜索不同的 provider/计费口径；用旧文案定位设置项的选择器假阴性 |
| 检测点代码 | `grep -R "searchProvider\|providerLegacy" src/`；需要固定 provider 的调用方显式传 `config.searchProvider` 或 `Request.llmProvider` |
| 兜底处方 | 网关/代理部署要把 Messages Base URL 配好（服务端搜索端点不跟模型 base URL）；按 provider 计费的统计要认新事件 `web/deepseek-search-llm-request` |
| 证据 | VERIFIED：`git show dsh-v0.2.2-rc.4:packages/bundle/base/cordis.patch.yml \| grep -c searchProvider` = 1；@rc.5 = 0；指南 `docs/upgrade-guide/v0.2.2-rc.4/deepseek-search-routing/`（按变更版本命名） |
| 先例仓 | 自带搜索 provider 的插件（union-search 系）、网关类部署、以设置页文案为锚的 e2e |

### VD-021-022-04 · capability-seams rc.2 重排（症状：`officeToPdf` 取不到 / `ctx.deepseekAccount` 从缝变服务 / agent-team 语义收缩）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.2.2-rc.2：`officeToPdf` → **`officeKit`**；新缝 `ctx.mcpManager` 进门；`deepseekAccount` **从 seam 降为 service**；`agent-team` 从 experimental 转 `packages/team` 且**语义收缩**；web provider 去掉 exa/perplexity。line 内 `slot-catalog` / `persistence-catalog` 至 rc.5 零 diff |
| 断裂面 | 按缝名 inject 的插件：名字变即静默取不到（无报错）；把 deepseekAccount 当缝注入的写法要改成服务 |
| 运行时症状 | `ctx.get('officeToPdf')` / `inject: ['officeToPdf']` 返回 undefined；team 类能力面对齐旧语义的调用失败 |
| 检测点代码 | `grep -R "officeToPdf\|deepseekAccount\|agent-team\|exa\|perplexity" src/` |
| 兜底处方 | 改名 + 声明同批改；team 语义按 rc.2 后的公开面重写，不按 experimental 旧行为假设 |
| 证据 | VERIFIED：`git show <tag>:docs/capability-seams.md \| grep -c officeKit` = rc.1 **0** / rc.2 **5**；`ctx.mcpManager` = rc.1 **0** / rc.2 **2** |
| 先例仓 | office 系、MCP 管理面、团队协作面插件 |

### VD-021-022-05 · 桌面启动清扫 `dsh-auth-*` cookie（症状：桌面端登录态每次重启丢失）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.2.2-rc.2 起桌面宿主启动时执行 `removeLegacyHostCookies`，清扫 `dsh-auth-*` 前缀 cookie（431 根因修复）。**归版纠正：在 rc.2，不在 rc.3** |
| 断裂面 | 插件若用 `dsh-auth-*` 前缀存自己的 cookie → 被当遗留清扫 |
| 运行时症状 | 桌面端登录态每次启动消失；web profile 不复现（只 desktop host 执行） |
| 检测点代码 | `grep -R "dsh-auth-" src/`；cookie 前缀换自有命名 |
| 兜底处方 | 避开 `dsh-auth-*` 前缀；或改存 profile 存储面 |
| 证据 | VERIFIED（知识库）：`source-analysis/v0.2.2-rc.2/README.md` §桌面 cookie 431 |
| 先例仓 | 自带登录态的桌面端插件 |

### VD-021-022-06 · 0.2.2 线装载判据零变化 + 枚举需覆盖 rc.1..rc.5（症状：`latest` 换版后枚举式清单拒载）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.2.2 全线 `plugin-compatibility.ts` 同一 blob `2e4ca5736a77`（engines.dsh 时代延续）；`SESSION_FORMAT_VERSION` 恒 4。rc.5 发布次日切 `latest`（此前 `latest` 停 rc.1 三车） |
| 断裂面 | 仅枚举式 `engines.dsh` 清单：缺 `0.2.2-rc.2/rc.3/rc.4/rc.5` 行即拒载；caret `^0.2.2-alpha.1` / 有界 `<0.3.0-0` 天然命中 |
| 运行时症状 | `incompatible with this host` 拒载记录 |
| 检测点代码 | 看拒载记录 `requirements` 键值即知枚举缺口 |
| 兜底处方 | 枚举补行；caret 免动；详见 VD-020-021-01 的判据纪律 |
| 证据 | VERIFIED：`git rev-parse <tag>:packages/boot/app-boot/src/plugin-compatibility.ts` 逐 tag 同 blob；npm dist-tags 实测（知识库 `plugin-framework/v0.2.2-migration.md`） |
| 先例仓 | 全部枚举式 peer 清单仓 |

---

## §9 0.2.2 → 0.2.3（alpha.1 跨线重组车 + alpha.2 运行时统一车；数据层见 `<ws>/mine-dsh-plugins/dsh-docs-deliverables/source-analysis/v0.2.3-alpha.{1,2}`）

### VD-022-023-01 · 宿主 Node 地板抬升（症状：`EBADENGINE` / 宿主装不上 / CI 装依赖失败）

| 字段 | 内容 |
|---|---|
| 变化点 | 根 `engines.node`：`>=24.9.0` → **`^24.22.3 \|\| >=26.13.1`**（0.2.3-alpha.1；官方迁移指南 `docs/upgrade-guide/v0.2.3-alpha.1/node-24-22-3/` 在 alpha.2 落地）。动因 = 首批捆绑 2026-11 undici 安全修复的 Node |
| 断裂面 | 部署/CI 面：npm 安装、源码检出、Python SDK `DSH_RUNTIME_MODE=node` 开发载体。**打包桌面应用与 SDK 捆绑可执行文件自带 24.22.3，不受影响**；插件 `package.json` 无需改声明 |
| 运行时症状 | 安装期 `EBADENGINE`；旧 24.x（<24.22.3）或 26.x（<26.13.1）直接拒装 |
| 检测点代码 | `node --version` 对照 `^24.22.3 \|\| >=26.13.1`；`grep -A2 '"engines"' package.json` |
| 兜底处方 | 升 Node（24.22.3+ 或 26.13.1+）+ CI/容器/自托管钉版同步；`pnpm install` + 启动冒烟 |
| 证据 | VERIFIED：`git show 4b399c39a6d1:package.json \| grep -A2 '"engines"'`；指南 200→201 篇 |
| 先例仓 | 自托管/CI 部署仓（非桌面打包仓） |

### VD-022-023-02 · 包结构 47 处重组（症状：import 宿主内部包路径解析失败 / 依赖 `ui-settings-plugins` 的界面挂不上）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.2.3-alpha.1：新 `connector/` 域 9 包（cli-account/dingtalk/feishu/linear/notion/tencent-docs/tencent-meeting/wecom/upstream-skills）；experimental 五 UI/推荐包转正到 `interaction/`、`client/`、`extensions/`；`credentials/deepseek-account` → `account/{deepseek-account,deepseek-auth}`；新增 `host/authentication-{token,desktop}`；**删除** `session/tool-working-directory`、`client/ui-settings-plugins`、`client/ui-settings-plugin-inventory`（`working-directory` 服务保留） |
| 断裂面 | 只影响 **import 宿主内部包路径**（非公开契约）的插件；走公开缝 `ctx.*` 的零动作 |
| 运行时症状 | 构建期解析失败（`Cannot find module '@deepseek-ai/dsh-...'`）；依赖被删客户端包做挂载点的 UI 面整段不出现 |
| 检测点代码 | `grep -RE "from '@deepseek-ai/dsh-(tools-working-directory\|ui-settings-plugin)" src/`；`pnpm why <pkg>` 查内部包引用 |
| 兜底处方 | 按迁址表改 import（`account/`、`connector/`、`interaction/`、`client/`、`extensions/`）；被删包的界面迁到 `ctx.connectorAccounts` / Plugins 页域 |
| 证据 | VERIFIED：`git ls-tree -d --name-only 4b399c39a6d1:packages/session \| grep -c tool-working-directory` = 0（rc.5 为 1）；`ls packages/connector` = 9 包；`packages/account`、`packages/host` 实测 |
| 先例仓 | 引用宿主内部包做类型/工具复用的重插件 |

### VD-022-023-03 · 持久化五类 event 载荷形状变化（症状：会话恢复器/token 统计器跨版本读空或断言炸）

| 字段 | 内容 |
|---|---|
| 变化点 | `docs/persistence-catalog.md` +473/−203：**五类 event SHA 重算 = 载荷形状变化**——`user/message`、`system/message`、`developer/message`、`agent/inbox/spliced`、`session/title-llm-request`；新增承认 `workspace-root/change`、`action-cards/decision`（log-only）。`SESSION_FORMAT_VERSION` **恒 4**（会话文件框架未换代） |
| 断裂面 | 直接解析会话 JSONL 的工具（恢复器、统计器、导出器）：跨版本数据上**新旧 SHA 行并存于历史会话** |
| 运行时症状 | 新宿主写的行在旧解析器里读空/字段 undefined；`instanceof`/严格 shape 断言失败 |
| 检测点代码 | `grep -R "SESSION_FORMAT_VERSION\|user/message" tools/` + 对真会话文件 `head -1` 看 `type`+hash 双字段 |
| 兜底处方 | 按 SHA 分支处理（或改用官方 `sessionPersistence`/`session-query` 缝，别手解析）；`SESSION_FORMAT_VERSION` 仍 4，别按 4→5 写迁移 |
| 证据 | VERIFIED：`git diff --shortstat dsh-v0.2.2-rc.5 dsh-v0.2.3-alpha.1 -- docs/persistence-catalog.md`（+473/−203）；源码漂移 `packages/core/session/src/types.ts` Sources 行 439/447/470/506 → 446/454/477/513 |
| 先例仓 | 会话恢复/导出/计费统计类工具 |

### VD-022-023-04 · 新槽 `conversation.chat.aside` + keyDomain `reference.addToChat`（症状：想在 transcript 旁挂 Session 级面板却无席位）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.2.3-alpha.1：`slot-catalog.ts` 换 blob（`617b47fe2f29`→`499e54817fd3`）——新槽 **`conversation.chat.aside`**（`single`/`session`，transcript 旁 occupant，发布 `--dsh-chat-aside-gutter` 自定义属性）；context-menu `keyDomain` 新增 `reference.addToChat`（官方 occupant `client-ui-reference`） |
| 断裂面 | 纯加性；`single` 席位先到先得（同槽第二个注册方被拒） |
| 运行时症状 | 旧宿主上注入该槽静默无渲染（旧槽表没有它）；新宿主上席位已被占则注册失败 |
| 检测点代码 | `ctx.slots.register({ name: 'conversation.chat.aside' }, …)`，探测 `ctx.get('slots')` 目录里有无该 key |
| 兜底处方 | 必须 `ctx.slots.inject(...)` 包裹注册（见 family-tab 铁律 3）；跨线兼容用旧席位（如 conversation 头/侧栏）做降级 |
| 证据 | VERIFIED：`grep -n "conversation.chat.aside" packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`（:221 定义、:258 注册示例）+ `reference.addToChat`（:160/:168） |
| 先例仓 | summary/进度/侧栏类 Session 面板插件 |

### VD-022-023-05 · 10 条加性新缝（症状：DeepSeek 认证态各家各写一套 / CLI 账户与上游技能没有统一入口）

| 字段 | 内容 |
|---|---|
| 变化点 | 0.2.3-alpha.1 `docs/capability-seams.md` 重写（+89/−26）：`ctx.deepseekAuth`、`ctx.cliAccounts`、`ctx.connectorAccounts`、`ctx.cuaPrograms`、`ctx.sessionStatus`、`ctx.upstreamSkills`、`ctx.mcpAccounts`、`ctx.mcpClientHost`、`ctx.remoteConnection`、`ctx.connection.authentication`。**全是加性**（未删旧缝） |
| 断裂面 | 无（不用者零动作）；做 DeepSeek 集成的插件可改从 `ctx.deepseekAuth` 统一取「API key 或账号登录」，不再各写一套 |
| 运行时症状 | 无断代症状；误把新缝当既有缝 inject → 老宿主上 `inject` 卡死/启动审计失败 |
| 检测点代码 | `ctx.get('deepseekAuth') !== undefined` 再注册消费者（软依赖用 `ctx.get`，硬依赖才写 `inject`） |
| 兜底处方 | 新缝只用软探测；base 组合默认挂 `deepseek-auth`/`cli-account`/`upstream-skills` |
| 证据 | VERIFIED：`docs/capability-seams.md:766` `ctx.deepseekAuth` 服务行；`git diff --shortstat dsh-v0.2.2-rc.5 dsh-v0.2.3-alpha.1 -- docs/capability-seams.md`（+89/−26） |
| 先例仓 | DeepSeek 集成类、CLI 生态对接类插件 |

### VD-022-023-06 · 0.2.3 装载判据不变 + 枚举需加 alpha 两行（症状：`0.2.3-alpha.x` 宿主上枚举式清单拒载）

| 字段 | 内容 |
|---|---|
| 变化点 | `plugin-compatibility.ts` 在 0.2.2 全线 + 0.2.3 双 alpha = **八 tag 同一 blob `2e4ca5736a77`**；`SESSION_FORMAT_VERSION` 恒 4；`error.ts` 零 diff；alpha.2 = **运行时统一车**（`packages/` 仅 3 文件注释口径 → **插件契约零变化**；但构建/发布工具实质变更，见 VD-022-023-15） |
| 断裂面 | 仅枚举式 `engines.dsh`：**alpha 车同样改变 runtime 字符串，闸门不区分 alpha/rc** → 必须加 `0.2.3-alpha.1`、`0.2.3-alpha.2` 两行；caret `^0.2.2-alpha.1` / `>=0.1.0-rc.8 <0.3.0-0` 天然命中 |
| 运行时症状 | `incompatible with this host` 拒载 |
| 检测点代码 | 拒载记录 `requirements` 里看到 runtime 字符串即知枚举缺口 |
| 兜底处方 | 枚举补两行；上游 `master` tip 与 alpha.2 同 commit（无在研分叉），可照 tag 写清单 |
| 证据 | VERIFIED：`git rev-parse <tag>:packages/boot/app-boot/src/plugin-compatibility.ts` 逐 tag = `2e4ca5736a77`；`git show 4b399c39a6d1:packages/llm/llm/src/error.ts` 与 rc.5 同 blob；alpha.2 ↔ alpha.1 仅 3 个 packages 文件且全为 v8-ignore 注释 |
| 先例仓 | 全部枚举式 peer 清单仓 |

---

### VD-022-023-07 · 0.2.3-alpha.1 三处断裂面补遗（症状：`ctx.root` 读到 undefined / `rankByName` 变成 undefined / 注入 `settings.plugins.tab` 静默无渲染）

| 字段 | 内容 |
|---|---|
| 变化点 | 本轮人工复核**漏记**、由 `dsh-version-docs-sync` 首跑抓出的三处 alpha.1 变动：①**cordis 根上下文符号化**——`vendor/cordis/src/context.ts` 的 `root: this` 属性改为 `[symbols.root]: this` + `static readonly root: unique symbol`，消费侧写法随之 `ctx.root` → `ctx[Context.root]`（`packages/settings/settings/src/index.ts` 同车改）；②**primitives 导出面换血**——删 `rankByName`，增 `MarqueeText`/`useHoverMarquee`（+3 个类型）；③**槽目录 116 → 131**（+17 / −2）——移除 `settings.plugins.tab`（0.1.2–0.1.6 的 gen-2 设置页注入槽，遗留至此才清）与 `conversation.session.header.actions.subagent.footer`；新增 17 槽（见下表） |
| 断裂面 | ①**真断裂**：读 `ctx.root` 的插件在新宿主拿到 `undefined` 且**不报错**（JS 半静默；TS 半在 `tsc` 期断）。旧写法曾带 `@experimental` 标注，属官方保留降级权的 API，但插件侧必须改。②**真断裂**：`import { rankByName } from '@deepseek-ai/dsh-client-ui-primitives'` 在宿主侧解析为 undefined → 渲染期炸（`tsc` 能过是因为 devDeps 里仍是老 primitives）。③**静默失效**：仍向 `settings.plugins.tab` 注册的 UI 在 0.2.3+ 无宿主消费点（1.7+ 早就不是主路径，此车彻底删除目录条目） |
| 运行时症状 | ①`ctx.root is undefined` / `ctx.root.loader` 抛 `Cannot read properties of undefined` / 权限与 profile 解析类逻辑整体失效；②`rankByName is not a function`，按名字排序的列表渲染崩；③设置页里插件自定义 tab 消失，无任何报错 |
| 检测点代码 | ①`grep -R "ctx\.root\b" src/`——命中即改 `ctx[Context.root]`（`import { Context } from '@deepseek-ai/cordis'`）；有能力的写法是 `const root = ctx[Context?.root ?? 'root']` 探测；②`grep -n "rankByName" <repo>/src packages/*/src`；③`grep -R "settings.plugins.tab" src/` |
| 兜底处方 | ①删 `ctx.root` 依赖，改符号访问，并把宿主上界钉到 `>=0.2.3-alpha.1`（老宿主上 `ctx[Context.root]` 为 undefined，双向不兼容 → 需要版本分支或改用公开缝）；②`rankByName` 若仍需该逻辑，在自己的仓内联拷贝（它是纯函数工具，不是宿主契约的一部分）；`MarqueeText` 属新增能力，可用；③`settings.plugins.tab` → 迁到官方现役设置面（`plugins.tab` / `settings.*`，见 `dsh-plugin-dev` §2），或改用插件自带设置卡 |
| 证据 | VERIFIED（2026-11-27，`git show <tag>:<path>` 逐 tag 实测）：`vendor/cordis/src/context.ts` 的 `[symbols.root]` 在 rc.5 **0 命中** / alpha.1 **2** / alpha.2 **2**；`settings/settings/src/index.ts` 的 `ctx.root` 用法 1→0、`ctx[Context.root]` 0→1；`ui-primitives/src/index.ts` 导出集合 `rankByName` 在 rc.5 有、alpha.2 无，`MarqueeText`/`useHoverMarquee` 反之；`slot-catalog.ts` 的 `key:` 条目 rc.5 **116** → alpha.2 **131** |
| 先例仓 | 任何读 `ctx.root` 做 profile/loader 访问的插件；任何 import primitives 工具函数的 UI 插件；任何仍靠 `settings.plugins.tab` 挂设置页的老插件 |

**新增 17 槽（alpha.1 一次性进目录）**：`conversation.chat.aside`、`conversation.input.model.pane`、`conversation.input.placeholder`、`conversation.session.panel.environment.row`、`conversation.session.panel.indicator`、`conversation.session.panel.section`、`conversation.session.panel.section.actions`、`forge.change-request.card.actions`、`forge.changes.file.menu`、`forge.changes.toolbar`、`forge.diff.comment.actions`、`forge.diff.line.annotation`、`forge.review.conversation`、`settings.notice`、`settings.remoteConnection.content`、`settings.remoteConnection.extensions`、`sidebar.panellist.trailing`。

> 读法：`forge.*` 七槽 = experimental forge 子系统整族进目录；`conversation.session.panel.*` 四槽 = Session 侧栏面板族（与 `conversation.chat.aside` 同一批 UI 面）；`settings.notice` / `settings.remoteConnection.*` = 设置页新分区。**加性为主**，除上面两个移除项外无改名需迁。

---

### VD-022-023-08 · Cordis 4.x 内部 API 换代（症状：`cannot get property "root" without inject` / `Service.config is not defined` / 服务拦截不生效）

| 字段 | 内容 |
|---|---|
| 变化点 | **0.2.3-alpha.1** 起 `vendor/cordis` 换成上游 **Cordis 4.0.0-rc.12**（rc.5=4.1.0 → alpha.2=4.2.0-alpha.1，但源码换代在 alpha.1 已发生）。**七项破坏性变更**：①`ctx.root` 属性删除 → `ctx[Context.root]`（`Context.root` 是类上的 symbol）；②`Service.config` → `Service.metadata`；③`[Service.resolveConfig](base?, head?)` → `[Service.resolveIntercept]()`（无参）；④`Symbol.for('cordis.metadata')` 改键 `symbols.decorator`；⑤`Config.merge` 钩子不再被调用 → 改 `[Service.mergeIntercept](...values)`；⑥对象式 `inject` 声明的元数据降为**最低优先级**（此前高于 `ctx.intercept()`，现在被覆盖）；⑦`ctx.isolate(name)` 不再回落到外层插件注入的同名服务（读取抛 `cannot get property "<name>" without inject`）。附：`ctx.parallel()` 失败抛 `AggregateError`（message 带事件名），未激活即被 dispose 的 fiber 收敛到 `FiberState.DISPOSED` |
| 断裂面 | **宿主内部 API 级**。闸门不换挡（blob `2e4ca5736a77` 照旧）→ 闸门**不会**拦下这类插件，装载成功、运行期才炸。TypeScript 侧 `ctx.root`/`Service.config`/`Service.resolveConfig` 编译即断；纯 JS 侧静默拿 `undefined` |
| 运行时症状 | `cannot get property "root" without inject`；`ctx.root` 为 undefined → `ctx.root.loader` 抛 `Cannot read properties of undefined`；自定义 Service 的拦截配置读不到（`Service.config` undefined）；`inject` 与 `ctx.intercept()` 优先级反转导致**注入值被静默覆盖**；`isolate` 作用域内服务解析失败 |
| 检测点代码 | `grep -rn "ctx\.root\b" src/`、`grep -rn "Service\.config\b\|resolveConfig\|Symbol\.for('cordis.metadata')" src/`。JS 无 import 时可 `ctx[Symbol.for('cordis.root')]` |
| 兜底处方 | ①改 `ctx[Context.root]`（`import { Context } from '@deepseek-ai/cordis'` 作为值导入）；②Service 子类把 `declare [Service.config]` → `declare [Service.metadata]`、`[Service.resolveConfig]()` → `[Service.resolveIntercept]()`，base/head 参数改为在 `inject` 声明 base + `ctx.intercept()` 加覆盖；③`symbols.metadata` → `symbols.decorator`；④`Config.merge` 移到 `[Service.mergeIntercept]`；⑤依赖 `inject` 压过 `ctx.intercept()` 的地方改为在该插件 ctx 上显式 `ctx.intercept()`；⑥`isolate(name)` 内需要外层服务就在隔离上下文里自行提供。**这一整套需要版本分支**（老宿主没有符号键），或者直接把上界钉到 `<0.2.3-alpha.1` 走双版本包 |
| 证据 | VERIFIED：`git grep -c` 逐 tag 实测（rc.5 / α.1）——`symbols.root`: 0→3；`Service.config`: 1→0；`Service.metadata`: 0→1；`Service.resolveConfig`: 1→0；`Service.resolveIntercept`: 0→2；`mergeIntercept`: 0→5；`symbols.decorator`: 0→1。服务类符号定义见 `vendor/cordis/src/service.ts:26,28,86,99`；AggregateError 见 `vendor/cordis/src/events.ts:199`。官方指南 `docs/upgrade-guide/v0.2.2-rc.2/cordis-root-and-intercept-metadata/`（**目录名 ≠ 落地版本**，落地在 alpha.1） |
| 先例仓 | 任何读 `ctx.root` 的插件（rc.5 时 17 个宿主包用它，alpha.2 只剩 `extensions/cordis-host-runner`）；任何自定义 `Service` 子类并声明 intercept 类型的插件；任何用 `@Inject()` 装饰器的插件 |

### VD-022-023-09 · 包导出面清理（症状：`Cannot find module '@deepseek-ai/dsh-llm/brand'` / `rankByName is not a function` / `popupSelect` 的 `searchMode` 无效）

| 字段 | 内容 |
|---|---|
| 变化点 | **0.2.3-alpha.1** 删除**七个**包子路径：`dsh-{commands,browser-use,computer-use,jobs,llm}/brand`、`dsh-tools/presentation`、`dsh-file-reference-local/search`。标识（branded）类型的**类型**导入迁到同包 `/types`；运行时构造器 `commands`/`jobs`/`llm` 可从包根导入，browser/computer 的 provider 名构造器改为 `brandString<ProviderName>(value)`（需直接依赖 `@deepseek-ai/dsh-brand`）。同时 `ui-primitives` 不再导出 `rankByName`（相关逻辑迁 `shared-search-filter`），`popupSelect` 命令不再接受 `searchMode` |
| 断裂面 | 构建期解析失败（子路径消失）/ 运行期 `undefined`（具名导出消失）。`tsc` 能过是因为 devDeps 仍是老包 |
| 运行时症状 | `Cannot find module '@deepseek-ai/dsh-xxx/brand'`；`rankByName is not a function`；`popupSelect({ searchMode })` 静默忽略 |
| 检测点代码 | `grep -rn "dsh-\(commands\|browser-use\|computer-use\|jobs\|llm\)/brand\|dsh-tools/presentation\|file-reference-local/search\|rankByName\|searchMode" src/` |
| 兜底处方 | 按表迁址：`/brand` → `/types`（**只能 `import type`**，`/types` 不含运行时值）；构造器按上面三类分别取；`rankByName` 需要在仓内内联（纯函数工具，不是契约） |
| 证据 | VERIFIED：alpha.2 对七个旧子路径的引用文件数全为 **0**；`grep -c rankByName ui-primitives/src/index.ts` rc.5=有 / alpha.2=0。官方指南 `v0.2.2-rc.1|rc.2/package-export-cleanup/`、`v0.2.2-rc.2/shared-search-filter/`（同 VD-022-023-07 的 `rankByName` 条，本卡给完整替代表） |
| 先例仓 | 引用宿主包具名导出做类型约束或工具复用的插件 |

### VD-022-023-10 · 客户端 UI 面重组（症状：设置页自带 tab 消失 / 会话头部按钮不见了 / CSS 选择器全失效 / HMR 事件流 404）

| 字段 | 内容 |
|---|---|
| 变化点 | **0.2.3-alpha.1** 一批客户端面变化：①**`settings.plugins.tab` 槽 + `dsh-client-ui-settings-plugins` + `dsh-client-ui-settings-plugin-inventory` 两个包删除**（Settings→内置插件页取消，Settings→插件 改开 Plugins 页；`settings.section` 条目仍进 Settings，且在 Plugins 页对应 bundle 行/页也出现）；②`session-status` 的 `useSessionStatus` 等迁到 `dsh-client-ui-session-status`；③jobs/subagents/forge change-requests 从 **Session 头部与右侧栏迁到 session panel 席位**；④渲染 Conversation 的客户端插件需以 **conversation facet** 保留；⑤**客户端 CSS Modules 类名换代**：`_<local>_<hash>` → `<hash>_<local>`；`style[data-plugin-css]` → `style[data-plugin][data-path]`；⑥bundle 注册可带 `meta.stylesheets`（按包内路径为键、`text(context)` 描述符），factory **不再自己插 `<style>`**；静态库多一个 `__$dsh_client_module_manifest` 导出；⑦`dsh-client-hmr` 删除 `GET /plugins/events` 与 `EVENTS_ENDPOINT` |
| 断裂面 | 槽/包删除 = **静默无渲染**（最阴）；CSS 类名与属性换代 = 以选择器为锚的 e2e/用户脚本**全假阴性**；factory 仍手插 `<style>` 在新 preset 下会与 renderer 抢 DOM（旧 preset 的 style 也不会被 Modules 移除，禁用/热替换后样式残留到刷新） |
| 运行时症状 | 设置页自定义 tab 整段消失不报错；会话头部/右侧栏的业务入口消失；`[class*="_header_"]` 一类选择器匹配不到；`style[data-plugin-css]` 查不到节点 |
| 检测点代码 | `grep -rn "settings\.plugins\.tab\|ui-settings-plugins\|ui-settings-plugin-inventory\|data-plugin-css\|class\*="_" src/ tests/`；`grep -rn "plugins/events\|EVENTS_ENDPOINT" src/` |
| 兜底处方 | ①`settings.plugins.tab` 贡献迁到 `settings.section` 页或 Plugins 页槽（如 `plugins.bundle.config`）；`settings.section` 页若需离开 Settings（如启动 Session 后）要自己 navigate（在 Plugins 页上 `close()` 只回上一视图）；②选择器改用 `data-*` 属性或可访问角色；③用匹配的 `clientBundle` preset 重建 bundle，样式交给 renderer（`context.asset()` 解析资源），并把 `engines.dsh` 下界设到本版本 |
| 证据 | VERIFIED：槽目录 `key:` 条目 rc.5=116 / alpha.2=131（`settings.plugins.tab` 在 rc.5 有、alpha.2 无）；`git grep -c data-plugin-css packages/client` rc.5=4 → alpha.2=**0**，`data-path` alpha.2=**53**；renderer 属性写入见 `packages/client/ui-renderer/src/client/styles/document-styles.ts:168`，契约说明见该包 README:52。指南 `v0.2.2-rc.2/client-module-metadata|session-status-package`、`v0.2.2-rc.3/settings-section-plugins-page|session-panel-entries|session-retain-conversation-facet|client-hmr-plugin-events-stream` |
| 先例仓 | 任何在设置页挂自定义 tab 的插件；任何用 CSS Modules 类名或 `data-plugin-css` 做选择器的插件/e2e；依赖 HMR 事件流的开发工具 |

### VD-022-023-11 · 模型工具面换代（症状：模型调 `working_directory` 报 unknown tool / `create_worktree` 消失 / `list_agents` 返回值形状变了）

| 字段 | 内容 |
|---|---|
| 变化点 | **0.2.3-alpha.1**：①**`working_directory` 工具与其包 `dsh-tool-working-directory` 删除**，`dsh-base`/`dsh-sdk-minimal` 不再挂该行；②subagent 与 `subagent_oar` 的 **`cwd` 参数删除**（子代理在调用方 workspace 启动）；③新增 **`exit_worktree()`**，`create_worktree` 工具删除 → **`enter_worktree({name})` 兼任创建与进入**；④`cordis_inspect` 合并 `cordis_inspect_list`/`cordis_inspect_query`；⑤`list_agents` 返回 **`{capacity, agents}`** 而非裸数组；⑥`office-docx/pptx/xlsx` 三 skill 删除 → 单个 `office`；⑦`ctx.sessionQuery.inspectSession` 删除；⑧Session 目录只能经 Host 操作变更（`enter_worktree`/`exit_worktree`/forge 面板/SDK `setWorkingDirectory`），每次记为 `workspace-root/change` 事件 |
| 断裂面 | 行为级 + API 级混合：**prompt / skill / 评测集里提到这些工具或参数的全部对不上**；profile/patch 里仍写 `tool-working-directory` 行会在加载期报 `patch: entry not found`；解析 `workspace-root/change` 的工具是新事件 |
| 运行时症状 | 模型调用旧工具名得到 `unknown tool "working_directory"`；`create_worktree` 不存在；按裸数组消费 `list_agents` 的代码 `agents.length` 为 undefined |
| 检测点代码 | `grep -rn "working_directory\|create_worktree\|cordis_inspect_list\|cordis_inspect_query\|inspectSession\|tool-working-directory" src/ prompts/ skills/` |
| 兜底处方 | ①prompt/skill 里把 `working_directory({cd})` 换成会话目录相对/绝对路径 + `bash`/`pwsh` 的 `workdir`；读目录用 user context 的 `Current working directory:` 行；②删掉 profile/patch 里的 `tool-working-directory` 行与依赖；③`create_worktree` → `enter_worktree({name})`，离开用 `exit_worktree()`；④`cwd` 参数移除，子目录写进任务描述（Host 自己要换启动目录用 `ctx.subagents.start({cwd})`）；⑤`list_agents` 消费改 `result.agents` |
| 证据 | VERIFIED：`git grep -c` 逐 tag（rc.5 / α.1）——`working_directory`: 31→6（**残留 6 处全是 `hooks-claude-code`/`hooks-codex` 的 bridge 测试**，回放历史会话用，非模型面）；`create_worktree`: 23→**0**；`exit_worktree`: 0→16；`cordis_inspect_list`: 18→9；`inspectSession`: 17→9；`office-docx`: 46→2。指南 `v0.2.2-rc.3/working-directory-tool-removed|create-worktree-tool-merged|cordis-inspect-tool`、`v0.2.2-rc.5/list-agents-capacity|office-single-skill|session-query-inspect-session-removed|compaction-summary-preview` |
| ⚠ 精度说明 | **别读成「模型不能改会话目录了」**。删掉的只是**任意 `cd`**（`working_directory({cd})` 可跳到任何存在的目录）。模型**仍能**改目录，但只剩 worktree 受限路径：`enter_worktree({name})`/`exit_worktree()`——它们**仍是模型工具**（`docs/tool-catalog.md` 工具包行 `experimental-tool-worktree`），只是走宿主 worktree 池、从钉住的本地 commit 建分支、在既有写权限内、且每次记 `workspace-root/change` 事件。任意 `cd` 是作用域逃逸面（能跳到 `C:\Windows` 之类），删它才是重点。<br>`working-directory` **服务本身保留**（`packages/session/working-directory`，提供 `working-directory/access` waterfall 事件与 `WorkingDirectoryService`）；Host/SDK 仍可 `setWorkingDirectory` 到任意目录。 |
| 先例仓 | 带自定义 prompt/技能说明的插件；编排 subagent 的插件；依赖 `create_worktree`/`working_directory` 的自动化脚本 |

### VD-022-023-12 · 认证与连接默认收紧（症状：Web 路由突然 401 / DeepSeek 请求失败要求装新插件）

| 字段 | 内容 |
|---|---|
| 变化点 | **0.2.3-alpha.1**：①**WebServer 路由默认要求认证**（此前默认放行），默认 Token 登录移入 Provider（`connection-page-peer` 指南）；②DeepSeek 模型路由与 web provider **要求新的 `dsh-deepseek-auth` 插件**（`ctx.deepseekAuth` 缝的实体），`llm-deepseek-*` 不再自己取认证态 |
| 断裂面 | 部署/集成面：依赖"内网直连不用认证"的自建部署会 401；直接对接 DeepSeek 的插件若绕过新插件取 key，行为改变 |
| 运行时症状 | 本机/内网访问 webserver 路由返回 401；DeepSeek 模型调用报缺少认证提供方 |
| 检测点代码 | `grep -rn "dsh-deepseek-auth\|deepseekAuth\|token\b" src/`；部署面查 profile 是否挂 `deepseek-auth` 行 |
| 兜底处方 | 自建部署显式配置认证或调整路由策略；DeepSeek 集成改从 `ctx.deepseekAuth` 取认证（base 组合默认挂载） |
| 证据 | VERIFIED（按指南 + 缝表）：`docs/capability-seams.md:766` 有 `ctx.deepseekAuth` 服务行（alpha.2）；指南 `v0.2.2-rc.2/connection-page-peer`、`v0.2.2-rc.3/deepseek-request-auth`。⚠ 路由默认值的**具体配置键未逐行核**，引用时按「默认收紧」表述 |
| 先例仓 | 自托管部署；DeepSeek 集成类插件 |

### VD-022-023-13 · PTC 执行面换代（症状：自定义 PTC bootstrap 报协议版本 / Python PTC 导入失败 / Node PTC 执行模型变了）

| 字段 | 内容 |
|---|---|
| 变化点 | **0.2.3-alpha.1**：①PTC bootstrap **协议升到 v3**（自定义 bootstrap 必须改）；②**Python PTC 运行时整族删除**（包、外部 provider、SDK renderer、Python 专用绑定 API）；③Node PTC 默认 **persistent-in-memory + scoped REPL**（除非 `replScoped: false`）；④PTC 展示输出溢出改为**截断但继续执行**；⑤TS PTC 通过 `inspect` 展示选中值并返回有序文本+图像；⑥MCP 图像块以 attachment 引用传进 PTC 程序（`Image` 值） |
| 断裂面 | 只有做 PTC 的插件相关；闸门不拦 |
| 运行时症状 | 自定义 bootstrap 版本不匹配；`@deepseek-ai/dsh-ptc-runtime-python*` 导入失败；原先按 per-call 函数执行假设写的 PTC 代码状态残留 |
| 检测点代码 | `grep -rn "ptc-runtime-python\|protocolVersion\|replScoped" src/` |
| 兜底处方 | bootstrap 按 v3 改写；Python PTC 使用者迁回 TypeScript PTC 或自管运行时；scoped REPL 行为差异按 `replScoped` 显式选择 |
| 证据 | VERIFIED：`packages/experimental/ptc-runtime-python` 在 alpha.2 不存在（rc.5 有）；指南 `v0.2.2-rc.1/ptc-bootstrap-protocol|ptc-inspect-output|ptc-scoped-repl-default`、`v0.2.2-rc.2/python-ptc-removal`、`v0.2.2-rc.3/ptc-mcp-image-values|ptc-output-limit`、`v0.2.2-rc.5/ptc-default-scoped-repl` |
| 先例仓 | 做 PTC / 代码执行类集成的插件 |

### VD-022-023-14 · 错误模型体系化：`SkillError` + 工具错误码（症状：`instanceof TypeError` 分支失效 / 工具失败读不到错误码）

| 字段 | 内容 |
|---|---|
| 变化点 | **0.2.3-alpha.1**：①`ctx.skills` 的所有 provider 校验失败从 `TypeError`/`Error` 改为 **`SkillError` + 错误码 `SKILL_INVALID_DEFINITION`**，并新增 `src/error.ts`，`SkillError`/`SkillErrorCode` 成为包具名导出；②实验性/钩子插件工具失败记录错误码（`NativeError`/`OarFailure`/`Sta…`）；③`bash`/`pwsh` 对未宣告的 `sandbox_permissions` 与 `run_in_background` 报 `ToolArgsError`；④本地 HTTP fetch 传输失败抛分类化的 **`WEB_FETCH_*`** 码（不再 `WEB_PROVIDER_*`） |
| 断裂面 | **按错误类型/错误码分类的插件**：`catch (e) { if (e instanceof TypeError) … }` 静默走 else；按旧码前缀匹配的分类逻辑失配 |
| 运行时症状 | 技能 provider 校验错误不再被识别为"类型错误"分支；工具失败分类统计漏计；web fetch 错误分类表对不上 |
| 检测点代码 | `grep -rn "instanceof TypeError\|WEB_PROVIDER_\|SkillError\|SKILL_INVALID_DEFINITION" src/` |
| 兜底处方 | 分类改 `e instanceof SkillError` 或 `e.code === 'SKILL_INVALID_DEFINITION'`（**本知识库自己是 skill provider 插件，属这一类**，见下）；web 错误按 `WEB_FETCH_*` 前缀分支，或同时兼容新旧前缀 |
| 证据 | VERIFIED：`git grep -c SkillError`（rc.5 / α.1）7→**64**；`SKILL_INVALID_DEFINITION` 0→**32**；`packages/skill/skill/src/error.ts` 为 alpha.2 新增文件。指南 `v0.2.2-rc.1/web-fetch-transport-error-codes`、`v0.2.2-rc.2/experimental-tool-error-codes|shell-fs-tool-error-codes` |
| 先例仓 | **`dsh-docs-deliverables-skill` 本身**（用 `ctx.skills.registerProvider` 供技能）；任何 skill provider 插件；任何按工具错误码分类的观测插件 |

---

### VD-022-023-15 · alpha.1 → alpha.2「运行时统一车」（症状：桌面/Python SDK 装出来的 Node 与 npm 装的不同 / CI 重闸误触发删掉待测产物）

| 字段 | 内容 |
|---|---|
| 变化点 | **0.2.3-alpha.2**（同日双车，距 alpha.1 约 6 小时）唯一实质主题 = **把所有分发载体钉到同一个精确 Node release（24.22.3）**：①`scripts/primary-runtime/lock.json` `nodeVersion` 24.21.0 → **24.22.3**（5 平台 sha256 全换）；②`pnpm-workspace.yaml` `electron@44.7.0` → **44.11.5** + `node-addon-require-builtin@0.1.9` → `0.1.10`（Electron 换代改了 Node/V8 fingerprint，原生 addon 必须跟版）；③`scripts/build-exe-for-python-sdk.ts` 的 Node 从**自由档位**（只校验 `/^node\d+$/`）改为**钉死 `primaryLock.nodeVersion`**；④`scripts/run-gates.ts` `BUILD_BACKED_NODE_COMPAT_VERSION` 24.9 → **24.22.3**，且重闸开启从「版本号前缀推断」改为**显式 `DSH_NODE_COMPAT_BUILD=1`**（否则主车道跑同版本时会误删待测构建产物 → 直接 throw）；⑤undici 三个大版本全部钉最新安全版（`^6→6.29.1`、`^7→7.30.2`、`^8→8.12.4`，与 Node 24.22.3/26.13.1 内嵌版对齐）；⑥`packages/` 仅 3 文件、全为 v8-ignore 注释口径统一（结论句：**受支持 Node 全部用 v2 私有模块 loader，v1 适配器在支持面上已不可达**） |
| 断裂面 | **插件契约面零变化**（闸门 blob `2e4ca5736a77`、seams、slots、persistence、error 全同）。受影响的是**构建/分发/CI 面**：自建 CI 若照旧按 Node 版本号推断是否跑重闸会失效；依赖「Python SDK exe 内嵌任意 node24」做兼容测试的流程会失败（现在固定 24.22.3）；自建桌面打包的 Electron 版本须与 `verified-versions.json` 对齐 |
| 运行时症状 | 桌面/Python SDK 可执行文件的 Node 与 npm 装的不同（此前 24.21.0 vs 任意 24.x；现在统一 24.22.3）；CI 上 `run-gates` 在非 24.22.3 上抛 `DSH_NODE_COMPAT_BUILD requires Node 24.22.3`；原生 addon 指纹不匹配 |
| 检测点代码 | `node --version`（须 24.22.3+ 或 26.13.1+）；CI 里 `grep -rn "BUILD_BACKED_NODE_COMPAT_VERSION\|DSH_NODE_COMPAT_BUILD" scripts/ .github/`；打包链 `grep -n electron pnpm-workspace.yaml` |
| 兜底处方 | 插件作者**零动作**。自建 CI：把「按版本号决定跑重闸」改成显式传 `DSH_NODE_COMPAT_BUILD=1`；自建 SDK exe 打包：接受固定 Node 24.22.3（不再能指定其它 24.x）；桌面打包：Electron 跟到 44.11.5+ |
| 证据 | VERIFIED（2026-11-27 完整克隆实测）：`git diff --shortstat alpha.1 alpha.2` = **488 / +806 / −707**，排除 `package.json` 后 **75** 实质文件，其中 `packages/` 仅 **3** 个且全为注释；`diff scripts/primary-runtime/lock.json` 24.21.0→24.22.3；`diff pnpm-workspace.yaml` electron 44.7.0→44.11.5、undici 三条新 override；`diff scripts/run-gates.ts` 见 `BUILD_BACKED_NODE_COMPAT_VERSION` 与 `DSH_NODE_COMPAT_BUILD` |
| 先例仓 | 自建 CI/自建打包链的部署仓；用 Python SDK 单文件可执行做分发的集成方 |

**这条卡纠正了一句旧口径**：此前把 alpha.2 记成「packages 3 文件全注释 → 零行为变化」。前半句对，后半句**不对**——`packages/` 确实零行为变化，但**构建/发布工具真的变了**（Python SDK 的 Node 从自由档位变钉死、CI 重闸从推断变显式开关）。方向解读见 `dsh-version-docs-sync/references/alpha1-to-alpha2-and-direction.md`。

---

## 附：症状词 → VD-ID 路由候选表（供 SKILL.md 首屏，症状词做首词）

| 症状词（用户/日志原话形态） | 首选 VD-ID | 备选 |
|---|---|---|
| Failed to load plugins / 载入即抛 | VD-011-012-01 | VD-010-011-02 |
| installSection is not a function | VD-016-017-01 | VD-011-012-01 |
| settings.register is not a function | VD-015-016-05 | — |
| installSettingsSection is not a function | VD-010-011-02 | VD-011-012-01 |
| UI 全无但插件显示已启用 / client 半不执行 | VD-016-017-02 | VD-012-015-04、VD-016-017-11 |
| 设置项没地方填 / 无设置页 | VD-010-011-03 | VD-017-020-02 |
| 设置里找不到卡片 | VD-012-015-03 | VD-016-017-04、VD-015-016-03 |
| 卡片头有、表单空白 | VD-017-020-02 | VD-016-017-04 |
| 老设置值丢失 / 只生效一次 | VD-016-017-05 | — |
| ValidationError: expected string but got [object Object] | VD-012-015-02 | — |
| .volatile is not a function | VD-015-016-04 | VD-016-017-06 |
| 改值不热生效 | VD-016-017-06 | VD-015-016-04 |
| volatile fields require a fixed object path | VD-016-017-06 | — |
| incompatible with this host / 被拒载 | VD-016-017-08 | VD-017-020-04、VD-017-020-05 |
| 老线全部插件同时失效 | VD-017-020-05 | VD-016-017-08 |
| 版本号升了但 bug 还在 | VD-012-015-05 | — |
| 只有英文标题 / 语言包不生效 | VD-016-017-09 | — |
| 1 entry did not activate | VD-016-017-09 | VD-017-020-03 |
| 老会话打不开 / 会话字段读空 | VD-016-017-10 | VD-011-012-02b |
| props.hooks undefined / 拿不到 tabs | VD-017-020-03 | — |
| 包已装但 client 从不加载 | VD-017-020-06 | VD-016-017-02 |
| 找不到 dsh-client-runtime / 包名解析失败 | VD-011-012-02 | VD-011-012-05 |
| 0.2.0 要另写一套适配？ | VD-017-020-01 | VD-017-020-08 |
| 0.1.0 升到 0.1.1 要改什么？ | VD-010-011-01 | — |
| 0.1.2 升到 0.1.5 要改什么？ | VD-012-015-01 | — |
| 按 0.1.6 写 range 打不中 | VD-015-016-01 | VD-017-020-04 |
| 未知席位注册后静默无效果 | VD-015-016-02 | VD-015-016-03、09:106/:218 |
| 桌面端插件管理与 web 不一致 | VD-017-020-07 | — |
| arrowkey / sessions.open 失效 | VD-015-016-06 | — |
| 权限闸门报 not registered | VD-016-017-05 | 10 号:106 `dsh-perm-gate` |
| 0.2.1-alpha.4+ 带 engines.dsh 被拒载 | VD-020-021-01 | VD-016-017-08 |
| 读拒载记录 `peers` 拿不到 / workspace: 在 engines 被拒 | VD-020-021-01 | — |
| JSONL 默认导入炸 / JobId 拼不出 / 子代理配置被拒 | VD-020-021-02 | — |
| 客户端具名符号 import 编译不过 / 旧槽注入静默无渲染 | VD-020-021-03 | — |
| 账号通知元数据读空 / orderId 非 UUID | VD-020-021-04 | — |
| rc.1 与 alpha.5 差异 | VD-020-021-05 | — |
| 模型标签被官方 1017 徽章遮蔽 / rc.2 装载差异 | VD-020-021-08 | — |
| run_in_background 无效 / BundleInfo 断言炸 / {{cwd}} 残留 / webRuntime 失效 | VD-020-021-06 | — |
| 升级宿主后插件不更新 / 官方插件市场 | VD-020-021-07 | VD-020-021-01 |
| 签名块不显示 / 签名审计不命中 / 复制得到去签名文本 / 签名计入字数偏少 | VD-020-021-09 | — |
| write 不再要求先 read / FS_NOT_OBSERVED 消失 / apply_patch 工具突然出现 | VD-020-021-10 | — |
| useAnchoredPosition is not a function / 胶囊被错误边界卸载 | VD-021-022-01 | — |
| 拒答被当 MALFORMED_RESPONSE 重试 / 计费多出拒答轮 | VD-021-022-02 | — |
| 自调搜索走错 provider / searchProvider===undefined 推不出实际 provider | VD-021-022-03 | — |
| officeToPdf 取不到 / deepseekAccount 从缝变服务 / agent-team 语义收缩 | VD-021-022-04 | — |
| 桌面端登录态每次重启丢失 | VD-021-022-05 | — |
| 0.2.2 的 latest 换版后枚举清单拒载 | VD-021-022-06 | VD-020-021-01 |
| EBADENGINE / 宿主装不上 / CI 装依赖失败 | VD-022-023-01 | — |
| import 宿主内部包路径解析失败 / ui-settings-plugins 挂不上 | VD-022-023-02 | — |
| 会话恢复器/token 统计器跨版本读空或断言炸 | VD-022-023-03 | VD-016-017-10 |
| 想挂 transcript 旁 Session 级面板但无席位 | VD-022-023-04 | VD-020-021-03 |
| DeepSeek 认证态各写一套 / CLI 账户与上游技能无统一入口 | VD-022-023-05 | VD-020-021-01 |
| 0.2.3-alpha.x 宿主上枚举式清单拒载 | VD-022-023-06 | VD-020-021-01 |
| ctx.root 读到 undefined / ctx.root.loader 抛错 / 权限与 profile 解析失效 | VD-022-023-07 | — |
| rankByName is not a function（primitives 工具函数消失） | VD-022-023-07 | VD-021-022-01 |
| 设置页插件自定义 tab 消失且无报错（settings.plugins.tab 已删） | VD-022-023-07 | VD-016-017-02 |
| `cannot get property "root" without inject` / `Service.config is not defined` / 注入值被静默覆盖 | VD-022-023-08 | VD-022-023-07 |
| `Cannot find module '@deepseek-ai/dsh-llm/brand'` / `popupSelect` 的 searchMode 无效 | VD-022-023-09 | VD-022-023-07 |
| CSS 选择器全失效（`_header_` 类名）/ `style[data-plugin-css]` 查不到 / HMR 事件流 404 | VD-022-023-10 | VD-022-023-07 |
| 模型调 `working_directory` 报 unknown tool / `create_worktree` 消失 / `list_agents` 形状变了 | VD-022-023-11 | — |
| Web 路由突然 401 / DeepSeek 请求要求装新插件 | VD-022-023-12 | — |
| 自定义 PTC bootstrap 协议不匹配 / Python PTC 导入失败 | VD-022-023-13 | — |
| `instanceof TypeError` 分支失效 / 工具失败读不到错误码 | VD-022-023-14 | — |
| 桌面/Python SDK 装出来的 Node 与 npm 装的不同 / CI 重闸误删待测产物 | VD-022-023-15 | VD-022-023-01 |

---

## 附：卡片总数与等级统计

| 分节 | 卡数 | VERIFIED | FARM | PENDING | UNVERIFIED |
|---|---|---|---|---|---|
| §1 0.1.0→0.1.1 | 3 | 2 | 1 | 0 | 0 |
| §2 0.1.1→0.1.2 | 5 | 5 | 0 | 0 | 0 |
| §3 0.1.2→0.1.5 | 5 | 5 | 0 | 0 | 0 |
| §4 0.1.5→0.1.6 | 6 | 5 | 0 | 1 | 0 |
| §5 0.1.6→0.1.7 | 10 | 9 | 0 | 1 | 0 |
| §6 0.1.7→0.2.0 | 8 | 5 | 1 | 2 | 0 |
| §7 0.2.0→0.2.1（含线内断代） | 10 | 10 | 0 | 0 | 0 |
| §8 0.2.1→0.2.2（含线内断代） | 6 | 6 | 0 | 0 | 0 |
| §9 0.2.2→0.2.3（alpha.1 重组 + alpha.2 运行时统一 + 补遗 + 指南归并） | 15 | 15 | 0 | 0 | 0 |
| **合计** | **68** | **62** | **2** | **4** | **0** |

> 说明：VD-016-017-07（bind 面 `update`→`mutate`/+`dispose`）已并入 VD-016-017-03 的迁移公式条目；VD-011-012-02b 为补号卡。
> 等级取卡内**最高可用级**（同卡内若部分 PENDING 已在字段栏注明，不因局部待证降级）。

---

## 附：未能裁决的矛盾清单（10 条，供后续定谳）

| # | 矛盾 | 两侧证据 | 本台账处置 |
|---|---|---|---|
| 1 | 10 号:50「`data-plugin-config` 为 0.2.0 独有、0.1.7 没有」 vs 源码有 | 文档 10:50 ↔ AUX `PluginManagerPage.tsx:449/:494` + 探针 0.1.6-alpha.2 起=2 | 以源码为准；文档标 SUPERSEDED（VD-017-020-08、D §3） |
| 2 | 「0.1.0/0.1.1 壳无设置页、`settings.*` 槽休眠」无法源码级证 | 10:47-48/§4 ↔ 探针无法判 DOM 渲染（`SettingsPage` 字符串 0 命中不构成判据） | 保留 FARM + 假满足警示（VD-010-011-03、B `host_settings_page`） |
| 3 | `inject: []` = 不编组（两说并存） | 10:169-179 / 11 A5:35-39 / V2 `mjs:8,:61` ↔ MAIN `manifest.ts:161-181` + `index.ts:841-851` + `compose():758-768` 无非空过滤 | 两说并列不裁决；V2 降为高危而非 runtime 阻断（VD-017-020-06、C V2） |
| 4 | `snapshotEvents` 归因 0.15 vs 0.1.2 | version-distribution §2.4:84 ↔ 探针 0.1.2-rc.1 已 167 文件 | 归因改 0.1.1→0.1.2（VD-011-012-02b、D §7 SUPERSEDED） |
| 5 | 「0.1.6」被当单一体 | migration §7.2/§7.7 以 0.1.6-alpha.1 为样本 ↔ 探针：alpha.2 已有 `plugins.row.config`=12、`data-plugin-config`=2 | 线内断代入卡（VD-015-016-01/:02）；引用 0.1.6 结论必须指定 alpha 号 |
| 6 | `settings.plugin.item` 塌缩点：0.1.7（文档） vs 0.1.6-alpha.2（探针）；且计数 12 vs 13 | migration:345（12/12/1） ↔ 探针 13/13/**1** | 以探针为断代点，计数差记为扫描口径差（VD-015-016-03） |
| 7 | `plugins.item` kind 不兼容平移 | 新线 `list`（AUX slot-contract:88） ↔ 老线 `keyed`+key=NS（OLD:164/:167-192） | 定为「不可平移的老线契约」（VD-011-012-03 vs VD-016-017-04） |
| 8 | `.volatile()`「0.1.6 调用即抛」 | 定谳事实 3（保留原断言） ↔ 探针源码级可证无该方法；migration:542 反证 feature-detect 可跨线 | VERIFIED(源码级) + 装机运行时 PENDING；限定「仅无条件链式才成立」（VD-015-016-04） |
| 9 | engines=加载器预检闸门（静默禁用） | INDEX §C:43-44、09 §1.3:59-61、rollout:22、version-dist F1 ↔ 定谳事实 1 + `plugin-compatibility.ts:61-88` + AUX README:52 + migration:415/:417 | D 标 SUPERSEDED、C 降为元数据卫生（不参与 runtime 分级）。**⚠ 2026-10-17 再翻案：≥0.2.1-alpha.4 宿主确实读 `engines.dsh` 且单独裁决（VD-020-021-01）——定谳事实 1 仅对 ≤0.2.1-alpha.3 成立，旧文档的「engines 有用」在新时代部分复活** |
| 10 | 命名 `bindInjectHooks` 源码 0 命中；11 号 A6 存在同日自勘误链 | 11:55、12:54 ↔ MAIN `packages/` 全量 grep 0 命中；真实锚为 renderer.ts:42-44 + index.ts:563-564/:584-591 | 机制 CONFIRMED、命名 UNVERIFIED；契约文本以 12 号 v1.0 为准（VD-017-020-03、D §4/§5） |
