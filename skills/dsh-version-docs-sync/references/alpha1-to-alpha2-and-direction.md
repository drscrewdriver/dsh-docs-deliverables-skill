# 0.2.3 线：alpha.1 → alpha.2 精确断代 + 方向研判（2026-11-27）

> 基线：`dsh-v0.2.3-alpha.1`（`d98f5d685192`，03:45Z）→ `dsh-v0.2.3-alpha.2`（`4b399c39a6d1`，09:57Z）——**同日双车，间隔约 6 小时**。
> 取证仓：`<ws>/deepseek-harness`（完整克隆，44 tag，非 shallow）。
> 本篇填的是此前的一句粗糙结论：「alpha.2 = packages 3 文件全注释，零行为变化」。**前半句对，后半句不对。**

## 一、alpha.1 → alpha.2 到底改了什么（逐文件实测）

总量：**488 文件 / +806 / −707**。其中 413 个是 `package.json` 的版本行，实质 **75 个文件**。

按性质归四类（无一类是「插件契约面」）：

| 类 | 文件数 | 内容 | 是否行为变化 |
|---|---|---|---|
| `.agents/notes/**` 文档 | 15 | 内部治理论述更新（含 Node 地板的 note 重写） | 否（但对理解方向有用） |
| `.github/workflows/*` + CI 脚本 | 30 | CI 固定版本跟进、`ci.yml` +9/−6 | **是**（CI 行为） |
| `docs/**` + `python/**` + `AGENTS.md` | 15 | Node 迁移指南落地（3 语）+ 文档版本串 | 否 |
| **构建/发布工具** | ~8 | `run-gates.ts`、`build-exe-for-python-sdk.ts`、`primary-runtime/lock.json`、`pnpm-workspace.yaml` | **是** |

`packages/` 之下确实只有 3 个文件，且全为 v8-ignore 注释措辞——但那 3 个注释改的**内容**恰好是本次运行时统一的结论句（见 §二）。

## 二、alpha.2 的真实主题：**把所有分发载体钉到同一个 Node 版本**

这是 alpha.2 唯一的实质变更，而且是跨四个面的工程动作：

| 面 | alpha.1 | alpha.2 | 含义 |
|---|---|---|---|
| `scripts/primary-runtime/lock.json` | `nodeVersion: 24.21.0` | **`24.22.3`** | 桌面主运行时钉的 Node 换版（5 个平台 sha256 全换） |
| `pnpm-workspace.yaml` | `electron@44.7.0` + `node-addon-require-builtin@0.1.9` | **`electron@44.11.5`** + `0.1.10` | Electron 换代（44.11.x 内嵌 Node 24.22.3，"Node/V8 fingerprint" 变了，原生 addon 必须跟着发版） |
| `scripts/build-exe-for-python-sdk.ts` | Node 是**自由档位** `node24-<platform>-<arch>`（只校验 `/^node\d+$/`） | **钉死 `primaryLock.nodeVersion`**，拒绝非 `node24` 档 | Python SDK 单文件可执行不再"大概是 24 就行"，而是与桌面主运行时**同一个精确 release** |
| `scripts/run-gates.ts` | `BUILD_BACKED_NODE_COMPAT_VERSION = '24.9'`；靠版本号前缀决定是否跑重闸 | **`'24.22.3'`**；改为显式 `DSH_NODE_COMPAT_BUILD=1` 开启，且 Node 不精确相等就直接 throw | 重闸从"版本号推断"变成"显式声明"，避免主车道跑同一版本时误触发重建（会删掉待测产物） |
| `pnpm-workspace.yaml` overrides | 无 undici 锁定 | `undici@^6→6.29.1`、`^7→7.30.2`、`^8→8.12.4` | 每个已安装的 undici 大版本都钉到最新安全版 |
| `packages/{app-boot,hmr,ptc-runtime-node}` 3 文件 | "CI coverage runs Node 24 v2; the Node 24.0 matrix exercises the v1 adapter" | **"supported Node releases use v2; the v1 adapter serves Node before 24.12, below the supported floor"** | 结论句：v1 私有模块加载器适配器在受支持运行时上**已不可达** |

