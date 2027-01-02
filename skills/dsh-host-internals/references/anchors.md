# anchors.md · load-bearing 断言的检索侧车（context7 形态）

**用途**：把 12 篇解读里"承重"的结论逐条钉到可 grep 的坐标上。格式：
`claim | 旧锚（@v0.1.0-rc.5，源文档所给） | 重锚（@v0.2.0-rc.2，本轮 Grep 实证） | 状态`

**状态四态**：
- **VERIFIED** = MAIN 上 grep 命中且语义一致（行号为实测）。
- **DRIFTED** = 结论仍成立，但路径/行号/符号名已变（给出新坐标）。
- **N-A@0.2.0** = 该事物在 MAIN 不存在（已删/已改名/被机制取代）；括号注明取代者。
- **UNVERIFIED** = 本轮未逐字复验，**不可当事实引用**，只能当线索。

**路径约定**：**旧锚列照抄源文档 @0.1.0 的写法**（含 `packages/shell/src/…` 这类当时的顶层形式、以及 `native/landlock-run/README.md`、`examples/jsonrpc-agent/minimal.py`、`docs/release.md` 等已消失路径），它们在 MAIN 不存在属预期而非笔误；**重锚列一律写成可 `Test-Path` 的 MAIN 完整相对路径**（分组目录不可省，如 `packages/shell/shell/src/…`）。

**基准**：MAIN = `deepseek-harness` @ **0.2.0-rc.2**（316 包 / 55 分组；正文表行号基线），行号级漂移另见文末四张「漂移对照」表（0.2.3 / 0.2.3-alpha.4 / 0.3.0-alpha.1 / 0.3.0-rc.1 / **0.3.0-rc.2**）；AUX = `.harness-017rc2-wt` @ 0.1.7-rc.2。
**总计**：100 条 · VERIFIED 65 / DRIFTED 29 / N-A@0.2.0 5 / UNVERIFIED 1。（其中 4 条属"0.1.0 无此物、0.2.0 新增"，在 VERIFIED 内单独标为 `N-A@0.1.0 → VERIFIED@0.2.0`）

---

## 01 · vendor / Cordis 框架层

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| 事件分发模式是闭集 `emit\|parallel\|serial\|bail\|waterfall` | `vendor/cordis/src/events.ts:32` | `vendor/cordis/src/events.ts:32` `DispatchMode` | VERIFIED |
| `ctx.on()` 返回 disposer（订阅即资源，需释放） | `vendor/cordis/src/events.ts:97` | `vendor/cordis/src/events.ts:97` | VERIFIED |
| `Context` 是依赖解析与生命周期根 | `vendor/cordis/src/context.ts` | `vendor/cordis/src/context.ts:42` `class Context` | VERIFIED |
| fiber 承载插件协程生命周期（setup/start/stop） | `vendor/cordis/src/fiber.ts` | `vendor/cordis/src/fiber.ts:10/:69/:77/:80` | VERIFIED |
| vendor 共 9 个包，全部 rescope 为 `@deepseek-ai/*` | 旧称 cordis/cosmokit/… | 实测目录：`cordis cosmokit group hmr include loader logger-console schemastery timer` | VERIFIED |
| vendored Cordis 版本 = 4.0.0-rc.7 | `vendor/README.md` | `vendor/README.md:3/:5/:11/:17` | VERIFIED |
| Loader / Include 的关键行号 | 旧文给了行号 | 本轮未逐条复验 | UNVERIFIED |

## 02 · core 产品主干（session / agent / tools）

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| 会话格式版本号 | `packages/core/session/src/types.ts:89`（旧值 0） | `packages/core/session/src/types.ts:89` `SESSION_FORMAT_VERSION = 4` | DRIFTED（值 0→4） |
| 会话事件类型总表 | `packages/core/session/src/types.ts:27` | `packages/core/session/src/types.ts:281` `SessionEventMap` | DRIFTED（行号） |
| `deriveMessages()` 从事件流派生模型可见消息 | `packages/core/session/src/index.ts` | `packages/core/session/src/index.ts:860` | VERIFIED |
| `ToolDefinition` 是工具契约根类型 | `packages/core/tools/src/index.ts` | `packages/core/tools/src/index.ts:223` | VERIFIED |
| 工具执行走 `tools/execute` 事件 | `packages/core/tools/src/index.ts:164` | `packages/core/tools/src/index.ts:164` | VERIFIED |
| `tools/pre-execute` / `post-execute` 以 waterfall 包装执行 | 旧文叙述 | `packages/core/tools/src/index.ts:1604-1606` `ctx.waterfall(...)` | VERIFIED |
| `Agent` 是代理声明类型 | `packages/core/agent/src/types.ts:15` | `packages/core/agent/src/types.ts:15` | VERIFIED |
| `agent/status` 是 emit 型事件 | 旧文叙述 | `packages/core/agent/src/runtime-types.ts:280`（emit 落点 `:278`） | VERIFIED |
| `agent/pre-step` 是 waterfall 型事件 | 旧文叙述 | `packages/core/agent/src/runtime-types.ts:320`（`@mode waterfall` `:318`）、`:112` `PreStepDecision` | VERIFIED |
| 循环实现在 agent-loop 内（`turn/start` 等） | `packages/core/agent-loop/src/agent.ts` | `packages/core/agent-loop/src/agent.ts:277/:305/:329/:237`；`packages/core/agent-loop/src/index.ts:369` | VERIFIED |

## 03 · shell 能力缝

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| `ShellExecSpec` 定义执行规格 | `packages/shell/src/types.ts:24` | `packages/shell/shell/src/types.ts:111` | DRIFTED（行号） |
| `ShellExecutor` 是 Service（能力缝三件套形态） | `packages/shell/src/index.ts` | `packages/shell/shell/src/index.ts:64` `class ShellExecutor extends Service`；`:84` `abstract resolve` | VERIFIED |
| 四种执行器实现：本地/sandbox × bash/pwsh | 旧文列 4 包 | `packages/shell/bash-local/src/index.ts:120`、`packages/shell/bash-sandbox/src/index.ts:85-86`、`packages/shell/pwsh-local/src/index.ts:163`、`packages/shell/pwsh-sandbox/src/index.ts:92` | VERIFIED |
| 托管环境变量前缀 DSH_* 由 shell 定义、env 包消费 | `packages/shell-env/src/index.ts` | `packages/shell/shell-env/src/index.ts:3` 从 `@deepseek-ai/dsh-shell` import `DSH_ENV_PREFIX`；`:15` dsh-home-paths；`:30/:41/:51` | VERIFIED |

## 04 · llm 与 typert

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| `ContentBlockMap` 定义内容块类型表 | `packages/llm/llm/src/types.ts` | `packages/llm/llm/src/types.ts:137` | DRIFTED（行号） |
| `Message` 是模型可见消息根类型 | `packages/llm/llm/src/message.ts` | `packages/llm/llm/src/message.ts:196`（`:110/:167` 相关） | DRIFTED（行号） |
| `LlmAdapter` 是适配器契约 | `packages/llm/llm/src/index.ts` | `packages/llm/llm/src/index.ts:208` | DRIFTED（行号） |
| `LlmRuntime` 同时是 typert 远端服务（两条通道相接） | 旧文未述 | `packages/llm/llm/src/index.ts:342` `class LlmRuntime extends TypertRemoteService` | VERIFIED（0.2.0 新增） |
| typert 三张表：LookupMap / ContextMap / Codec | `packages/typert/protocol/src/types.ts` | `packages/typert/protocol/src/types.ts:36/:39/:270` | VERIFIED |
| wire 只传 endpoint + args（类型靠生成契约两侧还原） | 旧文叙述 | `packages/api/gateway/src/types.ts:11/:48/:70/:84/:138` | VERIFIED |
| 0.2.0 新增多路复用事件流 `/api/remote.mux` | 旧文无 | `packages/api/gateway/src/stream-protocol.ts:7`；`$events` `:10`；`$events/result` `:13`；`packages/api/gateway/src/stream-server.ts:43` `RemoteStreamMuxServer` | N-A@0.1.0 → VERIFIED@0.2.0 |
| `llm-pi-ai` provider 包存在 | `packages/llm/llm-pi-ai` | 包目录实测存在 + `.github/workflows/pi-ai-provider-e2e.yml` | VERIFIED |

## 05 · 执行世界（fs / subprocess / sandbox）

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| fs 能力缝的类型面（读/写/观察） | `packages/fs/src/types.ts` | `packages/fs/fs/src/types.ts:14/:16/:60/:62/:67` | VERIFIED |
| 未被观察过的文件不可写（FS_NOT_OBSERVED） | 旧文叙述 | `packages/fs/fs-observation-policy/src/index.ts:82` `FS_NOT_OBSERVED`；`:85` `FS_NOT_FOUND`；`:62-63/:69-70` | VERIFIED |
| 写意图/编辑意图是独立事件 | 旧文未给行号 | `packages/fs/fs-observation-policy/src/index.ts:119` `'fs/write-intent'`、`:122` `'fs/edit-intent'` | VERIFIED |
| sandbox 模式与 enforcement 分离 | `packages/sandbox/sandbox/src/index.ts` | `packages/sandbox/sandbox/src/index.ts:30/:33/:40/:60/:70/:82/:96` | VERIFIED |
| 沙箱升级（escalation）走审批闭集 | 旧文未述 | `packages/sandbox/sandbox/src/escalation.ts:28-30/:41/:104/:186` | N-A@0.1.0 → VERIFIED@0.2.0 |
| Linux 沙箱原生模块 = `native/landlock-run` | `native/landlock-run/README.md` | **不存在**；改为 `native/system`（`native/README.md:5`：Landlock launcher + POSIX flock binding + `system/docs/release.md`） | **DRIFTED（重组）** |
| 旧文的 `e2b` / `code-runtime` 云执行包 | `packages/…` | MAIN 分组清单无 | N-A@0.2.0 |

## 06 · 记忆的落地（persistence / query / compaction）

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| `sessionPersistence` 是能力缝（Service 面） | `packages/session-persistence/src/index.ts` | `packages/session/session-persistence/src/index.ts:50/:62/:78/:86/:92/:98/:104/:135` | VERIFIED |
| 持久化错误族是显式类型（并发/缺失/损坏等） | 旧文未给行号 | `packages/session/session-persistence/src/errors.ts:13/:22/:31/:40/:59/:68/:85/:93/:111` | VERIFIED |
| JSONL 是默认实现 | `packages/session-persistence-jsonl` | `packages/session/session-persistence-jsonl/src/index.ts:36/:84/:90/:273/:457/:484/:517/:547/:840/:1122/:1155`；`packages/session/session-persistence-jsonl/src/generation.ts:58/:71/:99/:106/:112/:122/:130/:146/:162/:171` | VERIFIED |
| 事件面（surface）有独立类型 | 旧文未给行号 | `packages/session-query/session-query/src/types.ts:24` `SessionEventSurface`、`:27` | VERIFIED |
| compaction 有显式结果结构 | 旧文叙述 | `packages/compaction/compaction/src/types.ts:94`；`packages/compaction/compaction/src/index.ts:32/:106`；`packages/compaction/compaction/src/invariant.ts:59`；全形见 `packages/extensions/tool-cordis/src/api-catalog.ts:4778`（`{compactionId, sourceCommandId?, startSeq, summarySeq, endSeq, summary, shadowedRange, shadowedSeqs, shadowedTokenCount}`） | VERIFIED |
| 压缩是"遮蔽"而非删除（日志 append-only） | 旧文叙述 | `shadowedRange` / `shadowedSeqs` 字段实证（同上 `packages/extensions/tool-cordis/src/api-catalog.ts:4778`） | VERIFIED |
| 会话格式存在迁移链 v0→v4 | 旧文未述 | `scripts/gen-session-format-catalog.ts` + `package.json:185` `verify-session-format-catalog`；`SESSION_FORMAT_VERSION = 4` | N-A@0.1.0 → VERIFIED@0.2.0 |

## 07 · 多智能体（subagent / workflow / jobs）

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| subagent 类型面（请求/能力/结果） | `packages/subagent/src/types.ts` | `packages/subagent/subagent/src/types.ts:130/:132-135/:145/:344` | VERIFIED |
| 不支持的能力显式报错 | 旧文叙述 | `packages/subagent/subagent/src/index.ts:596-608` `UNSUPPORTED_CAPABILITY`；`:647-656` | VERIFIED |
| 提供者族：ACP / Claude Code / Codex / dsh-sdk / in-process / fork | 旧文列部分 | `packages/subagent` 实测 10 包含 `subagent-acp`、`subagent-claude-code`、`subagent-codex`、`subagent-dsh-sdk`、`subagent-fork-in-process`、`subagent-in-process-driver`、`subagent-spawn-in-process`、`tool-subagent`、`tool-subagent-control` | VERIFIED |
| `WorkflowStartRequest` 是工作流入口 | `packages/workflow/src/runtime-types.ts` | `packages/workflow/workflow/src/runtime-types.ts:19` | VERIFIED |
| 工作流运行时是 worker-thread 包 | `packages/workflow/workflow-worker-thread` | **不存在**；改为 `packages/workflow/workflow-ptc`（`packages/workflow/workflow-ptc/src/runtime.ts:168-170`、`packages/workflow/workflow-ptc/src/index.ts:108` `z.natural().min(1).default(1000)`）+ 独立 `packages/ptc-runtime` | **DRIFTED（重组）** |
| Job 状态与种类是闭集 | `packages/jobs/src/view.ts` | `packages/jobs/jobs/src/view.ts:19` `JobStatus`、`:32` `JobKindMap` | VERIFIED |

