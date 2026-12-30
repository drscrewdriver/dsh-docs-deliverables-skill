# 设置面接线与样式自查 — settings-surface-wiring

> 溯源｜2026-11-26 立。核验宿主基准：桌面 `app.asar` @0.2.x（asar 头 offset=16、JSON 从 16 开始、数据区 = `16 + (headerSize - 8)`）。
> 起源：`dsh-manage-session` 2.0.26 的四类实机故障（列数切换不生效 / 家族 tab 开关不接线 / star 行退化 / 设置卡样式错乱）。
> 三态断言台账见本文 §8；锚点唯一闸 `maintenance/skill-anchor-map.yaml`。

## 0. 结论速览（新插件开工前必背）

| # | 铁律 | 违反后的症状 |
|---|---|---|
| 1 | `writable: false` 只能来自**真实读取**，绝不能硬编码兜底 | 开关全禁 + 「只读挂载」文案误报，用户以为宿主坏了 |
| 2 | 设置卡的所有控件状态必须由**同一份快照**驱动，且快照要**订阅**变化 | 拨了开关 / 点了分段钮，界面与行为都不跟 |
| 3 | 分段钮、开关这类控件的类名**必须在样式串里有定义** | 控件渲染成裸 `<button>`，视觉全烂，typecheck/build/单测全绿 |
| 4 | 一次性 fetch 读设置 = 快照，永不刷新 | 设置写成功了，面板仍按旧值渲染 |
| 5 | 任何「用户点过就永久隐藏」的 localStorage 键，语义改动时必须**升版键名** | 修好的按钮对老用户永久失效，且极难复现 |

**这五条没有一条能被 tsc / vitest / build 抓到。** §6 给了三道可执行闸。

## 1. 设置数据面：三代 waist 与「可写」的真值来源

三代 waist 的注册 API 分派见 `three-generation-settings-waist.md` §1，本文不重复。本文只讲**拿到值之后怎么写**——这是最多插件翻车的地方。

### 1.1 宿主的 writable 恒为 true（硬证据）

宿主 `@deepseek-ai/dsh-settings/src/index.ts`：

```ts
/** Whether the active profile accepts form edits. */
get writable(): boolean { return true }
```

⇒ **宿主不存在「只读模式」**。任何 `writable: false` 都是插件自己产生的。

`describe()` 返回的每一行：

| 字段 | 含义 |
|---|---|
| `ns` | **等于 profile entry id**（`entry.options.id`），不是插件自定的命名空间 |
| `schema` | 该 entry 的 volatile 子 schema |
| `revision` | 该 ns 的写版本号 |
| `value` / `base` / `user` | 生效值 / 继承层值 / 用户覆写层值 |

只有**同时满足**「entry 处于 ACTIVE fiber」+「schema 里有 volatile 字段」的 entry 才会出现在 describe 里。`volatileForm(schema) === undefined` 的 entry 直接返回 `[]`，**不报错、不出现**——这是「设置卡永远 loading / unavailable」的头号原因。

### 1.2 客户端的 namespace 就是 entry id（硬证据）

`dsh-client-ui-settings/src/client/config-form.ts`：

```ts
get<T>(entryId: string): ConfigForm<T> {
  const existing = this.forms.get(entryId)
  if (existing !== undefined) return existing
  const form = new ConfigFormController<T>(
    this.owner, { namespace: entryId }, this.mirror, this.schema,
  )
  ...
}
```

`derive()` 的两条独立判据：

```ts
const { writable } = mirrored.view          // ← 宿主值，恒 true
const view = mirrored.view.namespaces.find(c => c.ns === this.spec.namespace)
if (view === undefined) {
  draft.status = 'unavailable'              // ← 该 ns 不在 describe 文档里
  draft.writable = writable
  return
}
```

⇒ **两种失败要分清**：

| 现象 | 含义 | 修法 |
|---|---|---|
| `status === 'unavailable'` | entry id 不匹配 / entry 不是 ACTIVE / schema 无 volatile 字段 | 对齐 entry id、给字段加 `.volatile()` |
| `status === 'ready' && writable === false` | 只可能来自你自己的兜底分支 | 见 §1.3 |

### 1.3 绝对不要写这种兜底（反面教材）

```ts
// ⛔ 事故源：manage-session src/index.ts L943
if (method === 'settings-describe') {
  const state = runtime.settingsBridge
  if (state !== undefined && state.bridge !== undefined) return settingsDescribe(state)
  // modern 宿主：运行时配置只读投影
  return { ok: true, namespaces: configSnapshotProjection(config), writable: false, revision: 0 }
  //                                                                  ^^^^^^^^^^^^^^^
}
```

这段的本意是「桥没咬合时给个只读兜底」，实际后果：**宿主完全可写，但插件告诉 UI 是只读，卡上所有控件 disable，还渲染一句「当前会话无法修改设置（只读挂载）」。**

正确做法（二选一，按宿主线分派）：

```ts
// 方案 A（推荐）：直连宿主 settings 服务，不自己搭桥
//   咬合条件用「能力探测」而不是某个特定方法名
const canRead  = typeof settings.describe === 'function'
const canWrite = typeof settings.update === 'function' || typeof settings.mutate === 'function'
if (canRead) {
  const row = settings.describe().find(r => r.ns === ENTRY_ID)
  // row.value 就是完整生效值
}
if (canWrite) {
  // ⚠ 不传 expectedRevision：宿主 write() 在 expected === undefined 时跳过 revision 比对
  await settings.update(ENTRY_ID, { columns: 4 })
}
```