**一句话**：alpha.1 把 Node 地板抬到 `^24.22.3 || >=26.13.1`（声明），alpha.2 把这个地板**落实到每一个运行时载体**（源码/npm/桌面/Python SDK 可执行文件），并把 v1/v2 模块加载器的双分支收敛成单分支。

> 顺带否掉一条旧口径：alpha.2 **不是**「纯版本 bump + 注释」。CI 与构建工具的行为真的变了；只是这些变化不落在插件契约面上。

## 三、0.2.3 线的方向：六个可验证的信号

不看宣传语，只看**代码里的动作**。每条都给了可复核的计数。

### 信号 1｜「声明能力」→「实际落实」：地板不是写出来的，是钉出来的

alpha.1 只改声明（`engines.node`），alpha.2 才把桌面 lock、SDK exe、CI 矩阵、undici overrides **四处同时**对齐到同一个精确 release。
同类动作在 0.2.2 也出现过（`useAnchoredPosition` 删除边界精确到 rc.2）。

**方向读法**：这条线的官方工程习惯是「声明先行、落实次车」。**判断一个能力是否真的可用，看第二车。**

### 信号 2｜托管运行时统一：从「四个分发形态」收敛到「一个 Node 指纹」

源码 / npm / 桌面 / Python SDK 可执行文件，此前各自跟不同 Node：
- 桌面 24.21.0
- SDK exe：node24 任意版
- CI 兼容道 24.9
- `engines.node` `>=24.9.0`

现在全部 = **24.22.3**（或 26.13.1+，同 undici 修复版本）。原生 addon 的 fingerprint 也随之换代（0.1.9 → 0.1.10）。

**方向读法**：DSH 在把「同一份代码在哪个 Node 上跑」这件事**从可能性收敛成事实**。对插件作者的含义是：**运行时差异不再是可用的兼容借口**——你在桌面能跑的，在 npm/SDK 装出来的也是同一个 Node。

### 信号 3｜模型工具面「少而强」：删工具、并工具、不删能力

`docs/tool-catalog.md` 的工具包列表 rc.5 → alpha.2：**37 → 37**（数量不变），但成分换了：

