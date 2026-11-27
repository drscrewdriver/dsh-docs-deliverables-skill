# 0.2.2-rc.5 → 0.2.3-alpha.2 断代分析（2026-11-27，完整克隆实测）

> 基线：`dsh-v0.2.2-rc.5`（`9c2670d3bce5`，现 `latest`/`next`）→ `dsh-v0.2.3-alpha.2`（`4b399c39a6d1`，现 `alpha`）。
> 取证仓：`<ws>/deepseek-harness`（**完整克隆，44 个 `dsh-v*` tag，非 shallow**）。
> 全部结论按 `git show|rev-parse|ls-tree <tag>` 实测，不照官方指南目录名推断落地版本。

## 一句话结论

**`0.2.3-alpha.1` 是从 master 出的跨线合并车（积累期约两周，指南实测 2026-11-06 ～ 11-20 陆续进树）**：`docs/upgrade-guide/` 从 145 篇涨到 **201 篇（+56 = 55 + 1）**，
而其中 **55 篇在 alpha.1 落地**，**剩 1 篇（`node-24-22-3`）在 alpha.2**（alpha.2 同时带三个注释口径统一 + 构建工具变更）。所以这段区间的真实形态是：

- **闸门零换挡**（blob `2e4ca5736a77` 八 tag 连续）→ 装载判据没变
- **但插件作者面对的内部 API、包路径、客户端 CSS、模型工具面全部换代** → 这才是要写成卡的部分

> ⚠ 关键方法论：`docs/upgrade-guide/v0.2.2-rc.1…rc.5/` 这些目录名**不代表落地版本**。
> 指南在 master 上随开发写就，随 alpha.1 整批进线。照目录名判「0.2.2-rc.2 就变了」会误挡整条 0.2.2 线。

## 一、落地证据表（rc.5 / alpha.1 / alpha.2 三列实测）

| 面 | 探针 | rc.5 | α.1 | α.2 | 落地 |
|---|---|---|---|---|---|
| 官方指南篇数 | `ls-tree docs/upgrade-guide \| grep -c guide.md` | 145 | 200 | 201 | α.1（+55）/ α.2（+1） |
| cordis 根上下文 | `grep -c symbols.root vendor/cordis/src/context.ts` | 0 | 3 | 3 | **α.1** |
| `Service.config` → `.metadata` | `git grep` 计数 | 1 | 0 | 0 | **α.1** |
| `Service.resolveConfig` → `.resolveIntercept` | 同上 | 1 | 2 | 2 | **α.1** |
| `working_directory` 模型工具 | `git grep -c working_directory` | 31 | 6 | 6 | **α.1**（工具与包删除，剩 6 处为历史/文档串） |
| `create_worktree` 工具 | 同上 | 23 | **0** | 0 | **α.1**（并入 `enter_worktree`） |
| `exit_worktree` | 同上 | 0 | 16 | 16 | **α.1**（新增） |
| `settings.plugins.tab` 槽 + 两包 | 槽目录 `key:` 计数 | 有 | 无 | 无 | **α.1** |
| `data-plugin-css` 属性 | `git grep packages/client` | 4 | 0 | 0 | **α.1** |
| `data-path` 属性 | 同上 | — | 53 | 53 | **α.1** |
| `SkillError` / `SKILL_INVALID_DEFINITION` | 同上 | 7 / 0 | 64 / 32 | 同上 | **α.1** |
| `inspectSession`（sessionQuery） | 同上 | 17 | 9 | 9 | **α.1**（API 删除） |
| `cordis_inspect_list` / `_query` | 同上 | 18 | 9 | 9 | **α.1**（并入 `cordis_inspect`） |
| office 三 skill → 一个 | `git grep -c office-docx` | 46 | 2 | 2 | **α.1** |
| 闸门 `plugin-compatibility.ts` | blob 前 12 位 | `2e4ca5736a77` | 同 | 同 | **零 diff** |
| `SESSION_FORMAT_VERSION` | 常量 | 4 | 4 | 4 | **零 diff** |
| `engines.node` | 根 package.json | `>=24.9.0` | `^24.22.3 \|\| >=26.13.1` | 同 | **α.1** |

## 二、56 篇指南按受众分类

### 2.1 插件/集成作者必读（12 篇）