```ts
// 方案 B：确实要保留自家桥（老宿主兼容），咬合条件必须拆成「能读 / 能写」
const readable = typeof settings.describe === 'function' || typeof settings.get === 'function'
const writable = typeof settings.update === 'function' || typeof settings.mutate === 'function'
if (!readable && !writable) return state        // 真·不可用，此时才允许报只读
```

**铁律补充**：真的不可用时，文案必须是「本宿主未提供设置服务」而**不是**「只读挂载」——后者会让用户和后续排查者都走错方向（本仓上一轮排查就为此浪费了一整轮）。

### 1.4 expectedRevision 什么时候传

宿主 `write()`：

```ts
if (expected !== undefined && descriptor.revision !== expected) {
  throw new SettingsConflictError(ns, expected, descriptor.revision)
}
```

| 场景 | 传不传 | 理由 |
|---|---|---|
| 面板上的开关 / 分段钮 | **不传** | 面板可能停留很久，revision 早过期；不传则宿主跳过比对，永远成功 |
| 表单整体保存（乐观锁语义） | 传 | 要检测「别人改过了」 |
| 批量变更（多个字段一次写） | 传 `mutate` 的固定 revision | 让整批原子成立或整批失败 |

### 1.5 写入路径三选一（按宿主能力）

```ts
// ① 合并写（首选）：只覆盖给出的字段
await settings.update(ns, patch)

// ② 整段替换：先 unset 所有 live 字段，再 set 给出的字段
await settings.replace(ns, section)

// ③ 路径级原子操作（update 缺席时用）
await settings.mutate(ns, [{ op: 'set', path: ['columns'], value: 4 }], undefined)
```

三者都要求目标 entry 的 schema **确有 volatile 字段**，否则抛
`Plugin entry "<ns>" has no volatile fields`。

## 2. 卡片状态机：一份快照驱动一切

### 2.1 必须订阅，不能只读一次

```ts
// ⛔ 事故源：manage-session src/client/manage.tsx L458
useEffect(() => {
  void callSteward('session-health-status', {}).then((res) => {
    const raw = res.switches?.columns
    if (typeof raw === 'number') setColSetting(raw)   // 读一次，永不刷新
  })
}, [])                                                // ← 空依赖
```

设置写成功 → 宿主 describe 更新 → **但面板按旧值渲染**。用户看到「点了没反应」。

```ts
// ✅ 正确：让上层把配置当 prop 传下来，或自己订阅 scope
export function ManageConsole({ columns }: { columns?: number }) {
  const [colSetting, setColSetting] = useState(columns ?? DEFAULT_COLUMNS)
  useEffect(() => { if (columns !== undefined) setColSetting(columns) }, [columns])
  ...
}
```

上层（面板 / 入口）本来就持有 `bound` 快照：

```ts
const snapshot = useSyncExternalStore(
  (l) => bound.subscribe(l),
  () => bound.getSnapshot(),
)
const config = { ...DEFAULT_CONFIG, ...(snapshot.value ?? {}) }
// → 把 config.columns 一路透传下去
```

### 2.2 控件禁用的判据只能有一个

```ts
// ✅ 三个开关 + 分段钮 + 提示文案，全部读同一个 writable
const writable = snapshot.writable
<input disabled={!writable} ... />
{!writable && <span>{translate(t, 'card.readonly')}</span>}
```

⛔ 不要出现「一个控件读 snapshot.writable，另一个读 prop，还有一个读本地 state」——状态会分裂。

### 2.3 乐观回显的失败必须可见

写接口返回失败时要**回滚 + 抛错**，让用户看到开关弹回去：

```ts
set: async (field, value) => {
  const before = keyOf(shared)[field]
  keyOf(shared)[field] = value       // 乐观回显
  refresh()
  const res = await callHost('settings-mutate', { ns, fields: { [field]: value } })
  if (res.ok !== true) {
    keyOf(shared)[field] = before    // ← 弹回 = 用户可见的失败信号
    refresh()
    throw new Error(res.error ?? '设置写入失败')
  }
}
```

## 3. 宿主给插件的「跳转到设置页」能力盘点

很多插件的设置卡在 A 分区，用户却在 B 面板里找它——所以想加「跳到设置页」按钮。宿主能力实况：

| 面 | 能不能给插件用 | 证据 |
|---|---|---|
| `settings.launcher` owner props 的 `openSettings(sectionId?)` | ❌ 拿不到：该席位 `kind: 'single'`，已被 `ui-settings-general` 占用 | `ui-settings/src/client/contract/slots.ts` |
| `settings.section` owner props | ⚠ 只有 `close`，没有 `openSection` | 同上 |
| `settings.onboarding` owner props 的 `openSection(id)` | ⚠ 只发给 onboarding step 注册者 | 同上 |
| shell store 的 `actions.openSection(id)` | 🔶 **理论可拿**：`settings-general` 注册 `sidebar.settings` 时把 `store: shellStore` 写进了 register options | `settings-general/src/client/index.ts` |
| `settings.open` 快捷键命令 | ✅ 可派发 keydown 打开面板，但**无法指定分区** | `settings-general` 里 `ctx.shortcuts.register({ id: 'settings.open', … })` |

`openSection` 的语义（`settings-general/src/client/shell-store.ts`）：

```ts
openSection: (d, id: string) => { d.activeId = id; d.open = true }
```

**分级处方**：