## 08 · 人机协作与治理

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| 审批结果闭集 | `packages/interaction/user-approval/src/index.ts:14~29` | `packages/interaction/user-approval/src/types.ts:32` `ApprovalOutcome = 'allowed-once'\|'rejected'\|'cancelled'\|'unavailable'` | DRIFTED（文件） |
| `ApprovalRequestId` 是 branded 配对键 | 旧文引 `:21` | `packages/interaction/user-approval/src/types.ts:17` | DRIFTED |
| 目标引用带 revision（CAS） | `packages/goal/goal/src/types.ts:11~19` | `packages/goal/goal/src/types.ts:20` `GoalRef { id, revision }`（`:17` `GoalId`） | DRIFTED（行号） |
| 目标四阶段 + 机器可路由阻塞码 | 同文件 | `packages/goal/goal/src/types.ts:45` `GoalPhase`、`:52` `GoalBlockReason`、`:60` `GoalSnapshot` | VERIFIED |
| plan 状态由会话投影承载（不再手写折叠） | `packages/plan/plan-mode` 的 `foldPlanMode(events)` | `packages/plan/plan-mode/src/index.ts:177` `static inject = ['tools','systemPrompt','sessionProjections']`、`:227` `ctx.sessionProjections.register(planProjectionDefinition)`；`foldPlanMode` 仅剩 `packages/plan/plan-mode/tests/plan-mode.spec.ts:78` | **DRIFTED（机制）** |
| `plan/mode` 是整值替换的 log-only 事件 | 旧文叙述 | `packages/plan/plan-mode/src/index.ts:53` `'plan/mode': { active: boolean }`；`:197` `ctx.on('agent/pre-step', …)`；`:12` 注释 | VERIFIED |
| 工具超时由 guard 包强制且永不发模型 | `packages/guard/timeout-policy` | `packages/core/tools/src/index.ts:260-261`（`@deepseek-ai/dsh-tool-call-timeout-policy` 作为 `tools/execute` 包装器）；包本体 `packages/guard/timeout-policy` 仍在 | VERIFIED |
| 三个 goal 工具 | `packages/goal/tool-goal` | `packages/goal/tool-goal/src/index.ts:145/:239/:257` | VERIFIED |
| `GoalActivation` / `GoalProjection` 新概念 | 无 | `packages/goal/goal/src/types.ts:72/:107/:119` | N-A@0.1.0 → VERIFIED@0.2.0 |

## 09 · 应用层 cli 与 boot

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| 参数族 `--profile` / `--patch` / `--dump-config` | `apps/cli/src/args.ts` | `apps/cli/src/args.ts:10-13`（解析落点 `:34/:45/:120/:129/:135/:168/:171`） | VERIFIED |
| bin 按模式动态 import | `apps/cli/src/bin.ts:27~50` | `apps/cli/src/bin.ts:55-56`（`case 'dump-config'` → `await import('./dump-config.ts')`）、`:65-66` | DRIFTED（行号） |
| dump 与启动共用 include 算法 | `app-boot/README.md:22` | `packages/boot/app-boot/src/index.ts:430` `renderConfigDump` | VERIFIED |
| 根 include 挂载点 | 旧文未给行号 | `packages/boot/app-boot/src/index.ts:538` `mountRootInclude`；`:972` `boot` | VERIFIED |
| 启动条目校验函数 `assertEntriesLoaded`/`assertEntriesActivated` | `app-boot/README.md:12~15` | **grep 0 命中**；改为 `packages/boot/app-boot/src/index.ts:925` `auditStartupEntries` | **DRIFTED（符号名）** |
| 失败大声安装点与清理超时 | 旧文未给行号 | `packages/boot/app-boot/src/index.ts:679` `installFailLoud`；`:637` `FAIL_LOUD_RELEASE_TIMEOUT_MS = 2_000` | VERIFIED |
| profile 模板自举 API | 旧文未给行号 | `apps/cli/src/plugin.ts:4`（`DEFAULT_PROFILE_BUNDLES`/`initProfile`/`PROFILE_TEMPLATES`/`readProfileCompatibility`/`resolveProfileDir`）；`packages/boot/app-boot/src/profile.ts:169/:179/:704/:731` | VERIFIED |
| 内置 agent 预设目录 | `apps/cli/config/agent-presets` | **不存在**（`apps/cli/config` 现只有 `examples/`）；改为 `packages/preset/agent-presets`（+ `agent-preset`、`agent-preset-registry`、`persona`） | **DRIFTED（路径）** |

## 10 · GUI 前后端

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| webserver 是纯 `node:http` 载体（Service） | `packages/host/webserver/src/index.ts` | `packages/host/webserver/src/index.ts:125` `class WebServer extends Service` | VERIFIED |
| 默认 loopback，`0.0.0.0` 是显式暴露 | 旧文 `Config` | `packages/host/webserver/src/index.ts:59` `Config`、`:61` `host: '127.0.0.1' \| '0.0.0.0'` | VERIFIED |
| fallback 席位唯一，二次注册抛错 | 旧文叙述 | `packages/host/webserver/src/index.ts:198-201` | VERIFIED |
| index 注入是结构化对象 | `client/modules` 的 `tapIndex` | `packages/host/webserver/src/injections.ts:12/:15` `IndexInjection` | **DRIFTED（机制）** |
| 连接/重连状态机持有者 | `packages/client/runtime/src` | `packages/client/connection/src/client/connection.ts:77` `ConnectionController` | **DRIFTED（包）** |
| `/api` RPC 桥的宿主注册 | `packages/host/apiproxy` | **该目录不存在**；`packages/client/connection/src/index.ts:144-158` 注册 `/api` prefix 路由（`src/api-path.ts:7` `API_PATH = '/api'`），端点认领在 `packages/api/gateway/src/index.ts:234` `rpc.intercept('/api', …)`；能力面拆入 `packages/api` 分组 9 包（`remotes`、`gateway`、`{session,settings,terminal,workspace,job,account}-controller`、`workspace-files`；包名前缀 `@deepseek-ai/dsh-api-*`，分组表 `packages/api/README.md:27-36`）；包名残留见 `packages/host/open-in-app/README.md:32` | **DRIFTED（包拆分）** |
| 浏览器入口对象 | `AppWebEntry`（client-web） | `packages/client/web/src/boot.ts:23` | DRIFTED |
| 三层里的 runtime / web-react 两个包 | `client/runtime` + `client/web-react` | **两者均不存在**；承接者为 `client/store`、`client/resources`、`client/ui-renderer`、`client/web` | **N-A@0.2.0** |
| slot 贡献需 `ctx.slots.inject` 包裹 | 旧文只述 `slots.register` | `packages/extensions/cordis-client-runner/src/client/slot-catalog.ts:69-70` | **DRIFTED（契约）** |
| UI 插件数量 | "39 个 `ui-*`" | 实测 `packages/client` 下 **54 个 `ui-*`**（含 ~15 个 `ui-settings-*`） | DRIFTED（计数） |

## 11 · 协议与 SDK

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| TS 客户端主体 | `packages/sdk/client/src` | `packages/sdk/client/src/client.ts:185` `class HarnessClient`；`packages/sdk/client/src/types.ts:24` `HarnessClientOptions`、`:70` `RunResult` | VERIFIED |
| ACP 服务的依赖面 | `packages/acp/acp/src` | `packages/acp/acp/src/index.ts:60` `static name = 'acp'`、`:62` `inject = ['agents','llm','sessionPersistence','sessions']`、`:75` `AcpConfig`、`:86` `Config` | VERIFIED |
| hook 方言闭集 `'claude-code'\|'codex'` | `packages/hooks/hook-protocol` | `packages/hooks/hook-protocol/src/types.ts:48` `HookDialect`（`:56` `CommandHook`、`:68` `MatcherGroup`、`:79` `MatcherMode`、`:89` `HookOutput`） | VERIFIED |
| 钩子合并决策是闭集 | 旧文未给行号 | `packages/hooks/hook-protocol/src/merge.ts:12` `MergedDecision = 'allow'\|'ask'\|'deny'\|'none'` | VERIFIED |
| 钩子默认超时 600s | 旧文未述 | `packages/hooks/hook-protocol/src/runner.ts:20` `DEFAULT_HOOK_TIMEOUT_MS = 600_000` | VERIFIED |
| MCP 工具注入 `tools` 注册表 | `packages/mcp/mcp-client` | `packages/mcp/mcp-client/src/index.ts:31` `static name = 'mcp-client'`、`:34` `inject = ['tools']`；`packages/mcp/mcp-client/src/tools.ts:28/:36/:39/:196` | VERIFIED |
| MCP 双传输（stdio / streamable http） | 旧文未给行号 | `packages/mcp/mcp-client/src/index.ts:52` `StdioConfig`、`:80` `StreamableHttpConfig`；`packages/mcp/mcp-client/src/connection.ts:29/:41/:49/:57/:97/:103` | VERIFIED |
| Python 高层入口类 `DeepSeekHarness` | `python/sdk/src/deepseek_harness/client.py` | `python/sdk/src/deepseek_harness/api.py:49`（低层 `python/sdk/src/deepseek_harness/client.py:39` `HarnessClient`、`:25` `HarnessConfig`、`:539` `NotificationSubscription`） | DRIFTED（文件） |
| Python 最小样板 | `examples/jsonrpc-agent/minimal.py:30~39`（含 `cordis=str(CONFIG.resolve())`） | `python/sdk/examples/minimal.py:34-42` —— **不再传 `cordis=`/`session_root=`**，改为 `--dsh-home` + `--profile sdk-minimal` | **DRIFTED（契约）** |

## 12 · 工程体系

| claim | 旧锚 | 重锚 @0.2.0-rc.2 | 状态 |
|---|---|---|---|
| `check:all` = `tsx scripts/run-gates.ts check-all` | `package.json:48` | `package.json:82` | DRIFTED（行号） |
| `doc-sync` 聚合文档闸门 | `package.json:127` | `package.json:193` | DRIFTED（行号） |
| `verify-tool-catalog` = `gen-tool-catalog.ts --check` | `package.json:113` | `package.json:167` | DRIFTED（行号） |
| 预算闸门 `verify-doc-budgets` | `package.json` | `package.json:129`；`scripts/doc-budgets.manifest.json` 存在 | VERIFIED |
| 生成器规模 | 旧文未计数 | `scripts/gen-*.ts` **26 个**、`scripts/verify-*.ts` **70 个** | VERIFIED（本轮计数） |
| workflow 数量 | 15 个 | 实测 **20 个** `.github/workflows/*.yml` | DRIFTED（计数） |
| Agent Notes 数量 | 1087 篇 | 实测 **2444 个 `.md`** | DRIFTED（计数） |
| 笔记四态归档策略 | `.agents/notes/README.md` | `:12` proposed / `:13` implemented（事实随代码同步）/ `:14` rejected / `:38-42` 冻结归档 + `scripts/verify-archived-agent-notes.ts` / `:56` `verify-agent-note-format` / `:19` 禁止 `INDEX.md` | VERIFIED |
| 6 个可运行 examples 组合 | `examples/`（顶层） | **目录不存在**；拆为 `apps/cli/config/examples/{github-review,mcp-memory}`、`python/sdk/examples/`，新增 `benchmarks/`（7 项） | **N-A@0.2.0** |
| 原生沙箱模块独立发布 | `native/landlock-run` + 独立 workflow | `native/system`（`native/README.md:5`）；`.github/workflows/node-addon-system.yml` + `node-addon-system-release.yml`；`test:coverage` 前置 `build:native-system`（`package.json:57`） | DRIFTED（路径） |

---

## 附：settings 面（跨篇最高优先级漂移，涉及 digest-02/03/06/08/09/10）

| claim | 旧锚 @0.1.0-rc.5 | 重锚 | 状态 |
|---|---|---|---|
| 旧注册 API `installSection(...)` | `packages/settings/**` | MAIN `packages/settings` **grep 0 命中** | **N-A@0.2.0** |
| 旧命名空间 API `settingsNamespace` | `packages/settings/**` | MAIN `packages/settings` **grep 0 命中** | **N-A@0.2.0** |
| 现行形态：`SettingsForms` 服务 | 无 | MAIN `packages/settings/settings/src/index.ts:223` `export class SettingsForms extends Service`；`:431` `export default SettingsForms` | VERIFIED |
| 现行 descriptor / path op / 冲突错误 | 无 | `settings/src/index.ts:20` `SettingsDescriptor`、`:34` `SettingsDescribeOptions`、`:41` `settings: SettingsForms`、`:45` `SettingsConflictError`、`:81` `SettingsPathOp` | VERIFIED |
| volatile Config 投影（跨代实锚同线） | 旧文述注册式 | AUX `.harness-017rc2-wt/packages/settings/settings/src/index.ts:223/:266` 与 MAIN `:223` 同行号 | VERIFIED（peer-adapt 锚） |

> **写代码时的处置**：凡详解里出现"settings 注册 API"的句子，一律视为 **0.1.0 事实、0.1.7+ 已变**，改读 **peer-adapt**（0.1.7/0.2.0 适配说明），不要照抄 `installSection` / `settingsNamespace`。

---

## 附：0.2.3 漂移对照（2026-11-27 @0.2.3-alpha.2 `4b399c39a6d1`，路径级实测）

> 本表**只登记 0.2.3-alpha.1 的 47 处包级重组中会让本文上面 100 条锚点失效的项**；行号漂移不逐条重验（本侧车仍以 0.2.0-rc.2 为行号基线）。一律 `test -d <new path>` 复核后再引用。