| 指南 | 一句话 | 对应卡 |
|---|---|---|
| `rc.2/cordis-root-and-intercept-metadata` | Cordis 4.x 七项内部 API 换代（`ctx.root`→`ctx[Context.root]` 等） | VD-022-023-08 |
| `rc.2/package-export-cleanup`（+`rc.1` 同名篇） | 七个包子路径删除（`/brand` ×5、`/presentation`、`/search`） | VD-022-023-09 |
| `rc.2/shared-search-filter` | `ui-primitives` 不再导出 `rankByName`；`popupSelect` 不收 `searchMode` | VD-022-023-09 |
| `rc.2/client-module-metadata` | 客户端 bundle `meta.stylesheets`；**CSS Modules 类名 `_<local>_<hash>` → `<hash>_<local>`**；`style[data-plugin-css]` → `style[data-plugin][data-path]` | VD-022-023-10 |
| `rc.2/connection-page-peer` | **WebServer 路由默认要求认证**；默认 Token 登录移入 Provider | VD-022-023-12 |
| `rc.2/session-status-package` | `useSessionStatus` 等迁到 `dsh-client-ui-session-status` | VD-022-023-10 |
| `rc.3/settings-section-plugins-page` | Settings→内置插件页 + 两包 + `settings.plugins.tab` 槽删除 | VD-022-023-10 |
| `rc.3/session-panel-entries` | jobs/subagents/forge 从 Session 头部与右侧栏迁到 **session panel** 席位 | VD-022-023-10 |
| `rc.3/session-retain-conversation-facet` | 渲染 Conversation 的客户端插件要以 conversation facet 保留 | VD-022-023-10 |
| `rc.3/working-directory-tool-removed` | `working_directory` 工具与包删除、subagent `cwd` 参数删除、新增 `exit_worktree` | VD-022-023-11 |
| `rc.3/deepseek-request-auth` | DeepSeek 路由与 web provider **要求新的 `dsh-deepseek-auth` 插件** | VD-022-023-12 |
| `alpha.1/node-24-22-3` | Node 地板（已有卡） | VD-022-023-01 |

### 2.2 工具/模型面（6 篇）

| 指南 | 一句话 | 卡 |
|---|---|---|
| `rc.3/create-worktree-tool-merged` | `create_worktree` 删除 → `enter_worktree` 兼任 | VD-022-023-11 |
| `rc.3/cordis-inspect-tool` | `cordis_inspect` 合并 `_list`/`_query` | VD-022-023-11 |
| `rc.5/list-agents-capacity` | `list_agents` 返回 `{capacity, agents}` 而非裸数组 | VD-022-023-11 |
| `rc.5/office-single-skill` | `office-docx/pptx/xlsx` 三 skill 删除 → 单个 `office` | VD-022-023-11 |
| `rc.5/session-query-inspect-session-removed` | `ctx.sessionQuery.inspectSession` 删除 | VD-022-023-11 |
| `rc.5/compaction-summary-preview` | 压缩摘要从 Session event 读取 | VD-022-023-11 |

### 2.3 PTC / 执行面（7 篇）

`rc.1/ptc-bootstrap-protocol`（协议 v3）、`rc.1/ptc-inspect-output`、`rc.1/ptc-scoped-repl-default`、
`rc.2/python-ptc-removal`（**Python PTC 运行时整族删除**）、`rc.3/ptc-mcp-image-values`、
`rc.3/ptc-output-limit`、`rc.5/ptc-default-scoped-repl`（Node PTC 默认 scoped REPL）→ **VD-022-023-13**

### 2.4 错误码体系化（4 篇）

`rc.1/web-fetch-transport-error-codes`（`WEB_FETCH_*`）、`rc.2/experimental-tool-error-codes`、
`rc.2/shell-fs-tool-error-codes`、+ 无指南但实测的 **`SkillError`/`SKILL_INVALID_DEFINITION`** → **VD-022-023-14**

### 2.5 CUA（6 篇）/ Forge（3 篇）/ 其它（18 篇）

