---
name: dsh-version-docs-sync
contentVersion: "0.1.6"
contentUpdated: "2027-01-02"
contentNote: "2027-01-02：路径修正——工作区迁到远程 Linux 环境后，上游仓与两个输出仓统一在 `<ws>/repos/` 下（repos/deepseek-harness / repos/dsh-docs-deliverables-skill / repos/dsh-docs-deliverables）；sync.mjs 的 isHarnessRepo 增「按 origin remote URL 认仓」判据（blob:none+shallow 部分克隆工作树为空壳，文件判据失效）；§2 表实际值刷新到当前工作区事实。｜2026-12-16：sync.mjs 新增「②b 版本登记面」——把与面无关但每轮必落的七处登记文件（`source-analysis/v<ver>/README.md`、`source-analysis/README.md` 矩阵与速查、`plugin-framework/v<线>-migration.md`、`compatibility-guide.md`、`plugin-framework/README.md`、根 `README.md`、`skill-anchor-map.yaml`）算进计划并并入 ④ 动作清单；模板项用 `pathTemplate` 提交，D5 闸据此区分「现在就该存在」与「本轮要新建」。起因：2026-12-16 复查发现 rc.2 只建了断代目录，版本矩阵与根 README 指针仍指 rc.1｜2026-12-17：§2 表里「本工作区实际值」改判——`<ws>/deepseek-harness` **2026-12-17 实测已是 shallow 浅克隆**（`git rev-parse --is-shallow-repository` = true、`.git/shallow` 1 个边界，但 tag 对象与本轮用到的 blob 齐，tag 间 diff 照常可用），tag 计数 47→**49**（到 `dsh-v0.3.0-rc.2`）；这正是本技能「坑二」记录过的形态，**别把「找不到某 blob」当结论**。｜2026-12-12：修掉一处长期假处方——`settings` 面的 outputs 把 `three-generation-settings-waist.md` 登记在 `dsh-plugin-peer-adapt/references/` 下，但该文件只在 `dsh-plugin-dev/references/`（`git log --all` 追过：从来如此）。同步工具因此每轮给出一条「改一个不存在的文件」。修路径 + 在 `scripts/verify-layout.mjs` 加 D5 闸（sync.mjs 的每个 outputs 路径必须真实存在，已做负向自测）。｜2026-12-11：第三轮 0.2.3-alpha.4→0.3.0-alpha.1 之后补两条纪律——①§6 新增「闸门 blob 没变 ≠ peer 不用动」（`<0.3.0-0` 上界在跨 minor 后失效，是本工具「gate 零 diff」最危险的漏报形态）；②§2 基线示例与 tag 计数刷新到 47 tag / `dsh-v0.3.0-alpha.1`；outputs-registry 的「面变了先看哪」新增「命名空间改名」一行。｜2026-12-08：locale 面的 outputs 补「泛语言适配」子面——SKILL §0 渲染时判据 + i18n 指南 §10 成为 locale 变化时的第二站。｜首版：一条命令对接 cwd 内 harness git 仓 + 三输出面，出「哪些文档/skill 要改」的更新计划；首轮即抓出人工复核漏掉的 ctx.root 符号化、primitives rankByName 移除、slot +17/−2"
description: DSH 上游发版后「文档/技能同步」的唯一入口——一条命令自动对接工作区内的 deepseek-harness git 仓（当前位于 `<ws>/repos/deepseek-harness`；旧外置根 `<ws>/../rewrite-agently-external/deepseek-harness` 仍作兜底候选），识别已登记基线与最新 tag 之间的缺口，逐面比对该区间的宿主变化，产出「哪份文档、哪个 skill 文件的哪一段需要改」的更新计划。凡用户提到「DSH 发新版了要不要更新文档」「对齐一下 0.2.x 的改动」「知识库跟上上游」「skill 该更新吗」「版本落差」「同步知识库」，或刚拉完新的 dsh tag / 刚看到 npm 新版本时用。纯核对「某条说法对不对」→ dsh-plugin-verify；发插件版本 → dsh-plugin-release；跨线装不上 → dsh-plugin-peer-adapt。
---

# DSH 版本 → 文档/skill 同步（dsh-version-docs-sync）