| 面 | 0.2.0 坐标（本文写法） | 0.2.3 实际 | 状态 |
|---|---|---|---|
| DeepSeek 账户/认证 | `packages/credentials/deepseek-account` | `packages/account/deepseek-account` + 新 `packages/account/deepseek-auth` | DRIFTED（域拆分） |
| 动作卡 | `packages/experimental/action-cards`、`experimental/client-ui-action-cards` | `packages/interaction/action-cards`、`packages/client/ui-action-cards` | DRIFTED（转正） |
| 推荐面 | `packages/experimental/{creation,plugin}-recommendations`、`experimental/client-ui-{creation,plugin}-recommendations` | `packages/extensions/{creation,plugin}-recommendations`、`packages/client/ui-{creation,plugin}-recommendations` | DRIFTED（转正） |
| CLI/连接器生态 | 无（0.2.0 不存在） | 新 `packages/connector/` 9 包：`cli-account dingtalk feishu linear notion tencent-docs tencent-meeting wecom upstream-skills` | N-A@0.2.0 → VERIFIED@0.2.3 |
| 连接认证 | 无 | 新 `packages/host/authentication-token`、`host/authentication-desktop` | N-A@0.2.0 → VERIFIED@0.2.3 |
| 工具侧工作目录 | `packages/session/tool-working-directory` | **删除**（`working-directory` 服务保留） | N-A@0.2.3 |
| 旧插件管理设置面 | `packages/client/ui-settings-plugins`、`ui-settings-plugin-inventory` | **删除**（管理面重组；`ui-plugin-manager` 本体仍在） | N-A@0.2.3 |
| Python PTC 运行时 | `packages/experimental/ptc-runtime-python` | **删除**（`packages/ptc-runtime/*` 保留） | N-A@0.2.3 |
| 客户端新包 | 无 | `client/{config,remote-connection,script-realm,script-realm-iframe,ui-connector-account,ui-session-panel,ui-session-status}`、`session/session-persistence-sqlite`、`session-query/tool-session-list`、`mcp/mcp-account`、`util/text-search` | N-A@0.2.0 → VERIFIED@0.2.3 |
| 槽目录（本文多处引用） | `packages/extensions/cordis-client-runner/src/client/slot-catalog.ts` | **路径不变**（blob 换为 `499e54817fd3`；**勿再用 `client/ui-shell/src/catalog` 旧路径**，那是首轮探针误判） | VERIFIED（+1 槽 `conversation.chat.aside`） |
| 插件详情页 DOM 锚 | `PluginManagerPage.tsx:449/:494` | `PluginManagerPage.tsx:679/:729/:843`（`div.detailSections[data-plugin-config]` 在 `:729`；CSS `display:flex` 在 `PluginManagerPage.module.css:1528`） | DRIFTED（行号） |

> 结论纪律：本车是**「加性为主、两处默认值会静默改行为」**的一车——①想在窗口预览里画东西的（新缝 + 新槽，**两半必须成对**）；②构造 `AskUserQuestionRequest`、或自绘提问/审批卡片的（互斥联合 + 两个倒计时）；③依赖旧默认值 `false` 的所有人（**编译期无感，必须在自己的 patch 里显式写值**）。其余零动作。逐条处方见 peer-adapt `VD-030-030-15` ～ `-21`。

---

## 附：0.2.3-alpha.4 漂移对照（2026-12-07 @0.2.3-alpha.4 `da0d984253`，路径级实测）

> 本表只登记 alpha.4 会让上文锚点失效/新增的项。**闸门 `plugin-compatibility.ts`（`2e4ca5736a77`）、`SESSION_FORMAT_VERSION`（4）、根 `engines.node`（`^24.22.3 || >=26.13.1`）本车均未变**——只漂路径与 API 面。行号仍不逐条重验。

| 面 | 旧坐标（上文写法） | 0.2.3-alpha.4 实际 | 状态 |
|---|---|---|---|
| Session 插件行 | `@deepseek-ai/dsh-session` 既是库又是插件 | `@deepseek-ai/dsh-session` = 纯库（root + `/types`，无 `apply`）；插件改 **`@deepseek-ai/dsh-session-store`**（`packages/core/session-store`，默认导出 `SessionStore` 类，提供 `ctx.sessions`） | DRIFTED（拆包） |
| Session 类/工具函数 | `packages/core/session/src/index.ts` 导 `Session`/`foldSurface`/`canonicalHeader`… | 源码行仍在 `packages/core/session/src/*`，但**公开导出迁 `session-store`**；`Session`/`SessionStore` 在库里只是 interface；`/surface`、`/fork`、`/locale/*.json` 子路径删除 | DRIFTED（导出面） |
| Session 构造 | `Session.create` / `Session.fromRestore` / `SessionStore.create|prepare|fork` | 全删；改 **`ctx.sessionData`**（`packages/core/session-data` 抽象 + `packages/session/session-data-persisted` 提供者）的 `create/open/fork` + `ctx.sessions.prepare` + `Session.fromData` | DRIFTED（API 换代） |
| 空 seed 语义 | 空 `seed: []` 在 seq 0 写 `session/end-seed` | **不再写**（与不给 seed 同结果），后续 seq 全体 −1；restore/真 seed/fork 分支不变 | DRIFTED（行为） |
| 槽目录 | `packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`（blob `499e54817fd3`） | **路径不变**；keyed 集合 +2/−1：+`conversation.chat.user-actions`、+`conversation.session.panel.activity.icon`、−`conversation.session.panel.indicator` | DRIFTED（槽增删） |
| 能力缝表 | `docs/capability-seams.md`（alpha.3：+8） | **+10/−1**：+`sessionData` `sessionAutoResume` `toolEnvironments` `environmentOption` `remoteConfig` `sidechat` `imConnector` `imConnectorController` `modelController` `desktopFiles`，−`sessionFileReferences` | DRIFTED（缝增删） |
| 工具执行父上下文 | `ToolExecution.parent: ToolExecutionToken` | `ToolCallParent = { token, environment }`（`packages/core/tools/src/contracts.ts`） | DRIFTED（形状） |
| 插件详情页 DOM 锚 | `PluginManagerPage.tsx:679/:729/:843` | `data-plugin-config` 行号 → **708 / 758 / 894 / 900**（旧 696/745/863/869）；CSS 位置未逐行重验 | DRIFTED（行号） |
| 新增包 | 无 | `core/session-data`、`core/session-store`、`session/session-data-persisted`、`client/ui-react`、`boot/remote-config`、`experimental/{client-ui-environment,client-ui-im-connector,im-connector,im-connector-lark,im-connector-qq,im-telegram-store,session-auto-resume,tool-environment}`、`fs/fs-env`、`util/{bwrap,file-operations}`（+16/−0，419→435） | N-A@0.2.3 → VERIFIED@0.2.3-alpha.4 |
| `ui-primitives` 值导出 | `packages/client/ui-primitives/src/index.ts` | 该文件自 alpha.3 起已不存在（值在 `src/client/index.ts`）；alpha.4 另加 `packages/client/ui-react` 行统一供 react/react-dom | DRIFTED（路径） |

> 结论纪律：本车断裂面**全在 API**（Session 层、Cordis 派发、Remote 命名空间、槽/缝），不在装载判据；逐条处方见 peer-adapt `VD-022-023-20` ～ `-30`。

---

## 附：0.3.0-alpha.1 漂移对照（2026-12-11 @0.3.0-alpha.1 `741a7ae1a5`，路径级实测）

> 本表只登记 0.3.0-alpha.1 会让上文锚点失效/新增的项。**闸门 `plugin-compatibility.ts`（`2e4ca5736a77`，第 12 个连续同 blob tag）、`SESSION_FORMAT_VERSION`（4）、根 `engines.node`（`^24.22.3 || >=26.13.1`）、`vendor/cordis/src/context.ts`（`5cbb27d6c6ed`）本车均未变**——只漂**命名空间归属**。行号仍不逐条重验。

| 面 | 旧坐标（上文写法） | 0.3.0-alpha.1 实际 | 状态 |
|---|---|---|---|
| 执行宿主族（§03/§05 相关） | `packages/experimental/environment*`、`environment-ssh`、`tool-environment`、`fs/fs-env` | **全改 `exec-host*`**：`experimental/{exec-host,exec-host-local,exec-host-ssh,exec-host-ssh-config,tool-exec-host}`、`fs/fs-exec-host`、`experimental/client-ui-exec-host`；缝 `ctx.execHosts`（`packages/experimental/exec-host/src/index.ts:198` 接口 / `:244` `super(ctx,'execHosts')`）、`ctx.toolExecHosts`（`packages/experimental/tool-exec-host/src/service.ts:81`）、`ctx.execHostOption`（`packages/experimental/client-ui-exec-host/src/client/ExecHostOption.tsx`） | DRIFTED（全族改名） |
| 工具执行宿主契约（§02） | `ToolDefinition.environment` / `exec.environment` | `ToolDefinition.host`（`packages/core/tools/src/contracts.ts:122` `ToolHostMode`）、`exec.host`（`:329` `ToolHostTarget`）；`ctx.tools.setHosts`（`packages/core/tools/src/index.ts:512`）；错误类 `HostUnsupportedError`（`contracts.ts:221`）/`HostUnavailableError` | DRIFTED（形状 + 命名） |
| Session State Map（§02/§06） | state 由 `sessionProjections` 持有、`data.evaluateState(def)` | **state 归 `ctx.sessionData`**：`register(...)` 在 `packages/core/session-data/src/data.ts:412`；`getState`（`:204`）/`getStates`（`:211`/`:492`）/`getStatesFromCache`（`:508`）；`SESSION_STATE_UNREGISTERED`（`:271`）；`SessionProjectionRegistry` 在 `packages/session/session-projection/src/index.ts:315`，`register` 落 `ctx.sessionData.register`（`:451`），`getProjections`（`:561`），`snapshot`/`snapshotData` deprecated（`:586`/`:597`） | DRIFTED（归属上移） |
| 投影 checkpoint 六方法 | `sessionProjections.{checkpoint,restore,restoreFloor,viewCheckpoint,hydrate,cachedSnapshot}` | **全删**（`git grep` 在 `packages/session/session-projection/src` 零命中）；替代 `readonlyView().getStates()` / `getProjectionsFromCache` / `getProjections` / `ctx.sessionData.open` | N-A@0.3.0 |
| 投影缓存读 | `sessionProjectionCache.cachedPredecessorTitle(header)` | **删**；替代 `sessionProjections.getProjectionsFromCache(header, keys?, { acceptLowerFormatVersion })` | N-A@0.3.0 |
| Agent 创建（§02/§07） | `AgentLoop.createAgent/resume/createFromData` 公开 | **private**（`packages/core/agent-loop/src/index.ts:472`；工厂注册 `:192`）；对外 `ctx.agents`（`packages/core/agent/src/index.ts:304` `super(ctx,'agents')`）；`CONFIGURED_AGENT_IDENTITIES_KEY` 与 `agent-loop` 的 `agents` 配置**删除** | DRIFTED（权限 + 归属） |
| 子代理 provider（§07） | `SubagentProvider.prepareContinuable()` | **删**；改 `readonly continuable = true` + `inheritsParentContext`；`childSessionMeta(parent, depth, preset)` | N-A@0.3.0 |
| 槽目录（本文多处引用） | `packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`（144 key） | **路径不变**；keyed 集合 **+5/−0** → 149：+`conversation.chat.selection-actions`（`:813`）、+`conversation.session.panel.activity.item.{content,details,status}`（`:2983`/`:3039`/`:3094`）、+`devtools.bottom.tab`（`:3668`） | DRIFTED（槽增） |
| 能力缝表（§03 相关） | `docs/capability-seams.md`（alpha.4：136 缝名） | **139 缝名（+6/−3）**：+`cuaCompanionLauncher` `deviceHub`（`packages/host/device-hub/src/index.ts:28`/`:185`）`execHostOption` `execHosts` `rewind`（`packages/experimental/client-ui-rewind/src/index.ts:19`）`toolExecHosts`；−`environmentOption` `environments` `toolEnvironments`（**全是改名**） | DRIFTED（缝增删） |
| 会话格式（§02） | `packages/core/session/src/types.ts` blob `07afd79c6f1b`，`SESSION_FORMAT_VERSION = 4` | blob `39237f1b4d80`，**值仍 4**；**`SessionOrigin` 由 2 变体变 3 变体**（`'subagent' \| 'side' \| 'rewind'`）→ header SHA 换值 | DRIFTED（事实变，值未变） |
| 持久化契约（§06） | `docs/persistence-catalog.md` blob `5e8fff0d65ed`，65 event | blob `f86a932f8c82`，**65 event（名集合未变）** 但 **7 个 SHA 换值**：`SessionHeader`、`JsonlHeaderLine`、`user/message`、`developer/message`、`agent/inbox/spliced`、`session/title-llm-request`、`workspace-root/change`（后者 `data.environment`→`data.host` 且加 `host?: { id, cwd }`） | DRIFTED（载荷形状） |
| 工作目录投影（§06） | `workingDirectoryEnvironment` / `toolEnvironment` | `workingDirectoryHost`（`packages/session/working-directory/src/index.ts:137`）/ `toolExecHost` | DRIFTED（改名） |
| CWD 上下文行（§02） | `dsh-working-directory` 注册 `Current working directory` 行 | 迁 **`packages/context/working-directory-context`**（`@deepseek-ai/dsh-working-directory-context`）；原包只记录目录与投影 | DRIFTED（职责拆分） |
| 新增包 | 无 | `context/{latest-reminder,working-directory-context}`、`host/device-hub`、`telemetry/host-environment`、`experimental/{app-cast,client-ui-exec-host,client-ui-rewind,client-ui-slot-inspector,cua-animations,exec-host,exec-host-local,exec-host-ssh,exec-host-ssh-config,tool-exec-host}`、`fs/fs-exec-host`、`bundle/sdk-preset`、`client/ui-device-info`、`account/deepseek-chat-import`（+18/−8，435→445） | N-A@0.2.3 → VERIFIED@0.3.0-alpha.1 |
| 插件详情页 DOM 锚 | `PluginManagerPage.tsx:708/758/894/900` | **未漂**（708 / 758 / 894 / 900） | VERIFIED（无变化） |