```ts
// A 级（首选，需运行时探测一次）：直接驱动 shell store
const entry = slots.entries('sidebar.settings')[0] as any
const store = entry?.store?.create?.()
store?.actions?.openSection?.('plugins')      // 'plugins' = Plugins 设置分区 id

// B 级（A 不可达时降级）：派发快捷键打开设置面板 + 明示路径
window.dispatchEvent(new KeyboardEvent('keydown', {
  code: 'Comma', ctrlKey: true, altKey: true, bubbles: true,
}))
// 并在按钮下方提示「设置 → 插件 → <你的包名>」3 秒

// C 级：打开 profile 配置文档（宿主有 documentPath / prepareDocument）
await settings.prepareDocument()
```

⛔ 不要用 `document.querySelector` 找宿主内部按钮再 `.click()`——宿主改结构即碎，且测试环境永远抓不到。

**探测纪律**：A 级是**运行时才知道**的（类型面从来不声明 store）。所以这类按钮必须写成「A 尝试 → 失败落 B」，不能假设 A 成立。

## 4. 设置面样式自查（本项目最贵的教训）

### 4.1 症状

设置卡里加了一组分段钮（1–6 列）。JSX 写的是：

```tsx
createElement('div', { className: 'dms_seg' }, COLUMN_CHOICES.map(n =>
  createElement('button', {
    className: `dms_segBtn${normalizeColumns(value.columns) === n ? ' dms_segBtnOn' : ''}`,
    ...
  }, String(n))))
```

但样式串里 **`dms_seg` / `dms_segBtn` / `dms_segBtnOn` 一个都没定义**（实测 `grep -c dms_seg` 在 `src/client/index.ts` 的样式块 = 0）。

结果：分段钮渲染成浏览器默认按钮（灰底、丑边框、无选中态），看起来像「设置面样式坏了」。

**为什么所有闸都没抓**：

| 闸 | 为什么抓不到 |
|---|---|
| `tsc` | `className` 是字符串字面量，不是类型的一部分 |
| `vitest` | 单测断言的是 `onClick` 行为，不查样式 |
| `npm run build` | 打包不看 CSS 引用完整性 |
| 人工 review | className 和样式串在**两个文件**里，相隔 100 多行 |

### 4.2 修法：同名控件抄兄弟仓的令牌

同类控件在 `dsh-search-index` 里有正确的实现（`src/client/panel.tsx`）：

```css
.dsws_seg{display:inline-flex;align-items:center;gap:2px;background:var(--dsw-alias-interactive-bg-hover);border-radius:8px;padding:2px;flex:none}
.dsws_segBtn{height:24px;border:none;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;border-radius:6px;padding:0 10px;font-size:12px;font-weight:500;line-height:20px}
.dsws_segBtn:hover{color:var(--dsw-alias-label-primary)}
.dsws_segBtn:disabled{cursor:not-allowed;opacity:.5}
.dsws_segBtnActive{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 1px 2px rgba(0,0,0,.08)}
```

**新建同类控件时的动作清单**：

1. 先在兄弟仓 `grep` 同名控件（`seg` / `toggle` / `pill` / `star`），抄它的类名结构 + 令牌。
2. 类名带本插件前缀（`dms_` / `dsws_` / `dstw_`），避免跨插件互相污染。
3. **加完立刻跑 `check-surface-classes` 闸**（§5.1）——这是唯一能抓住它的机械手段。
4. 样式令牌只用 `--dsw-alias-*` 变量，禁写死 `#fff` / `#000`（暗色主题事故，见 `family-tab-contract.md` §6）。

### 4.3 同一个坑的第二种形态：模板插值前缀

```tsx
className: `dms_levelPill dms_level_${gate.level}`   // gate.level ∈ ok|warn|fail|skipped
```

样式里定义了 `dms_level_ok` / `dms_level_warn` / `dms_level_fail` / `dms_level_skipped` ✅

但同一个文件里还有：

```tsx
className: `dms_gate dms_gate_${gate.level}`          // ← ❌ 样式里只有 dms_gate / dms_gateList / dms_gateName
```

**判据**：模板插值 `PREFIX${...}` 的校验方式不是「PREFIX 本身被定义」，而是「**有任一已定义类名以 PREFIX 开头**」。§5.1 的闸按这条判。

### 4.4 「样式全素」三因（类名齐全 ≠ 样式到位）

`dsh-progress-union` 曾经整个设置卡「裸奔」——类名、CSS 全都写好了，用户看到的却是浏览器默认控件。**这类故障和 §4.1 的「类名没定义」是两回事，闸抓不到，必须靠纪律。** 三个真实成因：

#### 因一：`<style>` 写在组件里，到不了另一个 React 根

```js
// ⛔ 错误：style 节点挂在组件自己的子树里
return h('div', { className: 'dsu-set' },
  h('style', null, SETTINGS_CSS),   // 只覆盖「本组件渲染出来的子树」
  ...fields)
```

设置页 / 插件详情页是**另一个 React 根**。数据面板里渲染的 `<style>` 到不了那里 → 那张卡「裸奔」。
**正确**：进 `document.head`（progress-union 的 `SETTINGS_STYLE_ID` 就是这么修的，源码注释原话：*「上一版设置卡『裸奔』的原因」*）。

#### 因二：等组件挂载才注入 → 先画出来的是无样式节点

```js
// ⛔ 错误：在组件里 useEffect 注入
useEffect(() => { ensureHeadStyle(ID, CSS) }, [])

// ✅ 正确：apply() 期就进 head
export function apply(ctx) {
  ensureHeadStyle(BOARD_STYLE_ID, CSS)   // 挂载前一切就绪
  ctx.slots.register(...)
}
```

progress-union 的实测时序坑（源码注释逐字记着）：

- **会话头部工具区**（`conversation.session.header.utilities`）比面板先挂载；
- **输入框 dock** 在进度板为空时会**提前 return，连自己的 `<style>` 都不渲染**；
- ⇒ 「样式还没到、节点已经画出来」，退化成浏览器默认按钮（浅底 `ButtonFace` + 1px 边框 + 深色 `ButtonText`），**在深色头部上就是一块反色块**。