> 一句话：**它回答「这次发版要改哪几处」，不回答「怎么改」**——怎么改在
> `dsh-plugin-peer-adapt`（断开面处方）与 `dsh-plugin-dev`（插件写法）。
> 它是把「每轮都要手工重做一遍的定位工作」变成一条命令。

## 1. 一条命令

```bash
node <本技能目录>/scripts/sync.mjs
```

全自动：**找仓 → 认基线 → 定目标 → 逐面比对 → 出计划**。零依赖，只用 `node` 内置 + `git`，不改任何文件（只读）。

> **路径变更（2027-01-02）**：工作区已迁到远程 Linux 环境，上游仓规范位置是 `<ws>/repos/deepseek-harness`，两个输出仓也一并迁入 `<ws>/repos/`（技能侧 `repos/dsh-docs-deliverables-skill`、数据层 `repos/dsh-docs-deliverables`）。`sync.mjs` 按内容扫工作区（含子目录）自动发现；旧外置根 `<ws>/../rewrite-agently-external/deepseek-harness` 只保留为兜底候选，也可用 `--repo` 或 `DSH_UPSTREAM_REPO` 覆盖。旧工作区的 `mine-dsh-plugins/...` 与 `<ws>/deepseek-harness` junction 均属历史，不要再当数据本体。

常用变体：

| 目的 | 命令 |
|---|---|
| 回放指定区间（自查/复核历史轮次） | `... --baseline dsh-v0.2.2-rc.5 --target dsh-v0.2.3-alpha.2` |
| CI / pre-push 当闸用 | `... --check` → 有缺口或断裂面未处理时 **exit 2** |
| 机器可读（喂给后续步骤/子代理） | `... --json` |
| 落成文件给人看 | `... --out plan.md` |
| 仓不在自动发现范围 | `... --repo <path> --workspace <path>` |
| 跳过/指定非 git 快照核对 | `... --snapshot off` / `... --snapshot <dir>` |

## 2. 它自动认什么（按内容认，不按目录名）

| 项 | 判据 | 本工作区的实际值 |
|---|---|---|
| harness git 仓 | 有 `.git` 且（`package.json` 的 `name` 含 `dsh-root`，或含 `packages/boot/app-boot/src/plugin-compatibility.ts`，或 **origin remote URL 含 `deepseek-harness`**——工作树空壳时兜底）；优先级 **外部根 > 非 shallow > tag 多 > 路径短** | `<ws>/repos/deepseek-harness`（**2027-01-02 实测：blob:none + shallow 部分克隆**，工作树空壳、靠 remote URL 判据认仓；tag 按需 `git fetch --depth=1 origin tag <tag>` 拉取，blob 由 promisor 网络懒取，tag 间 diff 可用）；旧外置根 `<ws>/../rewrite-agently-external/deepseek-harness` 只作兜底候选 |
| 技能侧输出 | 目录名 `dsh-docs-deliverables-skill`，备份/扫描副本（`backup`/`_bak`/`review-scan`/`副本`…）排最后 | `repos/dsh-docs-deliverables-skill` |
| 数据层输出 | 目录名 `dsh-docs-deliverables`（`source-analysis/v*` 即「已登记版本事实」） | `repos/dsh-docs-deliverables` |
| 已部署副本 | `~/.agents/skills`（存在才算） | 存在（仅 codeplan 等，未部署 dsh 系） |
| **基线** | 输出侧 `source-analysis/v*` 目录 ∩ git 里真实存在的 tag → 取**最高**者 | `dsh-v0.4.1-alpha.1` |
| **目标** | 仓内 `dsh-v*` tag 按 semver 最高的（或 `--target`） | `dsh-v0.4.1-alpha.2` |

> 基线从**输出侧**读，不从参数猜——这是「输出已跟上没有」的唯一事实来源。两者相等即表示**没有缺口**（计划会直说「无需改动」）。

## 2b. 两个真实的坑：伪基线 与 浅克隆假阴性

### 坑一：源码树 ≠ git 仓

工作区里常有**长得像 harness 源码但没有 `.git`** 的目录（导出快照、裁剪树）。没有 git 就无法用 tag 做判据，
所以计划里多一段 **①b 非 git 快照核对**：按内容认快照（`pnpm-workspace.yaml` + `packages/` + `vendor/` 且无 `.git`），
抽样受监视面文件算 blob hash，与**所有 tag** 逐个比对给出命中数（`0.2.0-rc.2 9/9` 这种）。
全中 → ✅ 干净导出，可信；部分中 → ⚠ 混合/裁剪树，引用时必须标注命中情况。