> 结论纪律：本车断裂面**全在命名空间归属**（exec-host / sessionData state / agents 创建 / sessionPanelActivities），不在装载判据；逐条处方见 peer-adapt `VD-023-030-01` ～ `-15`。⚠ **上界 `<0.3.0-0` 已不覆盖本车**（peer 面唯一实质变化，见 `VD-023-030-15`）。

---

## 附：0.3.0-rc.1 漂移对照（2026-12-13 @0.3.0-rc.1 `bb6cdc3826`，路径级实测）

> 本表只登记 rc.1 会让上文锚点失效/新增的项。**闸门 `plugin-compatibility.ts`（`2e4ca5736a77`，第 13 个连续同 blob tag）、`SESSION_FORMAT_VERSION`（4）、根 `engines.node`（`^24.22.3 || >=26.13.1`）、`vendor/cordis/src/context.ts`（`5cbb27d6c6ed`）、`docs/persistence-catalog.md`（65 event、SHA 全同）、`docs/tool-catalog.md`、`ui-primitives/src/client/index.ts` 本车**全部零 diff**——**这是「零动作车」里唯一需要登记表的一节：只删、只加席、只抬版本串**。行号仍不逐条重验。

| 面 | 旧坐标（上文写法） | 0.3.0-rc.1 实际 | 状态 |
|---|---|---|---|
| `ctx.rewind` 能力缝（§09/§10 相关） | alpha.1 新增 `ctx.rewind`（`packages/experimental/client-ui-rewind/src/index.ts:19`）`RewindController`，`rewind.rewind` Remote | **整包删除**（`git ls-tree -d … packages/experimental/ \| grep rewind` = 空）；`ctx.rewind` 缝 **−1**（139→138）；`api-catalog.ts` 删 `SERVICE_API.rewind` + `TYPE_API.{RewindRequest,RewindResponse}`；`docs/subsystems/session.md` 的 `ctx.rewind — RewindController` 整段消失；`config-catalog.md` 该包行消失 | N-A@0.3.0-rc.1 |
| `SessionOrigin`（§02 会话格式） | alpha.1 三变体 `'subagent' \| 'side' \| 'rewind'` | **不变**（持久化契约不动）——旧 `origin:'rewind'` 会话仍可读；**别把数据面的变体跟着代码一起删** | VERIFIED（无变化） |
| `conversation.chat.user-actions` occupant | `client-ui-rewind RetractAction id 'rewind-retract'` | occupant 列表**清空**，**槽本身仍在**（加性席位无回归） | DRIFTED（occupant） |
| toast 席位 occupant | `client-ui-rewind RewindOverlay id 'rewind.overlay'` | occupant **删除**，槽仍在 | DRIFTED（occupant） |
| 槽目录（本文多处引用） | `packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`（149 key） | **路径不变**；key **+1/−0** → **150**：+`conversation.session.panel.activity.item.actions`（**keyed/session/inline**；catalog 里登记在 activity item 组内）；owner props `SessionPanelActivityItemActionsOwnerProps`（`packages/client/ui-session-panel/src/client/slots.ts:131`），inject 联合 `:355`）。已占 key `subagents`（`client-ui-subagent` 的 `SubagentRowActions`） | DRIFTED（槽增） |
| 能力缝表（§03 相关） | `docs/capability-seams.md`（alpha.1：139 缝名） | **138 缝名（−1）**：删 `rewind`（**唯一真删的缝**，不是改名）；`docs/module-graph.md` 同步删 4 行 | DRIFTED（缝删） |
| `computerUse` Remote（§05/§10 CUA） | 无 `animationsAvailable()` | 新增 `@Remote animationsAvailable(): boolean`（`docs/subsystems/computer-use.md` +5 行）；`@deepseek-ai/dsh-cua` Config +`blockAnimations`（默认 `false`，`packages/experimental/cua/src/index.ts:607` 接口 / `:613` schema）；新实验缝 `ctx.cuaAnimationPreference`（`:586`，由 ui-cua 提供） | N-A@0.3.0 → VERIFIED@0.3.0-rc.1 |
| `docs/config-catalog.md` 源行号 | cua `src/index.ts:591`、cua-animations `src/index.ts:24` | cua `:601`、cua-animations `:25`（各因新增字段/JSDoc 下移） | DRIFTED（行号） |
| vendor 版本串（§01） | vendored Cordis = `4.2.0-alpha.4` | **`4.2.0`**（转正）；同批 18 个 `vendor/**/package.json` 各改版本串，**源码零 diff**（cosmokit 1.10.0 / element 0.3.1 / fetch-file 1.0.4 / group·hmr·include·loader·logger-console 1.2.0 / http 1.6.1 / schemastery 3.20.0 / timer 1.3.0 / im/* 4.0.1–5.0.1） | DRIFTED（版本串） |
| 包结构 | alpha.1：445 包 | **444**（−1 无新增 = 删 `experimental/client-ui-rewind`） | DRIFTED（删包） |
| 指南目录 | alpha.1：277 篇 | **278**（+1 `client-ui-rewind-removed`，挂 `docs/upgrade-guide/v0.3.0-alpha.1/` 而**删包落地在 rc.1**——目录名≠落地版本第五例） | DRIFTED（+1） |
| 插件详情页 DOM 锚 | `PluginManagerPage.tsx:708/758/894/900` | **未漂** | VERIFIED（无变化） |

> 结论纪律：本车是**零动作车**——除「用过 rewind 的」与「要挂活动行尾操作/联动 CUA 动画的」，其余插件**代码面零改动**；声明面只需为 `next` 通道补 `0.3.0-rc.1` 枚举行（上界若已是 `<0.4.0-0` 则天然覆盖）。逐条处方见 peer-adapt `VD-030-030-01` ～ `-07`。

## 附：0.3.0-rc.2 漂移对照（2026-12-17 @0.3.0-rc.2 `3c8592f541`，路径级实测）

> 本表只登记 rc.2 会让上文锚点失效/新增的项。**闸门 `plugin-compatibility.ts`（`2e4ca5736a77`，第 14 个连续同 blob tag）、`SESSION_FORMAT_VERSION`（4）、根 `engines.node`（`^24.22.3 || >=26.13.1`）、`vendor/cordis/src/context.ts`（`5cbb27d6c6ed`）、`llm/src/error.ts`、`ui-primitives/src/client/index.ts`（`3972af8732`）、`docs/tool-catalog.md`、`packages/settings|skill/src/index.ts` 本车全部零 diff**；`docs/persistence-catalog.md` 与 `docs/config-catalog.md` blob 变了但**事实零变化**（只把 `Sources:` 的 `file:line` 收成 `file`）。行号仍不逐条重验。

| 面 | 旧坐标（上文写法） | 0.3.0-rc.2 实际 | 状态 |
|---|---|---|---|
| CUA bundle（§05/§10 CUA） | `@deepseek-ai/dsh-cua-bundle`（`packages/experimental/cua-bundle`，含 `cua.patch.yml`）——「可选实验 bundle」 | **整包删除**；Computer use 改由内置设置行 `ui-cua` 的 **`enabled: Volatile<boolean>`（默认 `false`）** 提供（`packages/computer-use/cua/src/index.ts:602` 接口 / `:615` schema / `:631`-`:632` `ctx.reflect.provide('cuaEnabled', …)` + onChange）；退役 patch 替代 = **`@deepseek-ai/dsh-web-app/cua.patch.yml`**（`packages/bundle/web-app/cua.patch.yml`）；profile 启动自动迁移 = **`packages/boot/app-boot/src/migrate-cua.ts`**（新增） | N-A@0.3.0-rc.2 |
| CUA 包群路径（§05/§10 多处链接） | `packages/experimental/{cua,cua-macos,cua-windows,cua-mcp,cua-animations,app-cast}`、`packages/experimental/frame-forwarding` | **`packages/computer-use/`** 同名 + **`packages/shared-texture/frame-forwarding`**（7 个 `package.json` 重命名 R089–R097，**包名不变**）；`experimental/` 子目录 89→**81** | DRIFTED（迁址） |
| `docs/config-catalog.md` 的 cua 源路径 | `packages/experimental/cua/src/index.ts:601` | **`packages/computer-use/cua/src/index.ts`**（**行号也不再写**——全 catalog 的 `source` 链接本车起统一去 `:line`） | DRIFTED（路径 + 去行号） |
| 槽目录（本文多处引用） | `packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`（150 key） | **路径不变**；key **+1/−0** → **151**：+`plugins.item.control`（**keyed/root**，`slot-contract.ts:168`，已占 key `ui-cua`，`replaceRisk: shadows-shipped-ui`）；`plugins.item`（`:166`）occupant +`cua ComputerUseSettings id 'ui-cua'`；`plugins.bundle.activation`（`:156`）与 `plugins.bundle.config`（`:174`）各清掉 `cua … key '@deepseek-ai/dsh-cua-bundle'` | DRIFTED（槽增 + occupant） |
| 能力缝表（§03 相关） | rc.1：138 缝名 | **仍 138 缝名**（数量零变化）；仅 4 行源码路径改写为 `packages/computer-use/…` / `packages/shared-texture/frame-forwarding` | VERIFIED（事实无变化） |
| 插件详情页 DOM 锚 | `PluginManagerPage.tsx:708/758/894/900` | **`711 / 761 / 897 / 903`**（+3 平移）；CSS `PluginManagerPage.module.css` **零 diff**，`.detailSections` 仍 `display:flex; flex-direction:column`——**排误**：本行内旧表 `:206` 写的 `module.css:1528` 是更早的实测值，rc.2 实测 `.detailSections` 在 **`:1604`** | DRIFTED（行号） |
| 包结构 | 旧台账：rc.1 = 444 包（窄口径） | 本表按 `packages/**/package.json` **全量**计数：rc.1 **453** → rc.2 **452**（净 **−1** = 7 重命名 + 1 删除）；**两种口径不能相加或互证**（旧台账 445→444 那类数字是更窄的统计范围） | DRIFTED（迁址/删包） |
| 官方 bundle 分档表（§06 插件管理器） | CUA 挂 Experimental 徽标；`experimental-auto-review` 在「更多」 | `EXTENSION_BUNDLES` −`cua-bundle` +`experimental-auto-review`；`MORE_BUNDLES` −auto-review；`EXPERIMENTAL_BUNDLES` −`cua-bundle` −`cua-mcp`；`HIDDEN_BUNDLES` 成员未变（仅顺序） | DRIFTED（清单） |
| 指南目录 | rc.1：278 篇 | **280**（+2：`v0.3.0-rc.1/cua-bundle-retired`（**挂已过去版本目录而落地在 rc.2**——第六例）、`v0.3.0-rc.2/cua-native-cleanup`） | DRIFTED（+2） |
| `docs/subsystems/computer-use.md` | 「可选实验 bundle」「挂在 `packages/experimental/…` 的链接」 | 介绍语改「**macOS/Windows 可用，在 Plugins → Built-in plugin settings 打开**」；链接全改 `packages/computer-use/…`；删「决策记录」链接；`cua-mcp` 段改「launcher 首次使用时从模板初始化」 | DRIFTED（正文重写） |

> 结论纪律：本车**不是零动作车，但动作面很窄**——①写过/抄过 `dsh-cua-bundle` 的（含 profile patch）；②按**宿主内部路径**指 `packages/experimental/cua*` 的（走包名的导入不受影响）。可选动的是新槽 `plugins.item.control`。`data-plugin-config` 行号是消耗品，别写进断言。逐条处方见 peer-adapt `VD-030-030-08` ～ `-14`。

## 附：0.3.0-rc.3 漂移对照（2026-12-16 @0.3.0-rc.3 `181d6850ad`，路径级实测）

> 本表只登记 rc.3 会让上文锚点失效/新增的项。**闸门 `plugin-compatibility.ts`（`2e4ca5736a77`，第 **15** 个连续同 blob tag）、`SESSION_FORMAT_VERSION`（4）、根 `engines.node`（**值**仍 `^24.22.3 || >=26.13.1`，只改 `version` 行）、`vendor/cordis/src/context.ts`（`ctx.root` 形态）、`llm/src/error.ts`、`ui-primitives/src/client/index.ts`、`docs/tool-catalog.md`、`docs/persistence-catalog.md`（超时不写持久化事件）、`packages/settings|skill/src/index.ts` 本车全部零 diff**；`data-plugin-config` 行号**未漂**。行号仍不逐条重验。

| 面 | rc.3 坐标（路径级映射） | 状态 |
|---|---|---|
| 能力缝表（§03 任务/能力路由） | `docs/capability-seams.md` 缝表行 **138 ⇒ 140**，新增 **`ctx.appCastOverlays`**（`seam`，owner `app-cast` / 消费方 `cua-animations`）——旧锚「138 行」失效 | DRIFTED（+1 缝） |
| 槽目录（本文多处引用） | `slot-catalog.ts` 路径不变；key **151 ⇒ 152**，新增 `app-cast.overlay`（`keyed` / `scope root`，`declaredBy` = `shell.overlay` children，`mount.ts:32`） | DRIFTED（+1 key） |
| 应用投屏（§05 CUA / app-cast 段） | 预览从「video + FloatLayer + 独立原生窗口指针」变为视频之上的 keyed 叠加层槽 `app-cast.overlay`；设计依据 `.agents/notes/implemented/architecture/2026-12-14-app-cast-post-effects.md` | DRIFTED（结构变） |
| 提问面（§提问/user-questions 段） | `packages/interaction/user-questions/src/types.ts`（`AskUserQuestionRequestEvent` 改互斥联合）；新增 `question-deadline.ts`（`QuestionDeadline`） | DRIFTED（+1 文件） |
| CUA 配置面（§05 CUA） | `packages/computer-use/cua/src/index.ts` **615 ⇒ 637**（`enabled` schema 默认值翻转）；`cua/src/config.ts` 新增 `approvalTimeoutMs`、`:50` 的 `offerSkill` 同步翻转——解释见 `VD-030-030-16` / `-17` | DRIFTED（+22 行号） |
| 工作目录面（§CWD / working-directory 段） | `working-directory-context` 从「无 Config」变为有 `Config.required?: boolean`；`docs/subsystems/working-directory-context*` 增加语义说明 | DRIFTED（新 Config） |
| 工具面（§06 工具目录 / preset） | `packages/bundle/{web-app,sdk-preset}/presets/chat.patch.yml` 各 **+8 行**（`tool-registry-native.allow` / `optional-working-directory-context`）——处置见 `VD-030-030-18` | DRIFTED（+16 行） |
| `docs/config-catalog.md` | 条目 **207 ⇒ 209**（+`tool-registry-native` `Config.allow`、+`working-directory-context` `Config.required`） | DRIFTED（+2） |
| 包结构 | **452 ⇒ 452**：零增删、零重命名（`computer-use/cua-animations` 的 `tsconfig.{client,host}.json` / `tsdown.config.ts` 是双 compile 工程，不是新包） | VERIFIED（无变化） |
| 指南目录 | **280 ⇒ 283**（+3 篇全挂 `v0.3.0-rc.2/` 目录、全落地在 rc.3）——第七例见 `VD-030-030-20` | DRIFTED（+3） |
| `docs/subsystems/computer-use.md` | 正文改为「available on macOS and Windows **and on by default**」+ cordis-catalog 段新增 `ctx.appCastOverlays` | DRIFTED（正文） |
| 插件详情页 DOM 锚 | `PluginManagerPage.tsx` **711 / 761 / 897 / 903**（rc.2 值同，未漂），CSS 零 diff | VERIFIED（无变化） |

> 结论纪律：本车是**「加性为主、两处默认值会静默改行为」**的一车——①想在窗口预览里画东西的（新缝 + 新槽，**两半必须成对**）；②构造 `AskUserQuestionRequest`、或自绘提问/审批卡片的（互斥联合 + 两个倒计时）；③**依赖 `ui-cua.enabled` / `offerSkill` 旧默认值 false 的所有人**——编译期无感，必须在自己的 patch 里显式写值。其余零动作。逐条处方见 peer-adapt `VD-030-030-15` ～ `-21`。

## 附：0.3.0-rc.4 漂移对照（2026-12-18 @0.3.0-rc.4 `22a53e17f6`，路径级实测）

> 本表只登记 rc.4 会让上文锚点失效/新增的项。**闸门 `plugin-compatibility.ts`（`2e4ca5736a77`，第 **16** 个连续同 blob tag）、`SESSION_FORMAT_VERSION`（4）、根 `engines.node`（**值**仍 `^24.22.3 || >=26.13.1`，只改 `version` 行）、`vendor/cordis/src/context.ts`、`settings`/`skill` 包 `src/index.ts`、`docs/{tool,persistence,config}-catalog.md`、缝 140、槽 152、`ui-primitives` 导出面、`llm/error.ts`、指南 283、包 452→452 全部零 diff**——上文锚点原样成立。

| 面 | rc.4 坐标（路径级映射） | 状态 |
|---|---|---|
| shell/tool-bash 工具（§03 shell 能力缝） | `packages/shell/tool-bash/src/index.ts`：`BashToolArgs.description?: string`（`:73`）；`validateCommandArgs` 只在传入时拒空白（`:115`）；`presentBashCall(args: BashToolArgs)` 省略时不写 `description`/`content`（`:149`、`:162`）；`:656` 把模型 schema 的 `required` 补回 `['description','command']` | DRIFTED（参数契约变） |
| Client 终端卡模型（§10 GUI） | `packages/client/ui-tool/src/client/tool/models/terminal-card-model.ts`：`shellCall(block, parsed)`（`:200`）；传入非法 description → `null`（`:210`）；省略时仅 `name==='bash'` 且结果 `meta.cwd` 绝对才算一次性命令（`:214`、`:215`） | DRIFTED（识别判据变） |
| `docs/config-catalog.md` / 工具目录 / 缝 / 槽 / 持久化 | 全部零 diff | VERIFIED（无变化） |
| 包结构 / 指南 | 452 ⇒ 452；指南 283 ⇒ 283（+0 篇） | VERIFIED（无变化） |
| 会话快照 | `snapshots/session/bash-tool-turn/session.v4.jsonl` 去掉 `description`（assistant 消息 / chunk / `tool/call` 三处）——不是持久化格式变化 | 仅快照 |

> 结论纪律：本车是**零必做车**——只走公开 `ctx.*`、只消费官方 bash 工具的插件零动作；需读的只有直接构造 `bash` 工具参数的回放器/脚本（`VD-030-030-22`）与复刻终端卡识别的自定义 UI/测试（`VD-030-030-23`）；零 diff 清单见 `VD-030-030-24`。

## 附：0.3.0-rc.5 漂移对照（2026-12-24 @0.3.0-rc.5 `42235f1263`，路径级实测）

> 本表只登记 rc.5 会让上文锚点失效/新增的项。**闸门 `plugin-compatibility.ts`（`2e4ca5736a77`，第 17 个连续同 blob tag）、`SESSION_FORMAT_VERSION`（4）、根 `engines.node`（**值**仍 `^24.22.3 || >=26.13.1`，只改 `version` 行）、能力缝（140）、槽目录（152）、`vendor/cordis/src/`（未动）、`docs/{tool,persistence,config}-catalog.md`、`llm/src/error.ts`、`settings`/`skill` 包核心**全部零 diff。车体 472 files / +749 / −530（450 个 `package.json` 仅 `version` 行，非 package.json 22 个）。

| 面 | rc.5 坐标（路径级映射） | 状态 |
|---|---|---|
| shell/tool-pwsh 工具（§03 shell 能力缝） | `packages/shell/tool-pwsh/src/index.ts`：`PwshToolArgs.description?: string`（`:85`）；`validatePwshArgs` 只在传入时拒空白（`:142`）；内联 `presentCall` 省略时不写 `description`（前景 `:617`）/`content`（后台 `:611`）；`:640` 返回 `{ ...tool, parameters: { ...tool.parameters, required: ['description', 'command'] } }`（模型 schema 仍必填） | DRIFTED（契约放宽） |
| Client 终端卡模型（§10 GUI） | `packages/client/ui-tool/src/client/tool/models/terminal-card-model.ts`：`shellCall` 只接 `bash`/`pwsh`（`:201`）；省略 description 时 `oneShot = 'kind' in block && recordedAbsolutePath(block.meta, 'cwd') !== undefined`（`:214`，**去掉了 `name === 'bash'` 限定**）；`PROMOTED_MARKER`（`:255`）；`isSpilledShellCall` 改名扩义为 **`isStatuslessShellCall`**（`:264`，判据 `:271`）；`terminalCardModel` 通用行短路 `:352`。`bash-sample.tsx` 只跟改导入名（`:12`/`:63`）。`ui-tool/src/client/index.ts` 与 `package.json` `exports` 未改 | DRIFTED（扩工具 + 改名 + 新判据） |
| 工具 README / 快照 / 预览 fixture | `packages/shell/tool-pwsh/README{,.zh}.md`、`packages/client/ui-tool/README{,.zh}.md`、`packages/experimental/webworker-runtime/README{,.zh}.md` 改句；新增 `snapshots/session/pwsh-omitted-description/`；`vfs-example-fixture.ts` 新增 `preview-pwsh`/`preview-pwsh-failed`/`preview-bash-promoted`/`preview-pwsh-promoted`，e2e 断言 `exit code 3` 与转后台 `[data-terminal]` 计数 0 | 仅文档/测试数据 |
| `docs/config-catalog.md` / 工具目录 / 持久化 / 缝 / 槽 | 全部零 diff | VERIFIED（无变化） |
| 包结构 / 指南 / DOM 锚 | 452 ⇒ 452；指南 283 ⇒ 283（+0 篇）；`data-plugin-config` 行号仍 `711/761/897/903`（`PluginManagerPage.tsx` 零 diff） | VERIFIED（无变化） |

> 结论纪律：本车是**零必做车**——只走公开 `ctx.*`、只消费官方工具的插件零动作；需读的只有直接构造 `pwsh` 参数的回放器/脚本（`VD-030-030-25`）与复刻终端卡识别的自定义 UI/测试或深导入 `isSpilledShellCall` 的代码（`VD-030-030-26`）；零 diff 清单见 `VD-030-030-27`。数据层 `source-analysis/v0.3.0-rc.5/`，迁移见 `v0.3.0-migration.md` §二十二。

## 附：0.4.0-alpha.1 漂移对照（2026-12-24 @0.4.0-alpha.1 `e018ed8b99`，路径级实测）

> 本表只登记 alpha.1 会让上文锚点失效/新增的项。**闸门 `plugin-compatibility.ts` blob 仍 `2e4ca5736a77`（第 18 个连续）但版本串换线（`<0.4.0-0` 拒载 → `<0.5.0-0`）；`SESSION_FORMAT_VERSION` 仍 4（`types.ts:93`）；根 `engines.node` 值仍 `^24.22.3 || >=26.13.1`；`llm/error.ts` 与 `settings/src/index.ts` 零 diff；`ctx.root` 仍 property**。车体 rc.5→alpha.1 **5486 files / +159633 / −100495**，`vendor/` 80 files / +4612 / −666；**36 篇指南一次性新增（+1 删）**——多个上文锚点整体换代。

| 面 | alpha.1 坐标（路径级映射） | 状态 |
|---|---|---|
| 能力缝表（§03 任务/能力路由） | `docs/capability-seams.md` 缝表行 **140 ⇒ 141**：**+`ctx.auxiliaryModel`**（core，owner `auxiliary-model`）、**+`ctx.execHostPolicy`**（service，owner `exec-host-policy`，`ctx.toolExecHosts` 改名）、**+`ctx.worktreeUi`**（service，owner `client-ui-worktree`）；**−`ctx.toolExecHosts`**、**−`ctx.workflowEngine`**。`ctx.execHostOption` owner 改 `client-ui-exec-host`；`ctx.worktrees` 消费方 +`client-ui-worktree` +`experimental-client-ui-forge`；`ctx.ptcRuntime` 消费方去 `workflow-ptc`（文件 +42/−35） | DRIFTED（+3/−2） |
| 槽目录（本文多处引用） | `packages/extensions/cordis-client-runner/src/client/slot-catalog.ts` 路径不变；key **152 ⇒ 160**（+574/−157）：+`conversation.hero.headline`（hoc/root）、+`conversation.hero.workspace.mark`（list/session）、+`conversation.input.model.teamIcon`（single/session）、+`plugins.bundle.settings`（list/root）、+`plugins.item.preview`（keyed/root）、+`plugins.section.detail`（keyed/root）、+`sidebar.right.tab.document.office.pdf.action`（keyed/session）、+`sidebar.workspaces.header.action`（list/root）、+`workspace.dialogs.directoryFlow`（single/root）；**−`connectors.actions`**（list/root，rc.5 登记于 `:135`） | DRIFTED（+9/−1） |
| 持久化（§02 会话 / JSONL 解析） | `docs/persistence-catalog.md`（+305/−219）：event **65 ⇒ 66**，+`event:environment/change`（SHA `720aefd2…`）；**SHA 换值 ×5**：`assistant/attempt`、`assistant/message`、`compaction/summary`、`llm/retry`、`turn/end`；删 Workflow payload 类型表（`WorkflowAgentOutcome`/`WorkflowStopReason` 等）；`llm/retry` 失败原因加 `traceId?`、`max-tokens` 带 `maxTokens?`；`SESSION_FORMAT_VERSION` 仍 4 | DRIFTED（+1 event / 5 SHA） |
| 客户端 primitives 导出面 | `packages/client/ui-primitives/src/client/index.ts`（该包的位置仍是 `client/index.ts`，`src/index.ts` 依旧不存在）：**+4 / −0**：`FailureNotice`、`useRetryNotice`（`./FailureNotice.tsx`）；`useRetryMenu`、`type MenuRetry`（`./useRetryMenu.tsx`） | DRIFTED（纯加性） |
| cordis 层（§01 / vendor） | vendor 18 包抬到 `*-alpha.3` 家族：cordis `4.2.1` ⇒ **`4.2.2-alpha.3`**。**不再只是版本串**：`vendor/cordis/src/` 6 文件 +58/−36——关联服务键 `.`→`:`（`remote:<ns>`/`connection:authentication`/`uiSession:<name>`，属性读仍点号；静默归一是临时的）、`ctx.on/once` 第三参须 `EventOptions` 对象（`true` 不再 prepend）。`vendor/cordis/src/context.ts` blob 变但 `ctx.root` 仍 property | DRIFTED（行为变） |
| Agent / 子代理面（§07 / §04） | `@deepseek-ai/dsh-agent`：工厂合并为 `AgentFactory.start(ownerCtx, request)`、删 `agentCarrier`（→ `@deepseek-ai/dsh-scope` 的 `scopeTarget(agent, agent)`）、`ctx.agents.register` 删（测试改 `@deepseek-ai/dsh-agent-loop-testkit` 的 `registerTestAgent`）；`agent/request-error` → **`agent/request-finish`**（`reason: FinishReason`、`config: LlmCallConfig`；删 `RequestErrorAction`）；`@deepseek-ai/dsh-subagent` 删 `parentAgentOptionsForDelegation`、子代理去 `outputSchema`；`@deepseek-ai/dsh-jobs` 的 `JobRegistry` 新增抽象 `detach(id, caller?)`、`JobEvent` +`'detached'` | DRIFTED（改名/删除/新增） |
| LLM 辅助面（§04 LLM / §05 设置） | 新包 `@deepseek-ai/dsh-auxiliary-model`（`packages/llm/auxiliary-model`）+ 新 core 缝 `ctx.auxiliaryModel`；标题/Timeline/翻译默认改走 DeepSeek Flash（账号→API key→主模型）；配置迁 `auxiliary-model-session-title`/`-timeline-report`/`-translation`；翻译 provider → `llm`、`llmTimeoutMs`/`llmMaxOutputTokens`、`LlmTranslationSpec`；退役字段让插件校验失败不启动 | DRIFTED（新增 + 配置换代） |
| 执行主机策略（§03 / §05 execution） | `@deepseek-ai/dsh-tool-exec-host` → **`@deepseek-ai/dsh-exec-host-policy`**（`packages/experimental/exec-host-policy`）；插件 id `tool-exec-host` → `exec-host-policy`；缝 `ctx.toolExecHosts` → `ctx.execHostPolicy`；投影 `toolExecHost` → `execHostPolicy`；runtime-context `exec-host-policy:current`；`ExecHostSelectionError`/`EXEC_HOST_SELECTION_INVALID`、`HOST_NOT_ALLOWED`、`WORKTREE_HOST_UNSUPPORTED`；`allowHostSwitch` 删；会话级允许主机列表默认仅本机；`SkillLookupOptions.hostIsOnlyMachine` 默认 `false`；`packages/experimental/client-ui-exec-host` 的 New Session 选项移除改 host workspaces 并要求 `workspaces` 设置 | DRIFTED（改名 + 授权反转） |
| 工具面（§06 工具目录 / preset） | `docs/tool-catalog.md` 工具包行 **39 ⇒ 37**：删 `@deepseek-ai/dsh-tool-ralph`（`ralph`）、`@deepseek-ai/dsh-tool-workflow`（`workflow`）两整段；`@deepseek-ai/dsh-tool-exec-host` 行 → `@deepseek-ai/dsh-exec-host-policy`（`change_host`/`list_host` 不变，Requires +`ctx.fs`）；删 `@deepseek-ai/dsh-agent-tool-presentation`（自定义 profile/preset 直写 `tool-registry-native`/`tool-registry-ptc`，删 `config.mode`）；删 `ctx.workflowEngine`；打开 profile 自动移除 `@deepseek-ai/dsh-experimental-ralph-bundle` | DRIFTED（工具面 −2 包 + 选择器退役） |
| Workspace / Schedule 持久化与客户端 | `workspace` 存储域 v3（workspace 拥有 environment 列 directories；`Workspace.path`/`status()` 删；旧版拒读）；`schedule` 存储域 v3（`workspaceId`）；`workspace/follow`/`IWorkspaces`/UI 注入面带 environment（baseline+increment）；新包 `@deepseek-ai/dsh-session-environment`；worktree 拆出 `ctx.worktreeUi` + `@deepseek-ai/dsh-client-ui-worktree`（`forgePanel` 的 worktree 相关 Remote → `worktreeUi`） | DRIFTED（数据结构换代） |
| 工具详情页 / 插件管理器 DOM 锚 | `packages/client/ui-plugin-manager/src/client/PluginManagerPage.tsx`：`data-plugin-config` 行号 **711 / 761 / 897 / 903 ⇒ 578 / 629 / 861 / 866**（`unified.section` ×2、`css.detailSections`、`css.detailSection`）；`PluginManagerPage.module.css` 599 行改动，`.detailSections` 仍在且仍 flex，CSS `:1604` ⇒ **`:1739`**；`PluginManagerPage.tsx` 1816 行规模改动 | DRIFTED（行号 −133… + 类名换代） |
| 包结构 | **452 ⇒ 450**（全量 `packages/**/package.json`；净 −2 = +6 新增 / −8 删除）：+`dsh-client-ui-code-viewer`、+`dsh-progress-updates`、+`dsh-client-ui-worktree`、+`dsh-exec-host-policy`、+`dsh-auxiliary-model`、+`dsh-session-environment`；−`dsh-tool-exec-host`（改名）、−`dsh-tool-ralph`、−`dsh-experimental-ralph-bundle`、−`dsh-tool-workflow`、−`dsh-workflow`、−`dsh-workflow-ptc`、−`dsh-client-ui-workflow-run`、−`dsh-agent-tool-presentation` | DRIFTED（+6/−8） |
| 指南目录 | **283 ⇒ 318**（+36 / −1）：新增挂 `v0.3.0-rc.2/` ×7（`agent-testing-register`、`chat-session-stats`、`pi-ai-1-10-model-catalog`、`pi-image-dimensions`、`session-fork-origin-removed`、`session-fork-stored-cut`、`session-persistence-fork-continuation`）、`v0.3.0-rc.3/` ×5（`exec-host-allowed-hosts`、`exec-host-policy-rename`、`exec-host-workspaces`、`session-history-events`、`workflow-ralph-removal`）、`v0.3.0-rc.4/` ×13（`agent-factory-start`、`agent-request-finish-event`、`compaction-basic-retain-keys`、`compaction-summary-output-room`、`credentials-required-at-startup`、`cua-normalized-coordinates`、`cua-system-input-requests`、`forge-worktree-split`、`session-directory-readers`、`session-persistence-deletion-members`、`ssh-connect-timeout`、`subagent-results`、`tool-registry-selector`）、`v0.4.0-alpha.1/` ×11（`agent-carrier`、`auxiliary-models`、`cordis-associate-colon`、`cordis-event-options`、`job-registry-detach`、`new-file-preview-removal`、`pi-ai-1-11-model-catalog`、`subagent-parent-options`、`workspace-client-environments`、`workspace-environment`、`workspace-identity-by-id`）；删除 `v0.2.3-alpha.4/exec-host-ssh-node-runtime/` 三件套 | DRIFTED（+36/−1，指南目录名与落地版本彻底脱钩） |

> 结论纪律：本车是**跨 minor 开线车，不能一小步跳过**——①先抬上界到 `<0.5.0-0`（`VD-030-040-01`）；②Cordis `:` 关联服务键 / `EventOptions` / 删导入（-05/-06）；③被删的包与行、被改名的服务与错误码、被删的事件（-07/-08/-10/-12）；④不可逆的 Workspace/Schedule 存储域 v3 先备份（-09）；⑤`auxiliary-model` 新设置行（-11）；⑥其余 17 篇指南按面查（-13）。数据层 `source-analysis/v0.4.0-alpha.1/`，迁移主位 `plugin-framework/v0.4.0-migration.md`，台账锚点见 `maintenance/skill-anchor-map.yaml`。

## 附：0.4.0-alpha.2 漂移对照（2026-12-27 @0.4.0-alpha.2 `22f5e5ba5f`，路径级实测）

> 本表只登记 alpha.2 会让上文锚点失效/新增的项。**闸门 `plugin-compatibility.ts` blob 仍 `2e4ca5736a77`（第 19 个连续）；`SESSION_FORMAT_VERSION` 仍 4（`types.ts:93`）；根 `engines.node` 值仍 `^24.22.3 || >=26.13.1`；`llm/error.ts`、`settings/src/index.ts`、`ui-primitives/src/client/index.ts`、`PluginManagerPage.tsx/.module.css` 全部零 diff**。车体 2447 files / +54553 / −39509。**勘误**：上一段（alpha.1）写「`ctx.root` 仍 property」有误——`vendor/cordis/src/context.ts` 自 alpha.1 起就是 **symbol-only `ctx[Context.root]`**（`static readonly root: unique symbol = symbols.root`），alpha.2/alpha.3/rc.1 实测相同。

| 面 | alpha.2 坐标（路径级映射） | 状态 |
|---|---|---|
| 能力缝表（§03 任务/能力路由） | `docs/capability-seams.md` 缝表行 **141 ⇒ 148（+7 / −0）**：**+`ctx.forge.status`、`ctx.forge.actions`、`ctx.forge.code`、`ctx.forge.review`、`ctx.forge.discussion`、`ctx.forge.viewer`**（皆 `service`，owner `experimental-forge`，由 `ctx.forge` 拆出的六域子服务）；**+`ctx.sessionSearch`**（`seam`，owner `session-search`，提供者 `session-search-sqlite`）。`ctx.forge` 仍在（描述收窄为 providers register + URL/head/readiness），`ctx.sessionQuery` 仍在（描述改引 `ctx.sessionSearch`）。计数 `^\| .ctx` | DRIFTED（加性 + 方法搬家） |
| 槽目录（本文多处引用） | `packages/extensions/cordis-client-runner/src/client/slot-catalog.ts` 路径不变；key **160 ⇒ 161（+1 / −0）**：**+`conversation.input.reference.icon`**（`kind: 'keyed'`、`scope: 'session'`；装饰性 draft reference 图标，key = source 名；ownerProps `reference: string`、`size: number`、`className: string \| undefined`；`declaredBy: an entry in 'conversation.composer.bar' (client-ui-conversation)`；`keyDomain: open`、`occupants: []`、`replaceRisk: none`；源 `packages/client/ui-conversation/src/client/contract/slots.ts:354`）。**非计数改动**：`shell.overlay` 的 `occupants` 增 `client-ui-plugin-recommendations FailureToast id 'plugin-recommendations.failure'`（`@:6547`）；`sidebar.workspaces` 的 `ownerProps` 增 `collapsed: boolean`（「Whether the sidebar is closed, including a drawer that retains its wide layout」）；`ui-conversation/src/client/contract/slots.ts` 多个 slot source 行号 +12 左右（`352→364`、`357→369`、`368→380`、`373→385`、`378→390`、`388→400`、`397→409`、`402→414`、`409→421`）；`ui-sidebar-documentpreview/.../document/contract.ts:98→:102`、`:89→:91` | DRIFTED（加性 + 行号） |
| 持久化（§02 会话 / JSONL 解析） | `docs/persistence-catalog.md`（+142/−141；blob `93e0f3c4d6` ⇒ `7fff2492eb`）：**event 66 ⇒ 66（无增删）**，**11 个 event SHA-256 换值**：`agent/inbox/spliced`（`bbaf3b54…`⇒`064abf4a…`）、`assistant/attempt`（`da51ffee…`⇒`d21d617b…`）、`assistant/message`（`774afd28…`⇒`a45a0132…`）、`compaction/summary`（`4dcb5686…`⇒`f151c803…`）、`developer/message`（`25e87e1f…`⇒`2e8625ba…`）、`session/title-llm-request`（`72bf31bd…`⇒`934873e3…`）、`system/message`（`ed3b0ee8…`⇒`59f8cd63…`）、`team/message/queued`（`21fb6a90…`⇒`9119de82…`）、`tool/ptc-dispatch`（`d66e11dd…`⇒`ea9f50a8…`）、`tool/result`（`7c9f44e9…`⇒`17192b50…`）、`user/message`（`a0a395e3…`⇒`41f33aa1…`）；共享 payload 类型 SHA 重算；**除 SHA/anchor 外无字段文字改动** | DRIFTED（SHA 换值 ×11） |
| 客户端 primitives 导出面 | `packages/client/ui-primitives/src/client/index.ts` blob 仍 `a3bffe2075`，导出 **224 不变**（零 diff） | UNCHANGED |
| cordis 层（§01 / vendor） | vendor 18 包抬到 `*-alpha.4`：cordis `4.2.2-alpha.3` ⇒ **`4.2.2-alpha.4`**。**有实质源码改动**：`vendor/cordis/src/context.ts` +11 行（`Namespace<C,N>` 类型、`std: Namespace<this,'std'>`、`this.reflect.namespace('std')`）、`vendor/cordis/src/reflect.ts` +35 行（`NamespaceHandler` Proxy + `namespace(name)` 返回 disposer：`ctx[name].*` → `name:*` 服务）、`vendor/cordis/src/fiber.ts` +46 行（`get signal(): AbortSignal`、`task<T>(callback)` 活动任务；卸载时 abort 后 `await Promise.allSettled(tasks)`；非运行态抛 `CordisError('INACTIVE_EFFECT')`）；`vendor/timer/src/index.ts` 服务键 `timer` ⇒ **`std:timer`**（`super(ctx,'std:timer')`、`ctx.mixin('std:timer', …)`），**`ctx.timer` 消失 → `ctx.std.timer`**；`vendor/hmr/src/index.ts` 2 行。**`ctx.root` 仍 symbol-only** | DRIFTED（硬断裂：timer 改键） |
| Agent / 子代理面（§07 / §04） | `@deepseek-ai/dsh-agent-loop` 删 `ctx.agentLoop.create()` → `ctx.agents.create({ sessionId, agentOptions, meta })` 返回 `AgentHandle`（取 `handle.agent`，`dispose()` 后 `ctx.agents.get(id)` 为 `undefined`）；`@deepseek-ai/dsh-subagent` 本地 fork 继承到 `startActivation()` 时全部已录事件（排除进行中 step），`session.inheritedEventCount` 定位子自有事件，带预设的 `turn/start` 被继承后子 `ctx.agentPresets.select()` 报 **`agent-preset/locked`**；`TeamService.Config(raw).defaultEnabled` 变活引用（`.get()`），teamwork 菜单开关写 `agent-team.defaultEnabled` | DRIFTED |
| LLM / 辅助面（§04 LLM / §05 设置） | `@deepseek-ai/dsh-llm/src/types.ts`（本车无 `/types` 迁移，那是 alpha.3）：import `@deepseek-ai/dsh-attachment/types`；`@deepseek-ai/dsh-compaction-basic` 触发点改 `floor(min(W×thresholdRatio, W − headroomTokens))`、默认 0.9 / 32768、`maxTokens` 默认 65536、`minSummaryTokens` 校验（`headroomTokens < 21846` 特例）；错误码集合 `llm/error.ts` 零 diff | DRIFTED（行为/默认值） |
| 执行主机 / Workspace | Workspace Files 六 RPC 改 `(sessionId, WorkspaceLocation { path, hostId? }, ...)`、`WorkspaceFileScope.workspaceRoot` 删改 `roots: {host,rootDir}[]`；`sessionFileAddress`/`fileAddressFor` 支持 `?host=<hostId>`；`officeKit.render`/`officePreview.open` 要绝对路径 + 本地 root；`workspace/session-stop` 负载 `{ sessionId }` ⇒ **`{ sessionIds }`**（`SessionStopRequest`），永久删除也派发，job kill 理由 `session stopped`；`@deepseek-ai/dsh-ptc-runtime-node` 删 `executionMode`/`scriptPersistence`/`replScoped` 与 `./configuration`，只走 `scoped-repl` | DRIFTED |
| 工具面（§06 工具目录 / preset） | `docs/tool-catalog.md` 工具包行 **37 ⇒ 37**，唯一 diff：`@deepseek-ai/dsh-tool-session-query` 的 Requires 增 **`ctx.sessionSearch`**；模型工具 `session_search`/`session_event_search` 删 `availability`/`event_types`/`event_surfaces`/`surfaces`、加 `fields`；Remote 删一元 `session/search` → 流式 `session/searchStream`（`matches` 帧 + `done` 帧） | DRIFTED（1 行 + 工具参数 + Remote） |
| 客户端组合 / 滚动标记 | 新包 `@deepseek-ai/dsh-client-commands`（`client/commands`）与 `@deepseek-ai/dsh-client-input-trigger`（`client/input-trigger`）；`ui-commands` 不再提供 `ctx.commandUi`（定义来自 `@deepseek-ai/dsh-client-commands/client`）、`ui-input-trigger` 不再提供 `inputTriggers`；`conversation.view` 的 `data-conversation-overscroll`/`data-conversation-scroll-anchor` 只认 scrollport、`data-conversation-composer-overlay` 删除 | DRIFTED |
| 工具详情页 / 插件管理器 DOM 锚 | `PluginManagerPage.tsx` blob `4abaf53fb0`、`.module.css` blob `1261004605` 均零 diff：`data-plugin-config` 行号仍 **578 / 629 / 861 / 866** | UNCHANGED |
| 包结构 | **450 ⇒ 457**（全量 `packages/**/package.json`；+7 新增 / −0 删除）：+`@deepseek-ai/dsh-client-commands`（`client/commands`）、+`@deepseek-ai/dsh-client-input-trigger`（`client/input-trigger`）、+`@deepseek-ai/dsh-session-search`（`session-search/session-search`）、+`@deepseek-ai/dsh-session-search-sqlite`（`session-search/session-search-sqlite`）、+`@deepseek-ai/dsh-typert-api-extractor`（`typert/api-extractor`）、+`@deepseek-ai/dsh-util-text-detection`（`util/text-detection`）、+`@deepseek-ai/dsh-util-text-secrets`（`util/text-secrets`）；sync 窄口径 441 ⇒ 448 | DRIFTED（+7） |
| 指南目录 | **318 ⇒ 333**（+15 / −0）：`v0.4.0-alpha.1/compaction-pressure-trigger` ×1（挂上一车目录、落地本车）+ `v0.4.0-alpha.2/` ×14（`agent-loop-create`、`client-commands`、`conversation-scroll-marks`、`cordis-std-timer`、`cua-helper-build`、`explicit-hostid-workspace-files`、`forge-service-domains`、`input-trigger`、`ptc-remove-execution-mode`、`session-search-remote-stream`、`session-search-service`、`subagent-fork-step`、`team-menu-default`、`workspace-session-stop-session-ids`）；另 `v0.3.0-rc.4/compaction-summary-output-room/guide.md` 仅数值文字改动 | DRIFTED |
| locale / `ctx.root` / settings / skill 缝 | `locale` 面零事实变化（`scripts/shipped-locales.ts` blobs 不变）；`vendor/cordis/src/context.ts` blob 变（上述新 API）但 `ctx.root` 仍 symbol-only；`settings/src/index.ts` 零 diff；`packages/skill/skill/src/index.ts` blob 不变 | UNCHANGED（除 cordis 新增 API） |

> 结论纪律：本车是**线内功能面大车**——①先改 Timer 注入键 `'timer'` → `'std:timer'`、`ctx.timer` → `ctx.std.timer`（`VD-030-040-15`）；②Forge 调用方 + provider 照 `VD-030-040-16` 迁六子服务并处理 `findByHead` 的 `ForgeFailure`；③session 搜索改 `searchStream` + 工具参数改 `fields`（`-17`）；④PTC 删三键与 `./configuration`（`-18`）；⑤`ctx.agentLoop.create` → `ctx.agents.create`（`-19`）；⑥Workspace Files `{ path, hostId? }` + `session-stop { sessionIds }`（`-20`）；⑦数据面刷新：缝 148、槽 161、11 个 SHA、包 457、指南 333（`-24`）。枚举式 `engines.dsh` 补 `0.4.0-alpha.2`。

## 附：0.4.0-alpha.3 漂移对照（2026-12-27 @0.4.0-alpha.3 `aea4633933`，路径级实测）

> 本表只登记 alpha.3 会让上文锚点失效/新增的项。**闸门 blob `2e4ca5736a77`（第 20 个连续）；`SESSION_FORMAT_VERSION` 仍 4（`types.ts:93`）；`engines.node` 值不变；`vendor` 零 diff（仍 `*-alpha.4`）；`slot-catalog.ts`、`persistence-catalog.md` SHA、`primitives`、`error.ts`、`settings`、`locale`、`tool-catalog.md`、`PluginManagerPage.tsx/.module.css` 全部零 diff**。车体 805 files / +5259 / −1902。

| 面 | alpha.3 坐标（路径级映射） | 状态 |
|---|---|---|
| 能力缝表（§03 任务/能力路由） | `docs/capability-seams.md` 缝表行 **148 ⇒ 147（+0 / −1）**：**移除表行 `ctx.config`**（原 `service`，owner `client-config`，备注 Types-only declaration；该表行连同 mermaid `svc_config` 节点与 `pkg_client_config --> svc_config`、`pkg_client_modules --> svc_config` 两条边一起删）。**非 API 删除**：`packages/client/config/src/types.ts` 的 `declare module '@deepseek-ai/cordis' { interface Context { config: SyncedConfigService } }` 挪到 `packages/client/config/src/client/index.ts`（+15 行；`apply(_ctx?: Context)`），`ctx.config` 仍由 `client-modules` 提供 | DRIFTED（表行 −1，API 仍在） |
| `SESSION_FORMAT_VERSION` / 会话类型 | `packages/core/session/src/types.ts` blob `a269c9e65a` ⇒ `c48a251f7c`，值仍 **4**（`:93`）；diff 仅类型 import 从 `@deepseek-ai/dsh-llm` 改 `@deepseek-ai/dsh-llm/types` | blob-only |
| 槽目录 / DOM 锚 / 持久化 SHA / primitives / errors / settings / 工具目录 / locale | 全零 diff：槽 **161**、DOM 锚 `578/629/861/866`、event **66**（SHA 全不变）、primitives 224、errors 54、工具包行 37、locale 不变 | UNCHANGED |
| skill 缝（§03 / §07） | `packages/skill/skill/src/index.ts` blob `26cf15277b` ⇒ `0cd81af599`，diff 仅 `declare module '@deepseek-ai/dsh-llm'` → `'/types'`；`ctx.skills` 注册面/API 不变 | blob-only |
| LLM 类型面（§04 LLM） | `packages/llm/llm/src/types.ts`：import `@deepseek-ai/dsh-attachment/types`；`./index` 侧移出一批 type-only 再导出（`ContextFormed`、`SystemMessage`、`AssistantStreamRecord`、`LlmCallConfig`、`LlmCallConfigAdapterDefaults` 等由 `./types` 集中；`./types` 导出 alpha.2 已有）；`packages/core/tools/src/types.ts` 新 `declare module '@deepseek-ai/dsh-llm/types' { interface MessageSourceMap { 'tool-registry': { kind: 'tool-registry' } } }`；`packages/llm/llm/src/request-images.ts` 同步。**官方指南：四张 map 的 `declare module` 改 `'@deepseek-ai/dsh-llm/types'`，同编译别混用两个模块名** | DRIFTED（TS 类型） |
| cordis 层 / vendor | 零 diff（cordis `4.2.2-alpha.4`、timer `1.3.2-alpha.4` 等全族不变）；`ctx.root` 仍 symbol-only | UNCHANGED |
| 客户端 / transcript | `packages/client/ui-conversation/src/client/skeleton/ConversationRoot.module.css`（+33）、`InputBar.tsx`（+18/−14）、`InputBar.module.css`、`ui-workspace/.../WorkspaceBrowser.module.css`、`ui-chat/.../ChatView.module.css`、`ui-theme/src/styles/focus.css` 等样式微调；新增 `benchmarks/transcript-restyle-browser/*`；`packages/client/modules/src/boot-graph.ts` 新内部模块、`index.ts` 收缩；`ui-primitives/src/client/input-modality.ts` 新内部文件（**未进 index 导出**）；新内部闸 `scripts/verify-cordis-context-isolation.ts`。落地指南 `v0.4.0-alpha.2/transcript-width-variables`：Chat 消息列重置 `--dsh-chat-content-width`/`--dsh-composer-card-max-width`，列内渲染器改 `100%` + `--dsh-chat-bubble-max-width` | DRIFTED（客户端 CSS 行为） |
| 指南目录 | **333 ⇒ 335**（+2 / −0）：`v0.4.0-alpha.2/transcript-width-variables`（挂上一版本目录、**本车落地**）+ `v0.4.0-alpha.3/llm-type-map-declarations` | DRIFTED（+2） |
| 包结构 | **457 ⇒ 457**（0 增 0 删；sync 窄口径 448 不变） | UNCHANGED |

> 结论纪律：本车对外**只剩两类动作**——①TypeScript 插件把 LLM map 的 `declare module` 改 `'@deepseek-ai/dsh-llm/types'`（`VD-030-040-25`）；②`conversation.chat.node` 等消息列渲染器把宽度变量换成 `100%` / `--dsh-chat-bubble-max-width`（`-26`）。其余是内部性能/CSS/基准与缝表行搬家（`-27`）。枚举式 `engines.dsh` 补 `0.4.0-alpha.3`。

## 附：0.4.0-rc.1 漂移对照（2026-12-27 @0.4.0-rc.1 `a27af8b272`，路径级实测）——**零动作车**

> **全部 16 个受监视面零事实 diff**：闸门 `plugin-compatibility.ts` blob 仍 `2e4ca5736a77`（第 **21** 个连续）；`SESSION_FORMAT_VERSION` 仍 4（`types.ts:93`）；`engines.node` 值不变；缝 **147**；槽 **161**；event **66**（SHA 全不变）；`primitives` 224；`errors` 54；`settings`、`locale`、`PluginManagerPage` DOM 锚 `578/629/861/866`、`skill` 缝、`tool-catalog` 37、`ctx.root` symbol-only 全部不变；包 **457**（0/0）；指南 **335**（+0）。车体 477 files / +494 / −486 = **473 个 `package.json` 只改 `version`（→ `0.4.0-rc.1`）+ 4 个文案/测试文件**（`packages/client/ui-settings-models/src/client/locales.ts` 8 语 `welcomeBody` 去掉「0.2 版本」措辞、`apps/web/tests/scaffold.ts`、`apps/web/tests/expected/onboarding-deepseek-config/welcome.expected.md`、`packages/client/ui-settings-models/tests/welcome-notice.client.spec.tsx`）。

| 面 | rc.1 坐标（路径级映射） | 状态 |
|---|---|---|
| cordis 层 / vendor | 18 个 `package.json` 仅改 `version`（`git diff --shortstat alpha.3 rc.1 -- vendor/` = 18 files / +18 / −18，非清单文件 0）：cordis `4.2.2-alpha.4` ⇒ **`4.3.0`**、cosmokit `1.10.2-alpha.4` ⇒ `1.11.0`、schemastery `3.20.2-alpha.4` ⇒ `3.21.0`、timer `1.3.2-alpha.4` ⇒ `1.4.0`、http `1.6.3-alpha.4` ⇒ `1.7.0`、loader/include/group/hmr/logger-console `1.2.2-alpha.4` ⇒ `1.3.0`、element `0.3.3-alpha.4` ⇒ `0.4.0`、fetch-file `1.0.6-alpha.4` ⇒ `1.1.0`、im adapter-lark/adapter-qq/adapter-telegram/element/markdown `4.0.3-alpha.4` ⇒ `4.1.0`、im core `5.0.3-alpha.4` ⇒ `5.1.0`。**`vendor/**/src` 零文件改动** | 仅版本串转正 |
| 其余全部面 | 同 alpha.3（见上表）；唯一行为可见差异是欢迎弹窗 8 语文案不再带版本号 | UNCHANGED |

> 结论纪律：**零动作车**——没有需要插件作者改的代码；只用枚举式 `engines.dsh` 的插件补 `0.4.0-rc.1` 一行；不要因为「cordis 4.3.0」去适配新行为（源码与 alpha.4 相同，`VD-030-040-28` / `-29`）。

## 附：0.4.0-rc.2 漂移对照（2026-12-30 @0.4.0-rc.2 `29eacede0b`，路径级实测）——**维护车：POSIX 新文件默认 0644**

> 来源：`dsh-v0.4.0-rc.1 → dsh-v0.4.0-rc.2`（commit `29eacede0b60be1d4943f53ab40854d55a207ffd`，npm 2026-12-29 19:51:58 +08），587 files / +2868 / −742（官方 tarball 快照仓 diff）。**受监视 16 面只有 `guides` 真变（+1：335→336）**；`engines` 仅 blob 变（值不变）；其余 14 面零 diff。闸门 blob `2e4ca5736a77`（第 **22** 个连续）；`SESSION_FORMAT_VERSION` 仍 4（`types.ts:93`）；`engines.node` 值 `^24.22.3 || >=26.13.1` 不变。

| 面 | rc.2 坐标（路径级映射） | 状态 |
|---|---|---|
| 指南目录 | **335 ⇒ 336**（+1 / −0）：新增 `docs/upgrade-guide/v0.4.0-rc.2/new-text-file-permissions/guide.md`（+ zh + i18n.yaml）——POSIX 上 `write`/`apply_patch`/`ctx.fs.writeText` 新建文本文件默认 mode `0644`（原 `0600`），替换已有文件保留原 rwx 位；敏感文件 `umask 077` 或 `mkdir -m 700` 私有目录 | DRIFTED（+1） |
| 能力缝表（§03 任务/能力路由） | `docs/capability-seams.md` **零 diff**：缝 **147** 不变 | UNCHANGED |
| 槽目录 / DOM 锚 / 持久化 / primitives / errors / settings / locale / 工具目录 / skill 缝 | 全零 diff：槽 **161**、DOM 锚 `578/629/861/866`、event **66**（SHA 全不变）、primitives 224、errors 54、工具包行 37 | UNCHANGED |
| cordis 层 / vendor | 零 diff（仍 cordis `4.3.0` 稳定线家族）；`ctx.root` 仍 symbol-only | UNCHANGED |
| 文件权限实现（§05 执行世界） | `packages/fs/*`（`fs`、`fs-local`、`fs-exec-host` 测试）、`packages/util/file-operations/src/index.ts`：`writeText`/`writeBytes`/`apply_patch` 新文件创建模式改 `0644`（与指南一致） | DRIFTED（行为） |
| 包结构 | **457 ⇒ 457**（0 增 0 删） | UNCHANGED |

> 结论纪律：本车唯一作者动作 = POSIX 新建文本文件默认 `0644`（`VD-030-040-30`）；只用枚举式 `engines.dsh` 的插件补 `0.4.0-rc.2` 一行。其余不用改。

## 附：0.4.1-alpha.1 漂移对照（2026-12-30 @0.4.1-alpha.1 `c66d095128`，路径级实测）——**0.4.1 线开线 · 作者面向断裂回归**

> 来源：`dsh-v0.4.0-rc.2 → dsh-v0.4.1-alpha.1`（commit `c66d0951286d8351e85186dc50d660ae2703ba4c`，npm 2026-12-29 21:36:14 +08），3996 files / +64766 / −27442。闸门 blob `2e4ca5736a77`（第 **23** 个连续）；`SESSION_FORMAT_VERSION` 仍 4（`types.ts:93`）；`engines.node` 值不变。vendor `4.3.0`→**`4.3.1-alpha.1`** 家族（61 files / +266 / −223，cordis src 实改）。

| 面 | alpha.1 坐标（路径级映射） | 状态 |
|---|---|---|
| 能力缝表（§03 任务/能力路由） | `docs/capability-seams.md` 缝 **147 ⇒ 149（+2 / −0）**：+`ctx.cuaTools`、+`ctx.deepseekAccountNotifications`（皆为加性新缝，新包 `dsh-tool-cua` / `dsh-deepseek-account-notifications` 提供） | DRIFTED（+2） |
| 槽目录 / DOM 锚 | `packages/extensions/cordis-client-runner/src/client/slot-catalog.ts`：槽 **161 ⇒ 163（+2 / −0）**：+`permission.confirmation.content`、+`tool.call.annotation`；`PluginManagerPage.tsx` 零 diff，DOM 锚仍 `578/629/861/866` | DRIFTED（+2） |
| 客户端 primitives | `packages/client/ui-primitives/src/client/index.ts`：导出 **224 ⇒ 229（+5 / −0）**：`DisclosureAccessoryProvider`、`DisclosureAccessoryProviderProps`、`PermissionIconAutoReviewOffMedium`、`PermissionIconAutoReviewOffRegular`、`RiskConfirmationRemember` | DRIFTED（+5） |
| 持久化 / errors / settings / locale / skill 缝 | event **66**（SHA 全不变）；`llm/error.ts` 零 diff（错误码 54）；`settings/settings/src/index.ts` 与 `skill/skill/src/index.ts` 零 diff（`settings` 仅 sync 面 blob 变，受监视事实未变）；locale 零 diff | UNCHANGED（settings blob-only） |
| cordis 层 / vendor | `vendor/cordis/src`：`CordisError`→`FiberError`、`INACTIVE_EFFECT`→`NOT_LIVE`/`DISPOSED`、`fiber.uid` 弃用→`fiber.id`、`assertActive`→`assertLive`、`runtime.fibers` 变 `Set`、bail/serial 遇 `false` 即停、`isBailed` 移除、fiber signal 同步 abort；版本 `4.3.0`⇒`4.3.1-alpha.1`（cosmokit 1.11.1-alpha.1、schemastery 3.21.1-alpha.1、timer 1.4.1-alpha.1、http 1.7.1-alpha.1、loader 1.3.1-alpha.1）；**`ctx.root` 仍 symbol-only（形态未变）** | DRIFTED（行为 / 导出） |
| 指南目录 | **336 ⇒ 353**（+17 / −0），全挂 `v0.4.1-alpha.1/`：agent-preset-select、auto-review-response-review、browser-binary-results、cordis-bail-result、cordis-fiber-error、cordis-fiber-liveness、cordis-fiber-signal、cua-preset-tools、deepseek-credential-sources、file-creation-mode、inbox-admitting-projection、local-shell-providers、pi-ai-1-12-model-catalog、schedule-cleanup、session-modes、sidebar-text-preview、workspace-installation-directory | DRIFTED（+17） |
| 工具目录（§03/§08 工具路由） | `docs/tool-catalog.md` 变（工具包行增量）；`source-analysis/v0.4.1-alpha.1/README.md` 数据面速查 | DRIFTED（数据层） |
| 包结构 | **457 ⇒ 460（+3 / −0）**：`packages/account/deepseek-account-notifications`（`@deepseek-ai/dsh-deepseek-account-notifications`）、`packages/computer-use/tool-cua`（`@deepseek-ai/dsh-tool-cua`）、`packages/shell/shell-local`（`@deepseek-ai/dsh-shell-local`） | DRIFTED（+3） |

> 结论纪律：本车**不是零动作车**。作者动作按 `VD-030-041-01`~`-15`：Cordis fiber 改名/语义（-02）、`agentPresets.select`（-03）、CUA preset opt-in（-04）、默认 `ptc` + Creator 移除（-05）、`writeText` 必填 `FsWriteOptions`（-06）、`SessionSnapshot.inbox`（-07）、本地 shell 共享 peer（-08）、DeepSeek 账号服务收敛（-09），以及 Auto/浏览器 Blob/pi-ai/schedule/sidebar/workspace 六篇（-10~-15）。数据面：槽/导出/缝/包 +2/+5/+2/+3，指南 +17。枚举式 `engines.dsh` 补 `0.4.1-alpha.1`；区间上界 `<0.5.0-0` 保持。

## 附：0.4.1-alpha.2 漂移对照（2027-01-02 @0.4.1-alpha.2 `361c7c02`，路径级实测）——**0.4.1 线内维护车 · 首个官方永久删除 API**

> 来源：`dsh-v0.4.1-alpha.1 → dsh-v0.4.1-alpha.2`（commit `361c7c02f1cdfd9afb63042cbbdf7f909d127754`，npm 2027-01-01 18:23:36 +08），2033 files（tree 级精确；行数未考——partial clone 禁全树 blob 懒取）。闸门 blob `2e4ca5736a77`（第 **24** 个连续）；`SESSION_FORMAT_VERSION` 仍 4；`engines.node` 值不变。vendor cordis `4.3.1-alpha.1`→**`4.3.1-alpha.3`**（41 files）。

| 面 | alpha.2 坐标（路径级映射） | 状态 |
|---|---|---|
| Workspace Client 删除面（§03/§08 删除路由） | `packages/api/workspace-controller/src/client/model.ts`：`IWorkspaces.deleteSession(sessionId)`（`:327`）+ `WorkspaceSnapshot.deletingSessionIds`（`:53`）+ `capabilities`（`:55`）；`WorkspaceSessionDeleteError`；**a1 同路径零命中（归属实测）** | DRIFTED（新 API，实现者必填） |
| 能力缝表（§03 任务/能力路由） | `docs/capability-seams.md` 缝 **149 不变**（零 diff） | UNCHANGED |
| 槽目录 / DOM 锚 | `slot-catalog.ts` blob 变、key 集 **163 不变**（blob-only）；`PluginManagerPage.tsx` 零 diff，DOM 锚仍 `578/629/861/866` | UNCHANGED（blob-only） |
| 客户端 primitives | `packages/client/ui-primitives/src/client/index.ts`：导出 **229 ⇒ 232（+3 / −0）**：`webImagePreviews`、`WebSourceImageView`、`WebImagePreview`（WebBlock 图片预览族，加性） | DRIFTED（+3） |
| 持久化 / errors / settings / locale / skill 缝 | event 66（SHA 全不变）；`llm/error.ts` 零 diff（错误码 54）；locale/skill 缝零 diff。⚠ `MCP_INSTRUCTIONS_TOO_LARGE` 移除在 errors 监视面外（指南级） | UNCHANGED |
| cordis 层 / vendor | `vendor/cordis`：`4.3.1-alpha.1`⇒`4.3.1-alpha.3`（41 files）；8 篇指南族：class dispatch 改 effect 构造 + `isConstructor` 移除、`Plugin`→`Component`、fiber thenable（`settle`/`snapshot`）+ 精确 reject、`ctx.get` 去 `strict`、listener 返 `Disposable<void>`、注册表迁 symbol keys（旧名 deprecated）、`fiber.inject`→`setInject()`；**`ctx.root` 仍 symbol-only（形态未变）** | DRIFTED（内部 API） |
| 指南目录 | **353 ⇒ 365**（+12 / −0）：11 篇挂 `v0.4.1-alpha.1/`（api-session-removed-event、cordis-class-dispatch、cordis-component-type、cordis-fiber-failure、cordis-fiber-settle、cordis-get-visibility、cordis-listener-disposer、cordis-symbol-hosts、mcp-oversized-instructions、web-search-default-search-api、workspace-session-delete-client）+ 1 篇挂 `v0.4.1-alpha.2/`（cordis-fiber-inject） | DRIFTED（+12） |
| 工具目录（§03/§08 工具路由） | `docs/tool-catalog.md` 变：web_search 增 `type: web\|image` + `image` 参数（3056→3094 行）；镜像基线冻结 0.2.1-rc.4 未同步 | DRIFTED（数据层） |
| 包结构 | **460 ⇒ 461（+1 / −0）**：`packages/util/file-lock`（`@deepseek-ai/dsh-file-lock`，跨进程互斥：POSIX flock / Windows named semaphore） | DRIFTED（+1） |

> 结论纪律：本车作者动作按 `VD-030-041-16`~`-19`：实现 `IWorkspaces`/构造 Snapshot/Baseline 的补 `deleteSession` + `capabilities` + `deletingSessionIds`（-16）、primitives 加性免改（-17）、Cordis 内部面按 8 篇指南改（-18）、`api-session/removed` 对账 + MCP 码分支删除（-19）。数据面：导出 +3、包 +1、指南 +12。枚举式 `engines.dsh` 补 `0.4.1-alpha.2`；区间上界 `<0.5.0-0` 保持。