> 判据：任何跨槽位复用的样式，一律 `apply()` 期 `ensureHeadStyle`，不要依赖任一组件挂载。

#### 因三：`document.getElementById` 幂等闸用了同一个 id

```js
function ensureHeadStyle(id, css) {
  if (document.getElementById(id)) return   // ← 后续同 id 的 CSS 永远进不去
  ...
}
```

HMR 重载插件、或两处注册同一 id 时，**第二份 CSS 被静默丢弃**。加样式时务必换新 id（progress-union 用 `...-settings-style` / `...-board-style` 两个独立 id 正是为此）。

#### 因四（同族）：类名漏定义

```js
className: 'pb-dock-btn pb-dock-enable'   // ← pb-dock-enable 全仓零定义（闸实测命中）
```

`pb-dock-btn` 有定义、`pb-dock-enable` 没有 → 那个「启用自动」按钮只能是半截样式。这类由 §5.1 的闸抓。

### 4.5 新控件上线前的样式自查（4 步）

```
1. 类名有定义       → node scripts/check-surface-classes.mjs --prefix <前缀>
2. 注入位置对       → 跨 React 根 / 跨槽位的样式必须进 document.head，不能写在组件子树里
3. 注入时机对       → apply() 期 ensureHeadStyle，不等组件挂载
4. 幂等 id 唯一     → 每套 CSS 一个独立 id；加样式换新 id，否则旧 id 的存在会吞掉新 CSS
```

前三步里只有第 1 步能自动化（闸）；**2/3/4 只能靠人看**，所以写进本检查单当纪律。<br>
在线自检（30 秒）：在宿主里打开出问题的那个面，DevTools 里 `document.querySelectorAll('style[id^="dsh-"]')` 看样式节点在不在 `head`；节点在 `head` 但控件仍裸 → 查类名（第 1 步）；节点根本不在 → 查因一/因二。



## 4.6 选择器纪律（≥0.2.3-alpha.1 强制，实测定稿）

0.2.3-alpha.1 换了客户端样式的**命名与挂载方式**，以类名/属性为锚的做法会集体失效：

| 面 | ≤0.2.2-rc.5 | ≥0.2.3-alpha.1 | 实测 |
|---|---|---|---|
| CSS Modules 类名 | `_<local>_<hash>` | **`<hash>_<local>`** | 指南 `v0.2.2-rc.2/client-module-metadata` |
| 生成样式元素属性 | `style[data-plugin-css]` | **`style[data-plugin][data-path]`** | `git grep -c data-plugin-css packages/client`：rc.5=4 → alpha.2=**0**；`data-path` alpha.2=**53** |
| 样式归属 | 模块 factory 自己插 `<style>` | **renderer 在应用挂载时安装**（模块 `meta.stylesheets`，键=包内路径，描述符 `text(context)`） | `packages/client/ui-renderer/src/client/styles/document-styles.ts:168`；契约见该包 README:52 |

**因此（对写设置面的插件直接相关）：**

1. **禁止**用 `[class*="_header_"]`、`_<名字>_<哈希>` 这类生成类名做选择器——类名首位已从 local 变 hash。
   改用 `data-*` 属性、`data-plugin` / `data-path`、或可访问角色（role/aria-*）。
2. **禁止**用 `style[data-plugin-css]` 找自己的样式节点；改 `style[data-plugin="<你的包名>"]`。
3. §4.4「样式全素三因」里"必须 `apply()` 期进 `document.head`"的**做法在 0.2.3 仍成立**（手写 CSS 串的场景），
   但若你的 bundle 用新 `clientBundle` preset 并声明了 `meta.stylesheets`，**就不要再自己插 `<style>`**——
   与 renderer 抢 DOM；旧 preset 的 style 也不会被 Modules 移除，禁用/热替换后样式残留到刷新。两种模式二选一，别混。
4. `data-plugin` 的值是**所属包名**（不是插件 id、不是 entry id），拼错等于没匹配。

> 复核：`git -C <ws>/deepseek-harness grep -c 'data-plugin-css' <tag> -- packages/client`
> 与 `grep -n 'setAttribute' packages/client/ui-renderer/src/client/styles/document-styles.ts`。

## 5. 三道可执行闸（全部零依赖，可拷进任何仓）

### 5.1 样式类名完整性闸

`scripts/check-surface-classes.mjs`（随本 skill 分发）：

```sh
node scripts/check-surface-classes.mjs --prefix dms_
# 退出码 0 = 全部有定义；1 = 有漏定义（逐条列出 文件:行号 + 类名）
```

实测命中 manage-session 2.0.26 的真问题：

```
dms_seg       ← src/client/card.tsx:157
dms_setStar   ← src/client/card.tsx:176
dms_gate_<插值> ← src/client/health-panel.tsx:329（没有任何已定义类名以 dms_gate_ 开头）
dms_segBtn<插值> ← src/client/card.tsx:160
```

对照组 `dsh-search-index` 同一脚本通过（`dsws_seg*` 全部有定义）——证明闸能区分好坏仓。

**接进 `prepack`**（和 `verify-layout` 同级），让它成为发版前的硬闸。

**已知覆盖边界（别当全覆盖闸用）**——反向自测（2026-11-26，临时仓 `src/client/card.tsx` 放 3 个未定义类名 + 1 个插值前缀）：