| 动作 | 具体 |
|---|---|
| 删 | `tool-working-directory`（**模型失去「任意 cd」能力**：`working_directory({cd})` 可跳到任何存在的目录；保留的是 worktree 受限移动 `enter_worktree`/`exit_worktree`——它们**仍是模型工具**，但走宿主池、钉 commit、每次记 `workspace-root/change`） |
| 删 | `action-cards` 的**工具包行**（`propose_action` 工具删除，包本身还在、迁 `interaction/`）：卡片改由模型在**最终回答末尾写 fenced ```action-card 块**产出，从记录的 answer 文本解析，不再走一次工具调用 |
| 并 | `create_worktree` → 并入 `enter_worktree`；`cordis_inspect_list`/`_query` → 合并成 `cordis_inspect` |
| 并 | `office-docx/pptx/xlsx` 三 skill → 单个 `office` skill |
| 增 | `tool-session-control`、`tool-session-list`（**会话控制进模型面**——让它能直接发消息/列会话） |

**方向读法**：**能力面在收窄，控制面在扩张。** 模型能碰的"副作用操作"（改工作目录）被撤掉，交回 Host；而"读与协调"（会话列表、给别的会话发消息）被放开给模型。这是把模型从"能动文件系统的人"往"能在会话间协调的人"挪。

### 信号 4｜默认收紧（default-deny）：安全边界的默认值在翻

三个独立证据，方向一致：

| 面 | 变化 | 证据 |
|---|---|---|
| Web 路由 | 默认**要求认证**（此前默认放行），默认 Token 登录移入 Provider | 指南 `v0.2.2-rc.2/connection-page-peer` |
| 文件观察 | `fs-observation-policy` 在 base bundle 里 **`disabled: true`** | `packages/bundle/base/cordis.patch.yml`（alpha.2 实读） |
| 写边界 | workspace-write 边界跟随会话工作目录，而非最初项目根 | 指南 `v0.2.2-rc.4/workspace-write-boundary-follows-root` |

**方向读法**：**把"默认可用"改成"默认不可用，显式开"。** 对插件作者意味着：任何"我假设它默认开着"的代码都在变成 bug；对部署意味着自建环境要自己配认证。

### 信号 5｜所有权上移：插件不再自己管"渲染与状态"

三处结构性收权，都是同一个方向——**把碎片化的执行权收到宿主**：

| 面 | 从 | 到 |
|---|---|---|
| 客户端样式 | 每个 bundle factory 自己 `document.createElement('style')` | **renderer 在应用挂载时统一安装**（`meta.stylesheets`，`data-plugin` + `data-path`） |
| 会话目录 | 模型工具 `working_directory` | **Host 操作**（`enter_worktree`/`exit_worktree`/forge 面板/SDK `setWorkingDirectory`），每次记 `workspace-root/change` |
| plan 状态 | 插件内 `foldPlanMode(events)` 手折 | `ctx.sessionProjections.register(...)` 投影承载 |

**方向读法**：**插件在变薄**——它声明"要什么/是什么"，宿主决定"怎么装"。这也解释了为什么 `settings.plugins.tab` 与两个设置业包被删：设置面的所有权整体回收。

### 信号 6｜生态连接器整域进线：`connector/` 是这一版最大的新增

`0.2.3-alpha.1` 新开 `packages/connector/` 域 9 包：`cli-account`、`dingtalk`、`feishu`、`linear`、`notion`、`tencent-docs`、`tencent-meeting`、`wecom`、`upstream-skills`。

配套：`ctx.cliAccounts` / `ctx.connectorAccounts` / `ctx.upstreamSkills` 三条新缝，加上 `host/authentication-{token,desktop}`。

**方向读法**：**从"agent 运行时"扩到"agent 接进企业协作工具"**。Tencent Docs/Meeting、钉钉、飞书、Notion、Linear 一起进线，不是在做一个通用 MCP 适配，而是**按具体产品做一等公民包**。同时 `upstream-skills`（"注册前零动作"）暗示要消费外部 CLI agent 的技能集——即 **DSH 想当"接别人家 agent 技能"的那一层**。

### 附带观察：实验区在"清理"而不是"扩张"

`packages/experimental/` 包数 **63 → 59**（净减 4），但构成大幅换血：

- **出（8 个）**：`action-cards`、`client-ui-action-cards`、`client-ui-creation-recommendations`、`client-ui-plugin-recommendations`、`creation-recommendations`、`personalized-recommendations`、`plugin-recommendations` → **转正**到 `client/`、`interaction/`、`extensions/`；`ptc-runtime-python` → **删除**
- **进（4 个）**：`cua-mcp`、`cua-windows`、`forge-gitlab`、`timeline`

**方向读法**：实验区**在做毕业制**——7 个包毕业、1 个被砍、4 个新进。净减少意味着这一版是**收口版**（把积累的东西定下来），不是铺摊子版。下一轮的看点应该是进的那 4 个（CUA 跨平台 + forge 多托管商 + timeline）。

## 四、把方向合成一句

> **0.2.3 线在把 DSH 从"能跑 agent 的框架"收紧成"按宿主规则跑、能接进企业工具链、且在所有分发形态上行为一致的 agent 平台"。**

三个抓手：
1. **一致性**（同一 Node、同一 loader、同一 host/authentication）— 用 alpha.1+alpha.2 两车完成
2. **收权**（样式/目录/设置/plan 状态回宿主）— 插件变薄
3. **外扩**（connector 九包 + 会话控制进模型面）— 从单机 agent 到"会话间 + 工具间"协调

而**它现在只在 `alpha` 通道**（`latest`/`next` 仍是 `0.2.2-rc.5`）。这批变更对稳定用户的可见时点是 0.2.3 切 `latest` 那一刻——届时上面 14 张卡（`VD-022-023-01..14`）会一次性变成"必须处理"。

## 五、可复核命令

```bash
R=<ws>/deepseek-harness

