# 会话/子代理感知的工具入口门控（session & subagent scoped tool surface）

> 起源：`browser-cdp`（34 个 `bcdp_*`）+ `mcp-registry`（`mcp_bridge_*` + `tool_discover`）的 token 税事故 —— 大工具面被**每个会话、每个子代理**无条件声明，冷启动就吃掉上万 token；且一个会话解锁后，同进程其它会话与子代理全部被连带拉起。
> 取证基线：`deepseek-harness@0.2.3-alpha.2`。所有锚点写作 `<ws>/deepseek-harness/…`。

## 0. 一句话

**让「工具是否进入声明」成为 `(agent, session) → boolean` 的纯函数**：根会话按需解锁、子代理默认只看核心工具、同实例跨会话互不传染。手段是 `ctx.tools.register(tool, { when })`，不是反注册。

## 1. 症状 → 病因路由

| 症状 | 病因 |
|---|---|
| 冷会话一开口就上万 token，全是工具 schema | 工具在 `apply()` 里全量 `register`，没有 `when` |
| 一个会话 `bcdp_help` 之后，**另一个会话**的 `bcdp_*` 也全亮 | 活动状态是**进程级**变量（模块级 `boolean`），不是 `Map<sessionId, …>` |
| 子代理自带 34 个浏览器工具，但它永远不点 | 门控没判 `delegationDepth`，子代理继承「父进程的注册面」 |
| `tools.restrict({deny})` 抛 `names unknown global tool` | 工具被你「活动时注册 / 闲置时反注册」的封印法拿走了，静态名单在冷会话里必然未知 |
| `tools.restrict()` 抛 `requires a scoped context`，日志里却没有任何报错 | 你在**插件 fiber** 里调了 `restrict`，异常被 `catch {}` 吞了 |
| `tool_discover` 在会话 B 列出了会话 A 折过的 schema | `catalog` 是**全局 Map**，`discover()` 不按 scope 过滤 |

## 2. 宿主事实（六条，全部源码级）

1. **`when` 是入口门控，不是执行期拒绝。** `ToolRegistrationOptions.when` 返回 `false` 时「从声明与派发**两者**移除」——判定 false 的工具**不进 schema**，是零 token 成本。
   `<ws>/deepseek-harness/packages/core/tools/src/contracts.ts` `interface ToolRegistrationOptions` 的 `when` 注释：「False excludes it from both declarations and dispatch」（@0.2.3-alpha.2，约 L116–125）。
2. **谓词抛错会炸整轮。** 同一注释段：「rejection fails step preparation」。判定必须 `try/catch` 且 **fail-open 到 `true`**，绝不 fail-closed。
3. **`restrict` 是 per-agent-scope 的全局掩码，从插件 fiber 调必抛。** `tools.restrict()` 开头 `scopeOf(this.ctx) === undefined` 即抛 `requires a scoped context (agent.ctx)`；且名单必须在 `view(scope).restrictableNames`（当前**可见**全局名）里，否则抛 `names unknown global tool`。scoped 注册的工具不受掩码影响。
   `<ws>/deepseek-harness/packages/core/tools/src/index.ts` `restrict(filter)`（约 L162–190）。
4. **子代理身份可持久读取。** `delegationDepthOf(agent)` 取 `max(header.delegationDepth, options.subagentDepth)`，header 是权威且单调——**续跑/重启后的子代理仍判得出**。而 `agent/created` 的 `source` 只枚举 `startup | resume | clear | compact`，**没有** `delegation`，别拿事件 source 判子代理。
   `<ws>/deepseek-harness/packages/subagent/subagent/src/depth.ts`；`…/core/agent/src/runtime-types.ts` `type SessionStartSource`。
5. **子代理 scope 不是父 scope 的后代。** `createScope(loopCtx, this)` 让每个 agent 独立成 scope，所以父会话的 scoped 注册**不会**顺流给子代理——这既是隔离利器，也意味着「靠 scoped 注册省 token」必须给每个子代理再装一遍，成本更高。
   `<ws>/deepseek-harness/packages/core/agent-loop/src/agent.ts`（`createScope` 调用点）。