| 形态 | 闸能不能抓 |
|---|---|
| `className: 'foo'`，样式无 `.foo` | ✅ FAIL（exit 1） |
| `` className: `bar${x}` ``，样式无 `.bar*` 族 | ✅ FAIL（按 orphanFragments 报） |
| `` className: `x${on ? ' hidden' : ''}` `` —— `hidden` 在**插值内部** | ❌ **扫不到**（静态扫描只取 `${` 外的片段） |
| `className: clsx('a', cond && 'b')` / `class=` / `css.xxx`（CSS Modules） | ❌ 不参与（后者由 TS 类型保证） |

⇒ 条件类名请写成**两个完整分支**：`on ? 'x hidden' : 'x'`，别把它塞进插值里。
⇒ 闸只做「有没有定义」的集合判定，**不校验**令牌用错、颜色写死、暗色主题失配。

对照组：`dsh-search-index` 同一脚本 exit 0（`dsws_seg*` 全部有定义）。

### 5.2 设置写路径冒烟（人工 30 秒，每加一个控件跑一次）

1. 打开设置卡 → 拨一个开关 / 点一个分段钮。
2. **看行为**（不只是看 UI）：分段钮要看主面板网格列数变没变；开关要看功能生效没。
3. 刷新页面 → 看值是否保持。
4. `grep` profile 配置文档确认落盘：

   ```sh
   grep -A 8 "id: <你的包名>" ~/.dsh/profiles/<profile>/cordis.patch.yml
   ```

   **出现该 entry 段且带你写的字段 = 真落盘**；没出现 = 写路径没通（或只是 UI 乐观回显）。

5. 若控件显示为 disabled，先查 `getSnapshot().writable` 的**来源**，不要假设宿主只读（§1.1）。

### 5.3 「永久隐藏」类交互的键名版本闸

任何 `localStorage` 里记「用户点过了就别再打扰」的键，必须满足：

```ts
// 键名带语义版本；语义一改就升版
const KEY = `dsh.star.${NS}.v2.dismissed`

// 旧键处理：删掉，不迁值
try { localStorage.removeItem(`dsh.star.${NS}.dismissed`) } catch { /* 隐私模式 */ }
```

**为什么删而不迁**：旧键里的值往往是**旧 bug 写进去的误判**（manage-session 2.0.25 把「点 ★」写成了「隐藏」，凡是点过 ★ 的用户旧键都是 `1`）。迁值 = 把 bug 固化到新键上，用户永远看不到修好的按钮。

**判据**：修完必须能在浏览器里手动清掉新旧两个键 → 刷新 → 按钮回来。这是唯一能自证的方式。

## 6. 新插件开工检查单（复制到你的 checklist）

```
[ ] entry id 确认：profile entry id == 客户端 configForms.get() 的 key == 你所有 describe 查找用的 ns
[ ] Config schema 里每个要出现在表单的字段都过了 .volatile()（老线用 typeof field.volatile === 'function' 探测）
[ ] writable 来源单一：读宿主 → 传下来，全程无硬编码 false
[ ] 不可用文案区分「宿主无设置服务」与「真只读」，不混用
[ ] 每个控件都订阅快照变化，没有一次性 fetch 决定 UI
[ ] 写入不传 expectedRevision（除非确实要乐观锁）
[ ] 每个新 className 在样式串里都有定义 → 跑 check-surface-classes.mjs
[ ] 样式只用 --dsw-alias-* 令牌，无写死颜色
[ ] 模板插值类名（PREFIX${x}）的 PREFIX 有对应已定义族
[ ] 「跳过/不再提示」类 localStorage 键带版本段，改语义先升版
[ ] 跳转设置页的按钮走「A 尝试 → B 降级」，不假设 store 可达
[ ] 部署产物上人工点一遍（build 绿 ≠ UI 对）
```

## 7. 定位这类问题的取证顺序（比盲改快一个数量级）

| 步骤 | 动作 | 得到什么 |
|---|---|---|
| 1 | 先确认宿主是不是清白的 | 读宿主 `writable` getter、describe 实现（§1.1） |
| 2 | 分清 `unavailable` 与 `writable:false` | 决定是 id 错配还是自己兜底分支（§1.2） |
| 3 | `grep` 自己的 `writable: false` 字面量 | 一次命中（§1.3） |
| 4 | 对每个控件查「谁在写它的 disabled」 | 找到状态分裂点（§2.2） |
| 5 | 对每个新 className `grep` 样式串 | 抓漏定义（§5.1） |
| 6 | 对每个「用户点过就消失」的交互查键名版本 | 抓退化（§5.3） |

⛔ 顺序反了会浪费整轮：manage-session 上一轮先怀疑宿主只读 / provider 锁 / 版本旧，三条全被源码否掉，最后才回到插件自己的 `writable: false` 字面量。

## 8. 断言台账