### 坑二（更隐蔽）：shallow 浅克隆会把「找不到」变成假阴性

**这是本工具自己踩过的坑，写进来当反面教材：**

1. 起初工作区的 git 仓是一个 **shallow 浅克隆**（29 个 tag，且完全没有 0.2.0 线）。
2. 用它对 `deepseek-harness` 目录做核对，结论是「命中最多 3/9」「3 个文件在本仓历史里都不存在」
   → 据此判定「这是伪基线，不知道是哪一版」。
3. 换成 **完整克隆**（47 tag、非 shallow）再核对：**9/9 命中 `dsh-v0.2.0-rc.2`** ——
   它是一份干净的 0.2.0-rc.2 导出（裁掉 `docs/`、`apps/`、`.agents/`，含 `lib/` 构建产物）。
   **初判完全错**，错因就是浅克隆缺 object：找不到 tag、找不到 blob，全是假阴性。

因此工具现在有两条硬规则：

- `discoverRepo` **优先非 shallow 仓**，shallow 排最后（同时 `--repo` 可强制）；
- 仓是 shallow 时，**快照段直接关闭「blob 在不在历史里」这项判断**，只打 `ℹ 不可判`，绝不据此下结论。

计划 ① 表里若出现「⚠ shallow 浅克隆」，就说明该仓不适合回答「某内容是否存在于上游」。

## 3. 计划怎么读

计划七段（**②b 是 2026-12-16 新加的：它补的是「与面无关、但每登记一个版本都会动」的那批落地文件**）：

1. **① 对接结果** —— 仓/输出/基线/目标/缺口一张表。缺口非空就是「有几车轮次没登记」。
2. **①b 非 git 快照核对** —— 工作区里像源码树但没有 `.git` 的目录，按 hash 认它是哪个 tag 的导出（见 §2b）。
3. **② 变化面** —— 按严重度排序，每条给：变了哪个文件、**抽出来的事实前后值**、**要改哪几个文件 + 改哪段**。
4. **②b 版本登记面** —— **缺口非空时必定出现**：`source-analysis/v<目标>/README.md`（新建）、`source-analysis/README.md`（版本矩阵 + Breaking 速查）、`plugin-framework/v<线>-migration.md`、`plugin-framework/compatibility-guide.md`、`plugin-framework/README.md`、根 `README.md`（目录树 + 增量批次 + 「最新版本」指针）、`maintenance/skill-anchor-map.yaml`。**这七处不属于任何单个面**——面是「变了什么」，它是「登记一个版本要落哪儿」。漏掉它的典型后果：断代目录建了，而版本矩阵与根 README 的「最新版本」指针还指着上一车（2026-12-16 实测就发生过）。
5. **③ 未变化面** —— 明确列出「零 diff 的面」，直接当卡片的「零 diff 证据」抄。
6. **④ 按输出仓汇总的动作清单** —— 一行一个文件，附「因哪些面」（登记面的行标注为 `版本登记`）。
7. **⑤ 收尾闸** + **⑥ 纪律提醒** —— 复制即用的 verify 命令 + 每轮都要踩的坑。

严重度三档（决定你要不要动手）：

| 标记 | signal | 含义 | 动作 |
|---|---|---|---|
| 🔴 作者面向断裂 | `fact` | 受监视**事实**真的变了（版本号、导出面、缝名、槽名、错误码、engines、DOM 锚行号） | 必须新卡/改卡 |
| 🟡 需刷新锚点 | `fact`/`list` | 清单增删（包结构、指南篇数、槽增删）或事实变但属元数据面 | 刷锚点 + 必要时补一句 |
| 🟡 需刷新锚点 | `blob-only` | 文件 blob 变了但**抽出来的事实一条没变**（注释/重构/无关改动） | 只确认行号，**不新卡** |
| ⚪ 仅数据层 | `data` | 只喂 `official-repo/` 镜像 | 镜像同步时可批量处理 |

`blob-only` 这一档是刻意设计的：没有它，每轮都是满屏红，人就开始忽略输出（假阳性闸比没有闸更坏）。

## 4. 受监视的 16 个面