6. **preset 是唯一现成的「声明式子代理白名单」通道。** `tool-subagent` 的配置只有 `provider/toolName/modelSelection/agentPreset/allowedAgentPresets/maxDepth`，**没有** child `toolFilter`；`applyChildOverrides` 只在调用方显式传 `toolFilter` 时才 `restrict`。所以「子代理要某个大工具」只能走 `agentPreset` + preset 侧 `toolFilter`，或在你插件的 `subagentAllow` 配置里放行。
   `<ws>/deepseek-harness/packages/subagent/subagent/src/child-agent.ts` `if (composition.toolFilter !== undefined) childCtx.tools.restrict(composition.toolFilter)`（约 L223）。

## 3. 唯一规则表（判定模块只抄这一份）

```
core 工具（入口工具：help / discover / activate）     → true（永不封印）
无 agent（全局视图 / doctor / 非会话装配）            → true（fail-open，别封印看不见调用者的场景）
depth(agent) > 0                                    → subagentAllow 命中 toolName 或 surface ? true : false
depth(agent) = 0                                    → eager(surface) || grants.get(sessionId)?.has(surface)
任何异常                                              → true（fail-open，绝不让整轮失败）
```

配套三件：

- **`grants` 是 `Map<sessionId, Set<surface>>`，内存态、不持久化**（与宿主的 MCP on-demand 装载同语义：解锁属于「本进程本次会话的能力记忆」，resume 后为空是**预期**，不是 bug）。
- **`eager(surface)` 是配置层**：`entryGateOff` 逃生阀（关=直通）、`subagentAllow` 白名单，全部字段 `.volatile()` + schema `.default()`，这样设置页自动出现。
- **guide 段 ≤ 3 行散文**，只在 `enabled && !eager` 时注入，且必须与可见性**同源**——否则模型照着 prompt 里的「你可以用 bcdp_*」反复试调，浪费轮次比省下的 token 更多。

## 4. 两种实现手段（选一个当主判定，别并存）

### 4.1 主判定：`when`（推荐）

```ts
ctx.tools.register(tool, {
  when: ({ agent }) => gate.allowed(agent, tool.name, 'browser'),
})
```

- 单次注册、同步谓词，无 disposer 记账，`restrictableNames` 恒稳 → 静态 `deny` / preset `allow` 全部可用。
- `when` 的 context 里有 `{ agent, modelSelection, signal }`，`agent.session.header.delegationDepth` 与 `agent.session.id` 都可直接读。
- **prompt 装配上下文没有 agent**：`AssembleContext` 只有 `session`/`scope`/`signal`，要判深度就显式读 `context.session.header.delegationDepth`，别依赖「scope key 恰好是 agent」这个巧合。

### 4.2 兜底：`restrict`（只处理没接门控的第三方工具）

```ts
ctx.on('agent/created', async ({ agent }) => {
  if (delegationDepthOf(agent) === 0) return
  const visible = new Set(ctx.tools.schemas(agent).map(s => s.name))
  const deny = HARD_DENY.filter(n => visible.has(n))   // 求交，规避 unknown 抛错
  if (deny.length > 0) agent.ctx.tools.restrict({ deny })  // 必须 agent.ctx，不是插件 ctx
})
```

- 只对**全局注册**生效，scoped 注册豁免。
- 名单必须与当前可见名求交；未知名的正确做法是降级成 warn 日志，不是让整轮挂掉。
- 监听要串行（`ctx.serial(…)` 或等价）——子代理可能在注册完成前就开始第一步。

**⛔ 两种手段并存 = 双重真相**：反注册封印会让 `restrictableNames` 缩水（静态 deny 抛错），而 `when` 判定又让 `surface()` 的自检撒谎。改造必须一次性替换。

## 5. 陷阱清单（事故直译）