| claim | 证据 | 状态 |
|---|---|---|
| 宿主 settings `writable` 恒 true | `dsh-settings/src/index.ts` `get writable(): boolean { return true }` | VERIFIED（asar 实读） |
| describe 的 ns = entry id，且仅 ACTIVE + 有 volatile 字段的 entry 出现 | 同文件 `describe()`：`entry.options.id` + `volatileForm(schema)` undefined 即跳过 | VERIFIED |
| 客户端 `configForms.get(entryId)` 把 entryId 当 namespace | `dsh-client-ui-settings/src/client/config-form.ts` 构造函数 | VERIFIED |
| `writable` 取宿主值、`status` 取「ns 在不在文档里」 | 同文件 `derive()` | VERIFIED |
| 宿主写接口无 `register`，只有 update/replace/mutate | `dsh-settings/src/index.ts` 方法表 | VERIFIED |
| `expected === undefined` 时跳过 revision 比对 | 同文件 `write()` | VERIFIED |
| 无 volatile 字段的 entry 写入抛错 | 同文件 `volatileForm` undefined 分支 | VERIFIED |
| `settings.launcher` 是 single 且被官方占用 | `ui-settings/src/client/contract/slots.ts` + `settings-general` 注册 | VERIFIED |
| section owner props 只有 `close` | 同上 `SettingsSectionOwnerProps` | VERIFIED |
| `openSection` = `{activeId, open}` | `settings-general/src/client/shell-store.ts` | VERIFIED |
| `sidebar.settings` 注册时带 `store` | `settings-general/src/client/index.ts` register 调用 | VERIFIED（写入侧）；**运行时可达性 PENDING** |
| `dms_seg*` / `dms_setStar` / `dms_gate_*` 无样式定义 | `check-surface-classes.mjs` 实测输出 | VERIFIED |
| `dsws_seg*` 有定义（对照组） | 同脚本在 `dsh-search-index` 通过 | VERIFIED |
| star 行退化由旧 dismissed 键造成 | 产物 `extendedStarRow` 首行 `if (starDismissed()) return link` + 2.0.25 把点★写成隐藏的历史 | VERIFIED（源码）；用户侧键值为 `1` 属 FARM 待测 |

## Maintenance

锚点唯一闸 `maintenance/skill-anchor-map.yaml`（本文对应 claim 前缀 `surface-`）。
宿主升 rc 后重跑 §1 的 grep；未命中段落加「⚠ 待重新核实 <日期>」。
**样式闸脚本要随附进每个插件仓的 `scripts/`，随 `prepack` 跑**——否则本文只是文档，不是防线。

## §9 0.2.3-alpha.4 锚点刷新（2026-12-07 @da0d984253）

- **插件详情页 DOM**：`div.detailSections[data-plugin-config]` 行号 → `PluginManagerPage.tsx` 的 **708 / 758 / 894 / 900**（alpha.3 实测 696 / 745 / 863 / 869）；`PluginManagerPage.module.css` 的 `display:flex` 位置本车未逐行重验，引用前先 `getComputedStyle` 确认。
- **槽面**：`conversation.session.panel.indicator` **删除**（面板开关角标）；新增 `conversation.chat.user-actions` 与 keyed `conversation.session.panel.activity.icon`；`conversation.chat.node` 的 `usePresentation` 改为槽 props 注入、`PresentationInjected` 删除。
- **不变的**：`settings.section` / `settings.plugin.item` / `plugins.row.config` / `plugins.detail.*` 本车未见变更；`order` + `data-plugin-config` 压卡片手法仍成立。
- 处方与检测点：peer-adapt `VD-022-023-24` / `-25`；锚点台账见 host-internals `references/anchors.md` 的 alpha.4 漂移段。

## §10 0.3.0-alpha.1 锚点刷新（2026-12-11 @741a7ae1a5）

**本车对设置面本身零影响**——`data-plugin-config` 行号**未漂**（仍 708 / 758 / 894 / 900），`settings` 包 blob 漂移但受监视事实未变，`settings.section` / `settings.plugin.item` / `plugins.row.config` / `plugins.detail.*` 均未动，§3 的 `order` 压卡片手法与 §1 的三代 waist 结论原样成立。

动的全是**设置卡之外**的命名空间，但都会打到「卡片里放什么」：

| 变化 | 对设置卡片/面板的含义 |
|---|---|
| `ctx.sessionActivities` → **`ctx.sessionPanelActivities`**（`register` 取代 `registerSource`；类型改 `SessionPanelActivity*`） | 卡片若在 Session 面板上报「进行中的工作」，旧 inject 名**永远等不到且不报错**（面板看起来只是没数据） |
| 活动条目席位扩成四件：`activity.icon` + `activity.item.{content,details,status}` | 卡片里想给活动条目做展开体 / 自定义状态图标 / hover 卡模板，现在有正式席位（key 必须与 activity `id` 对齐） |
| `client-ui-session-panel/client` 删 13 个内部 prop/快照类型再导出（jobs 2、agent-team 2） | 卡片若 import 过 `SessionPanelProps`/`SessionIsland`/`JobsSectionProps`/`TeamBoardProps` → **编译断**；改用 `SessionPanelSectionOwnerProps`/`PanelFoldProps`/`PanelDetailsProps`/`SessionPanelActivityItem*OwnerProps` |
| `environment*` → `exec-host*` 全族改名 | 设置卡里凡显示/选择「执行环境」的（New Session 选项走 `ctx.execHostOption`、工具目标走 `ctx.toolExecHosts`），旧缝取到 undefined |
| Session state 归 `ctx.sessionData` | 卡片若自己注册投影并在 UI 里读值：`evaluateState` 删除，改 `await ctx.sessionData.register(...)`；投影 `apply` 抛错**不再冒泡**（读 `snapshot.error` / `meta[key].error`） |
| `agent-loop` 的 `agents` 配置删除 | 卡片若靠配置声明 Agent 再展示它 → 配置校验直接失败；改 `ctx.agents.create/resume` |

> 处方与检测点：peer-adapt `VD-023-030-01` / `-02` / `-05` / `-07` / `-08`；锚点台账见 host-internals `references/anchors.md` 的 **0.3.0-alpha.1 漂移段**；作者面向叙事见 `dsh-docs-deliverables/plugin-framework/v0.3.0-migration.md`。

## §11 0.3.0-rc.1 / rc.2 锚点刷新（2026-12-13 @bb6cdc3826 / 2026-12-17 @3c8592f541）