- CUA：`rc.2/cua-agents-without-preset`、`cua-macos-provider`、`cua-partial-observations`；`rc.5/cua-activity-helper`、`cua-held-inputs`、`cua-system-input` —— 仅做 CUA 集成的插件相关
- Forge：`rc.3/forge-command-rules`、`forge-provider-hosts`；`rc.4/forge-rate-limited-failure`
- 其它：`rc.2/deepseek-files-timeout`、`rc.3/deepseek-file-policy`、`rc.3/profile-context-overlay-paths`、`rc.3/upstream-skills-base-row`、`rc.3/subagent-initial-task-source`、`rc.3/subagent-model-selection-live-setting`、`rc.3/action-card-blocks`、`rc.3/client-hmr-plugin-events-stream`、`rc.3/cordis-loader-entry-validation`、`rc.4/workspace-write-boundary-follows-root`、`rc.5/archive-worktrees-without-sandbox-policy`、`rc.5/independent-action-cards`、`rc.5/pi-image-resize-defaults`、`rc.5/personalized-recommendations-bundle-retired`、`rc.5/sdk-prompt-time-zone`、`rc.5/system-prompt-integrations`

## 三、对**本知识库自己**的影响（最容易忽略的一条）

本包 `dsh-docs-deliverables-skill` 是**用 `ctx.skills.registerProvider` 供技能的插件**，而 `ctx.skills` 缝在
`0.2.3-alpha.1` 换代了错误模型：所有 provider 校验失败从 `TypeError`/`Error` 变成 **`SkillError` + 错误码
`SKILL_INVALID_DEFINITION`**（`packages/skill/skill/src/index.ts` 与新增 `src/error.ts`）。

读法：
- **不写 provider 的插件零动作**；
- 写 provider 的（含本包）**行为不受影响**（抛错语义一致），但若代码 `catch (e) { if (e instanceof TypeError) … }`
  分类处理，**分支会失效** → 要改成认 `e instanceof SkillError` 或 `e.code === 'SKILL_INVALID_DEFINITION'`。
- 另有导出面变化：`SkillError` 与 `SkillErrorCode` 成为包具名导出（可用于跨插件判别）。

## 四、可复核命令

```bash
R=<ws>/deepseek-harness

# 指南增量（应 145 → 201：alpha.1 +55 / alpha.2 +1）
git -C $R ls-tree -r --name-only dsh-v0.2.2-rc.5 -- docs/upgrade-guide | grep -c 'guide\.md$'
git -C $R ls-tree -r --name-only dsh-v0.2.3-alpha.2 -- docs/upgrade-guide | grep -c 'guide\.md$'

# 落地边界：指南目录名 ≠ 落地版本（这条是本篇最重要的一句）
git -C $R grep -c 'symbols.root' dsh-v0.2.2-rc.5     -- vendor/cordis/src/context.ts   # 0
git -C $R grep -c 'symbols.root' dsh-v0.2.3-alpha.1  -- vendor/cordis/src/context.ts   # 3  ← 落地在这里
# 而指南挂在 docs/upgrade-guide/v0.2.2-rc.2/cordis-root-and-intercept-metadata/

# 闸门零 diff
git -C $R rev-parse dsh-v0.2.2-rc.5:packages/boot/app-boot/src/plugin-compatibility.ts \
                     dsh-v0.2.3-alpha.2:packages/boot/app-boot/src/plugin-compatibility.ts   # 均 2e4ca5736a77

# CSS 属性换代
git -C $R grep -c 'data-plugin-css' dsh-v0.2.2-rc.5    -- packages/client   # 4
git -C $R grep -c 'data-plugin-css' dsh-v0.2.3-alpha.2 -- packages/client   # 0
git -C $R grep -c 'data-path'       dsh-v0.2.3-alpha.2 -- packages/client   # 53
```

## 五、未核实项（照实记）

1. 56 篇指南**未逐篇全读**：12 篇作者面向 + 6 篇工具面 + 7 篇 PTC + 4 篇错误码已读并成卡（口径见 §二）；
   剩余 27 篇按 description 归类，未读正文（CUA 6 篇、Forge 3 篇、其它 18 篇）。
2. CUA / Forge 两族的**是否构成第三方插件断裂**未判——它们主要面向官方子系统，第三方接入面待评估。
3. `client-module-metadata` 的 `meta.stylesheets` 具体形状只读了指南，未读 `packages/client/modules` 源码实现。
4. 各面的**先例仓影响面**（我方 30+ 仓哪些真的受 cd）未逐仓扫——需要时可跑
   `git grep -rn "ctx\.root\|rankByName\|settings\.plugins\.tab\|working_directory" <repo>/src` 批量判定。