1. **⛔ 把活动状态写成模块级 `boolean`。** 同一个 host 进程跑着 N 个会话，`browserActive = true` 就是「A 解锁、B 也白送 34 个 schema」。必须 `Map<sessionId, …>`；任何 `maxSessionDepth()` 这类「跨会话取最大」的写法都是同一个 bug 的变体。
2. **⛔ 把全局 catalog 当 per-session 目录。** `tool_discover` 若遍历一个全局 `Map`，会话 B 就会看见 A 折过的工具名。`activate()` 也必须按 scope 校验「这个名字对当前会话可见吗」。
3. **⛔ 用「活动 → 反注册」做封印。** 这不是省 token，是把注册面变成动态的：冷会话里 `restrict({deny:[...]})` 必然抛 `names unknown global tool`，preset 的 `allow` 计算同样失效。
4. **⛔ 从插件 fiber 调 `ctx.tools.restrict()`。** 必抛 `requires a scoped context`；最坏情况是被 `catch {}` 吞掉后**静默不生效**——配置描述里写着「falls back to off when the host does not expose agent-scoped restriction」的插件，通常就是踩了这个坑并在自我辩解。要 restrict 就用 `agent.ctx`。
5. **⛔ 谓词里做 IO / 读异步状态 / 抛异常。** `resolve()` 会对每步每个可见工具跑一遍谓词；抛错 → `ToolActivationError` → **整个 step 准备失败**。全部包 `try/catch` 并 fail-open。
6. **⛔ 门控住工具却留着 prompt 指南。** 子代理的 system prompt 若仍写「你可以用 bcdp_*」，而工具被封印，模型会反复试调。指南段与可见性必须同源，且指南 ≤ 3 行。
7. **⛔ 指望 resume 后 grant 还在。** `grants` 是内存 Map，续跑/分叉后为空 → 表现为「工具突然没了」。必须保证有一个**常驻入口**（`help` / `discover`）能自救，并在 doctor 里写清。
8. **⛔ 忘记 PTC / 嵌套派发。** 带 `when` 的注册在没有 `toolSet` 时 `executable()` 返回 `undefined`；`run_code` 内层派发若没带 step 的 toolSet，会把门控工具判成 `UNKNOWN_TOOL`。宣称「PTC 兼容」前必须实测。
9. **⛔ 跨宿主线硬编码。** `when` / `restrict` / `agent.session.header` 在 0.1.x 线未必同形；按 `dsh-plugin-peer-adapt` 的线表做**能力探测**（`typeof ctx.tools.restrict === 'function'`），缺失时 fail-open。

## 6. 自检（doctor 应该回答的问题）

```
per session:
  depth          delegationDepth
  unlocked       grants(sessionId)
  live           when 判定为 true 的名字
  sealed         when 判定为 false 的名字
```

- 「live + sealed == 注册总数」必须是硬断言；不相等说明有名字被反注册了（双重真相）。
- 冷会话的 `live` 只应含 core 与 `eager` 面；子代理的 `live` 只应含 core 与 `subagentAllow`。
- 所有断言都应在**两个会话 + 一个子代理**的同一进程里跑，单会话测试抓不到串会话泄漏。

## 7. 与相邻技能的分工

| 问题 | 去哪 |
|---|---|
| 「工具注册后怎么被一步步解析」的宿主内部原理 | `dsh-host-internals` |
| 跨宿主版本 `when`/`restrict` 能力差异与拒绝加载 | `dsh-plugin-peer-adapt` |
| 设置面怎么让 `entryGateOff` / `subagentAllow` 出现在 UI | 本技能 §2「设置面速查」+ `references/settings-surface-wiring.md` |
| 子代理怎么声明式限制工具（preset `toolFilter`） | 本技能 §2 事实 6 + 宿主 `subagent` 配置 |

## Maintenance

锚点随宿主 `packages/core/tools`、`packages/subagent` 变动；宿主升 rc 后重跑：

```sh
grep -rn "both declarations and dispatch" <ws>/deepseek-harness/packages/core/tools/src/contracts.ts
grep -rn "requires a scoped context"      <ws>/deepseek-harness/packages/core/tools/src/index.ts
grep -rn "export function delegationDepthOf" <ws>/deepseek-harness/packages/subagent/subagent/src/depth.ts
```

三条全部命中，本页事实即对当前基线成立。