**rc.1 对设置面零影响**（`data-plugin-config` 行号未漂 708/758/894/900、`settings` 包 blob 未变、七槽未动），本车只加了一个**设置卡之外**的席位 `conversation.session.panel.activity.item.actions`（行尾操作位）——写入卡片时若把「打开于别处/重跑/取消」塞进 activity 行尾，用该槽，别复用 `activity.item.content`。

**rc.2 对设置面的影响有三处**，都只碰「卡片怎么落到插件管理器里」，不碰注册 API（`settings.section` / `settings.plugin.item` / `plugins.row.config` / `plugins.detail.*` 全未动，`SettingsForms` 未变）：

| 变化 | 对设置卡片/面板的含义 |
|---|---|
| 插件详情页 DOM 锚**再漂 +3**：`data-plugin-config` → `PluginManagerPage.tsx` 的 **711 / 761 / 897 / 903**（rc.1 = 708/758/894/900）；CSS `PluginManagerPage.module.css` **零 diff**，`.detailSections` 仍 `display:flex; flex-direction:column; gap:32px; margin-top:32px`（**`:1604`**，旧文 `:1528` 早过期） | §3 的 `order` 压卡片手法**原样成立**；但**别把行号写进断言/文档坐标**——该手法已连漂三轮（696/745/863/869 → 708/758/894/900 → 711/761/897/903）。选择器按属性锚，动手前仍 `getComputedStyle(cont).display === 'flex'` |
| **Computer use 收进内置设置**：`@deepseek-ai/dsh-cua-bundle` 退役；内置 `ui-cua` 行加 **`enabled: Volatile<boolean>`（rc.2 默认 false，⚠ **rc.3 起默认 true**，见 §12）**，入口 = Plugins → Built-in plugin settings → Computer use；profile 由 `migrate-cua.ts` 自动迁移 | 设置卡若画过「Computer use 开关/权限入口」，本车起要**读宿主内置行**而不是 bundle：patch 里写 `id: ui-cua` + `config: { enabled: true }`（patch 替换整段，其它字段要重述）；`enabled` 是 `Volatile` → 改值**热生效**，无需重启（宿主按 `ctx.reflect.provide('cuaEnabled', …)` 通知下游 native 行）。⚠ 自建组合不挂 ui-cua 行 → `inject: [cuaEnabled]` 等不到 |
| 槽 +1：`plugins.item.control`（**keyed/root**，已占 key `ui-cua`）；`plugins.item` occupant +`cua ComputerUseSettings id 'ui-cua'`；`plugins.bundle.activation` / `plugins.bundle.config` 清掉 `dsh-cua-bundle` key | 想在**内置项卡片头 + 详情页头**同时挂一个小控件（开关/状态点），这是唯一正式席位（一个 entry 两处共用，按注册 id dispatch）；写在 `plugins.detail.actions` 只会出现在操作区。⚠ 在 bundle 槽上仍钉 `dsh-cua-bundle` key 的旧卡**永不渲染** |

> 处方与检测点：peer-adapt `VD-030-030-08` / `-09` / `-11` / `-14`；锚点台账见 host-internals `references/anchors.md` 的 **0.3.0-rc.2 漂移段**；作者面向叙事见 `dsh-docs-deliverables/plugin-framework/v0.3.0-migration.md` §十九。

## §12 0.3.0-rc.3 锚点刷新（2026-12-16 @181d6850ad）

**对设置面注册 API 仍是零动作**：`data-plugin-config` 行号**未漂**（仍 **711 / 761 / 897 / 903**），`PluginManagerPage.module.css` **零 diff**，`.detailSections` 仍 `display:flex; flex-direction:column`（`:1604`）——§3 的 `order` 压卡片手法原样成立。

本车对「设置卡里读什么值」有一处**静默翻转型**改动（编译期完全无感：typecheck / 单测 / build 全绿，用户升级后行为才变）：

| 变化 | 对设置卡片/面板的含义 |
|---|---|
| **`ui-cua.enabled` / `offerSkill` 默认值翻转**（≥0.3.0-rc.3） | 依赖「默认关、用户自己开」的流程**必须在自己的 patch 里显式写 `enabled: false`**，不要依赖默认值；值与影响的主位在 peer-adapt `VD-030-030-17`。§11 行已就地标注 rc.3 翻转，旧「默认 false」不再构成契约 |
| 新缝 `ctx.appCastOverlays` + 新 keyed 槽 `app-cast.overlay` | 想往**窗口预览**里挂内容：必须 **Host 端 `ctx.appCastOverlays.register({ key, watch })` 与 Client 端 `app-cast.overlay` 槽成对注册**——只注册一侧**永久空白且不报错**；`ctx.inject(['appCastOverlays'])` 在没有 app-cast 的宿主上永远等不到；已占 key `cua-pointer` 是**替换**官方指针而非叠加 |
| 阻塞提问/审批的宿主级超时：`AskUserQuestionRequest` 的 `wait` 与 `timeoutMs` 互斥、`QuestionCardSnapshot.autoReject`、`ApprovalCardInput.rejectCountdown` | 卡片/面板若自绘「等待用户回答」的 UI，必须按宿主超时语义展示倒计时与自动处置结果，不要自己造一套超时（会与宿主裁决分叉） |
| 内置 `chat` preset 收紧工具面：新增 `tool-registry-native.allow`、`working-directory-context.required` | 覆盖过 `preset-chat.config.plugins` 的 profile 要自己搬这两行才复刻官方行为；`required: false` 只省略**显示**，`ensure` 校验照做 |