| id | 面 | 抓什么 | 典型影响 |
|---|---|---|---|
| `gate` | `plugin-compatibility.ts` | blob（判据是否换挡） | 装载判据、`requirements` 字段 |
| `session-format` | core/session `types.ts` | `SESSION_FORMAT_VERSION` | 会话文件迁移 |
| `errors` | llm `error.ts` | 错误码集合 | 按错误码分支的插件 |
| `seams` | `docs/capability-seams.md` | `ctx.*` 缝名集合 | 缝改名 = 静默取不到 |
| `slots` | `slot-catalog.ts` | slot `key:` 集合 | 旧槽注入静默失效 |
| `persistence` | `docs/persistence-catalog.md` | event 名集合 | 解析 JSONL 的工具 |
| `settings` | `settings/settings/src/index.ts` | blob + `ctx.root` 用法（legacy vs 符号） | 设置面 API、`ctx.root` 断裂 |
| `plugin-manager-dom` | `PluginManagerPage.tsx/.css` | `data-plugin-config` 行号 | CSS `order` 调顺序手法 |
| `locale` | `locale-settings.ts` + `scripts/shipped-locales.ts` + `package-meta.ts` | `LOCALE_IDS` / `SHIPPED_LOCALE_IDS` | 「可切 2 语」vs「实发 8 语」 |
| `primitives` | `ui-primitives/src/client/index.ts`（**α.3 起**；旧包根 `src/index.ts` 已删，别再监视它） | 导出名集合 | 删导出 = 渲染期崩 |
| `cordis-root` | `vendor/cordis/src/context.ts` | `ctx.root` 形态（property / symbol） | 读 `ctx.root` 的插件静默 undefined |
| `engines` | 根 `package.json` | `engines.node` | 部署/CI 钉版 |
| `layout` | `packages/**/package.json` 清单 | 包增删迁址 | import 内部包路径 |
| `guides` | `docs/upgrade-guide` | `guide.md` 篇数+目录名 | 官方承认的行为变更 |
| `tool-catalog` | `docs/tool-catalog.md` | blob | 工具目录镜像 |
| `skill-seam` | `skill/skill/src/index.ts` | blob | `ctx.skills` 注册面 |

## 5. 拿到计划之后（5 步，别跳）

1. **只信 🔴**：先处理 `fact` 档的断裂面，🟡 刷锚点、⚪ 可延后。`blob-only` 直接跳过。
2. **按「④ 动作清单」逐文件改**；每个文件改哪段见 ② 里每条 surface 的 `要改：` 行，落地细化见 `references/outputs-registry.md`。**先扫 ②b 的七处登记面**——它们与「命中了几个面」无关，缺口非空就必须全落（`source-analysis/README.md` 的矩阵行与 Breaking 速查行**最容易漏**，只建目录页不算登记）。
3. **两处同源必须成对改**：技能卡（`dsh-plugin-peer-adapt` 的 VD 卡）+ 数据层（`dsh-docs-deliverables` 的 `source-analysis/v*/`、`plugin-framework/v*2*migration.md`、`compatibility-guide.md` 接缝速查）。**改一处等于留一处假真源。**
4. **台账三同步**（内容型包的副作用，漏一个就 red）：`package.json` `version` ↑ / 改过的 `SKILL.md` 的 `contentVersion`+`contentUpdated` ↑ / `CHANGELOG.md` 首节版本号 == 新 version。`verify-layout.mjs` 的 D1–D4 就是钉这四个。
5. **过闸 + 部署一致性**：仓内跑 `verify-layout.mjs` 与 `check-anchor-map.mjs`；再把仓内 `skills/` 逐文件同步到 `~/.agents/skills/`，用 **EOL 不敏感**比对确认（Windows 侧 CRLF 差异不算内容差异，见 §7）。

## 5b. 两篇配套分析（深读用）

| 文档 | 回答什么 |
|---|---|
| `references/rc5-to-alpha2-analysis.md` | **这段区间变了什么**：18 个探针的三列落地证据表、56 篇新增指南按受众五类归类、对本包自身的影响 |
| `references/alpha1-to-alpha2-and-direction.md` | **方向是什么**：alpha.1→alpha.2 逐文件断代（75 实质文件）+ 六个可验证的方向信号（运行时统一 / 工具面少而强 / 默认收紧 / 所有权上移 / connector 外扩 / 实验区毕业制） |