# ① alpha.2 实质改动（75 文件；packages 只有 3 个且全注释）
git -C $R diff --shortstat dsh-v0.2.3-alpha.1 dsh-v0.2.3-alpha.2        # 488 / +806 / -707
git -C $R diff --numstat dsh-v0.2.3-alpha.1 dsh-v0.2.3-alpha.2 | grep -vc 'package\.json$'   # 75
git -C $R diff --numstat dsh-v0.2.3-alpha.1 dsh-v0.2.3-alpha.2 -- packages | grep -v 'package\.json$'   # 3 个 .ts

# ② 运行时统一：四个载体同一 Node
git -C $R diff dsh-v0.2.3-alpha.1 dsh-v0.2.3-alpha.2 -- scripts/primary-runtime/lock.json   # 24.21.0 → 24.22.3
git -C $R diff dsh-v0.2.3-alpha.1 dsh-v0.2.3-alpha.2 -- pnpm-workspace.yaml | grep -E 'electron@|undici@'  # 44.11.5 / 6.29.1,7.30.2,8.12.4
git -C $R diff dsh-v0.2.3-alpha.1 dsh-v0.2.3-alpha.2 -- scripts/run-gates.ts | grep BUILD_BACKED  # 24.9 → 24.22.3

# ③ 工具面：数量不变、成分换了
git -C $R show dsh-v0.2.2-rc.5:docs/tool-catalog.md    | awk '/^## Tool Package Map/{f=1;next}/^## /{f=0}f&&/^\| `@/' | wc -l   # 37
git -C $R show dsh-v0.2.3-alpha.2:docs/tool-catalog.md | awk '/^## Tool Package Map/{f=1;next}/^## /{f=0}f&&/^\| `@/' | wc -l   # 37

# ④ 缝增长 / 包增长 / 实验区毕业
git -C $R show dsh-v0.2.2-rc.5:docs/capability-seams.md    | grep -cE '^\| `ctx\.'   # 110
git -C $R show dsh-v0.2.3-alpha.2:docs/capability-seams.md | grep -cE '^\| `ctx\.'   # 121
git -C $R ls-tree -d --name-only dsh-v0.2.2-rc.5:packages/experimental    | wc -l   # 63
git -C $R ls-tree -d --name-only dsh-v0.2.3-alpha.2:packages/experimental | wc -l   # 59

# ⑤ 默认收紧
git -C $R show dsh-v0.2.3-alpha.2:packages/bundle/base/cordis.patch.yml | grep -A2 'fs-observation-policy'
```

## 六、未核实项

1. **Electron 44.11.5 是否内嵌 Node 24.22.3** 取自内部 note 的表述（`2026-10-15-node-24-runtime-floor.md` 写的是 44.11.4 及以上），未独立验证 Electron 的 Node 指纹。
2. `verified-versions.json` 的 ±2 行只核了 Electron 版本号，`electron-updater` / `builder-util-runtime` 未变。
3. 方向研判的**信号 3/4/5/6** 是基于代码动作的推断，非官方路线图；官方是否另有权衡未核。
4. 工具包「37 → 37」是包级计数；**同一包内暴露的模型工具名**是否有增删未逐名 diff（`tool-session-control` 等可能一个包出多个工具名）。
5. `connector/` 9 包的公开 API 面未逐包审（仅确认包存在与缝表注册）。