> 处方与检测点：peer-adapt `VD-030-030-15`（overlay 成对）/ `-16`（宿主级超时）/ `-17`（默认值翻转）/ `-18`（chat preset 收紧）；锚点台账见 host-internals `references/anchors.md` 的 **0.3.0-rc.3 漂移段**；作者面向叙事见 `dsh-docs-deliverables/plugin-framework/v0.3.0-migration.md` **§二十**。

## §13 0.3.0-rc.4 / rc.5 与 0.4.0-alpha.1 锚点刷新（2026-12-24 @22a53e17f6 / @42235f1263 / @e018ed8b99）

**rc.4 与 rc.5 对设置面零动作**：`data-plugin-config` 行号未漂（711/761/897/903），`PluginManagerPage` 零 diff，`docs/config-catalog.md` 零 diff，`settings/settings/src/index.ts` 零 diff；两车只动 `bash`/`pwsh` 的 `description` 执行期校验与终端卡模型（`isStatuslessShellCall`）。

**0.4.0-alpha.1 是 0.3.0 线以来对设置面最重的一车之一**：

| 变化 | 对设置卡片/面板的含义 |
|---|---|
| **插件详情页 DOM 锚再漂**：`data-plugin-config` → **578 / 629 / 861 / 866**（`unified.section` ×2、`css.detailSections`、`css.detailSection`）；`PluginManagerPage.tsx` 1816 行规模改动、`.module.css` 599 行改动；`.detailSections` 仍 `display:flex; flex-direction:column; gap:32px; margin-top:32px`（CSS `:1604` → **`:1739`**） | §3 的 `order` 压卡片手法**仍成立**（`section[data-plugin-config]` + CSS `order`），但**只按属性选择器**，别写类名或行号；动手前 `getComputedStyle` 确认 flex（`VD-030-040-14`） |
| 新 core 缝 `ctx.auxiliaryModel` + 新包 `@deepseek-ai/dsh-auxiliary-model`：标题/Timeline/翻译默认改走 DeepSeek Flash（账号→API key→主模型，**改变内容去向与计费**）；设置迁移到 `auxiliary-model-session-title`（`config.model`）、`auxiliary-model-timeline-report`（`config.model`/`config.reasoningEffort`）、`auxiliary-model-translation`（`config.model`、`reasoningEffort`）；翻译 provider → **`llm`**、`llmTimeoutMs`/`llmMaxOutputTokens`；类型 `PaidTranslation*` → `LlmTranslationSpec` | **已退役的 Timeline effort 或非默认旧翻译限额会让设置加载器校验失败、整个插件不启动**；设置卡若展示/编辑标题模型、Timeline 推理档、翻译模型与限额，字段名与枚举值都换（`VD-030-040-11`）；`dsh web --dump-config` 核对显式覆盖（不含 schema 默认值） |
| 设置卡里嵌的模型参数面：`compaction-basic` 拒 `compactionRetries`、`retainRatio`/`retainTokens` → `retainTail`、新 `minSummaryTokens`；CUA `relative` → `normalized`、系统输入默认开放（`useSystemInput`、`blockSystemInput` 省略时默认开）；`newFilePreview` 失效；`allowHostSwitch` 删 | 任何渲染这些配置字段的设置卡要更新可选字段与默认值说明（`VD-030-040-13` / `-08`） |
| `settings/settings/src/index.ts` blob `0e6d232335c9` 零 diff；`schema` 注册 API（`settings.section` / `settings.plugin.item` / `plugins.row.config` / `plugins.detail.*`）未动；槽 152→160（+9/−1，删 `connectors.actions`） | 设置**注册**写法零动作；`plugins.section.detail`（keyed/root）与 `plugins.bundle.settings`（list/root）是新的详情/内置 bundle 设置席位（加性），`connectors.actions` 上的按钮失效（`VD-030-040-03`） |
| 跨 minor 上界 `<0.4.0-0` 对 0.4.0-alpha.1 同样拒载 → `<0.5.0-0`；枚举清单补 `0.3.0-rc.5`、`0.4.0-alpha.1` | 写在 `engines.dsh`/peer 的区间（`VD-030-040-01`） |

> 处方与检测点：peer-adapt `VD-030-040-01` / `-03` / `-08` / `-11` / `-13` / `-14`；锚点台账见 host-internals `references/anchors.md` 的 **0.4.0-alpha.1 漂移段**；作者面向叙事见 `dsh-docs-deliverables/plugin-framework/v0.4.0-migration.md` §八/§十。

## 补记（2026-12-30）：0.4.0-rc.2 / 0.4.1-alpha.1 的设置面锚点

- `settings/settings/src/index.ts`：0.4.0-rc.2 **零 diff**；0.4.1-alpha.1 **blob 变但受监视事实未变**（sync 面 `settings`：blob-only）。`settings.register` / `settings.section` / `settings.plugin.item` / 表单 API 与 `settings.plugin.item` 行号锚均不动。`data-plugin-config` DOM 锚四车未漂（仍 `578/629/861/866`，`PluginManagerPage.tsx/.module.css` 零 diff）。
- `docs/capability-seams.md` 缝数：rc.1/rc.2=147，**0.4.1-alpha.1=149**（+`cuaTools`、+`deepseekAccountNotifications`）；`ctx.config` 行仍不在表里（0.4.0-alpha.3 起的 types-only 声明搬家，API 仍在）。新缝与设置面无关，但按 seam 表行数断言的工具须更新到 149。
- 新槽 `permission.confirmation.content`、`tool.call.annotation`（槽 161→163）与新 primitives 导出 5 个见 `dsh-plugin-peer-adapt` `VD-030-041-01`；rc.2 的 POSIX 新文件默认 `0644` 见 `VD-030-040-30`。