读法：先看 §3 的「计划」，命中变化面后去第一篇查落地边界，再想「这条对插件意味着什么」时看第二篇的方向段。

## 6. 纪律（每轮都成立）

- **删除边界看真文件，不看官方指南目录名**。指南目录 = *变更所属版本*，落地常在下一车：`useAnchoredPosition` 删于 `0.2.2-rc.2` 而指南挂 `v0.2.2-alpha.2/`；Node 地板在 `0.2.3-alpha.1` 而指南挂 `alpha.2`；`0.3.0-alpha.1` 的 22 篇全挂 `v0.2.3-alpha.4/`。照目录名抄 peer 上下界必错。
- **α 车同样改变 runtime 字符串**：枚举式 `engines.dsh` 每个 tag 都要跟（alpha 也不例外）；caret / 有界区间免动。
- **⚠ 闸门 blob 没变 ≠ peer 不用动**（0.3.0-alpha.1 的反例）：本工具报 `gate` 零 diff 时只说明**判定逻辑**没换，不说明**判定输入的版本号**没跨线。`>=0.1.0-rc.8 <0.3.0-0` 这条此前推荐的上界在 `0.3.0-alpha.1` 上**直接拒载**。跨 minor 时手动核一次上界（抬到下一个 `-0`），别让「零 diff」把这条掩掉。
- **未复跑项照实记 PENDING**，不编数（14 键探针串至今口径未归档，就别写"实测一致"）。
- **行号是消耗品**：本文档库的锚点行号（`file:line`）跨版本必然漂，靠 `blob-only` 档提示刷新；能写符号名就别写行号。
- **计划里的路径本身也要验**（2026-12-12 教训）：`outputs` 表把 `three-generation-settings-waist.md` 长期登记在 `dsh-plugin-peer-adapt/references/` 下，而它只在 `dsh-plugin-dev/references/`——工具每轮都忠实地让你去改一个**不存在的文件**，人照着改还以为改完了。现在 `scripts/verify-layout.mjs` 有 **D5 闸**逐条 `existsSync` 校验 `sync.mjs` 的每个 `outputs` 路径（跨两仓），文件搬家漏改会直接红。加新面/搬文件后先跑它，别信计划文本。

## 7. 能做什么 / 做不到什么（说清边界）

**能**：找仓（并识别 shallow）、认基线、算缺口、逐面抽事实并 diff、把变化映射到具体输出文件、给闸命令、`--check` 当 CI 门、**核对非 git 快照是不是干净 tag 导出**。

**不能**：

- **不能替你判断语义**——它说「slot `x` 被移除」，不能判断「这对哪些插件构成断裂」，那要读卡与源码。
- **不联网**：不查 npm dist-tags（想看通道态自己跑 `npm view @deepseek-ai/dsh dist-tags --registry=https://registry.npmjs.org --json`，并钉 registry）。
- **不写文件**（除 `--out`）：落盘由你决定。
- **只覆盖表里 16 个面**：新出现的面（例如宿主新开一个子系统）需要加行，做法见 §8。

## 8. 加一个新面（20 行以内）

在 `scripts/sync.mjs` 的 `SURFACES` 数组里加一项：

```js
{
  id: 'my-surface',
  title: '人话标题',
  paths: ['packages/x/y/src/index.ts'],        // 或 tree: 'docs/somewhere' + filter: (p) => …
  extract: (m) => ({ facts: [...] }),           // 可选：把 blob 变化翻译成事实（推荐，否则只有 blob-only 提示）
  outputs: [{ repo: 'skill', path: 'skills/<skill>/<file>', why: '改哪段/为什么' }],
  severity: 'break',                            // break | note | data
}
```

`repo` 取值：`skill`（技能仓）/ `docs`（数据层仓）/ `deployed`（`~/.agents/skills`）。
加完用 `--baseline <老> --target <新>` 回放一次，确认它**在你已知有变化的那个区间里报红**——这是这个工具唯一有用的自证。

## Maintenance

闸 = 本技能自带的两道（`verify-layout.mjs` 结构/漂移 + `check-anchor-map.mjs` 锚点台账）。
`SURFACES` 的 `outputs` 指向的文件若被重命名/合并，同步改这里——它是「面 → 文件」的唯一映射表，
与 `references/outputs-registry.md` 保持一致。
