# dsh-docs-deliverables-skill（中文）

MIT ｜ 零运行时依赖 ｜ bundle 插件

把 **DSH 插件开发知识库**以 agent 技能形态交付的 DSH bundle 插件：五个技能（插件开发规范 / 覆盖十三条 0.1.0-rc.8 至 0.4.1-alpha.1 宿主线的跨版本适配台账 / 发版与 awesome 投稿纪律 / 宿主架构解读），经官方 `ctx.skills` provider 注册表供给模型；`skills/` 目录本身也可直接拷进任意 `.agents/skills`。

包内技术结论带证据等级（VERIFIED / FARM / PENDING / UNVERIFIED）、`file:line@版本` 锚点，以及宿主升级后重跑 grep 的维护闸（`maintenance/skill-anchor-map.yaml`）。宿主架构解读的核心基线仍为 `deepseek-harness@0.2.3-alpha.2`（`4b399c39a6d1`，2026-11-27 新增复核）、`0.2.0-rc.2`（主基准）与 `0.1.7-rc.2`（辅基准）；跨版本适配台账已扩展至 `0.4.1-alpha.1`。**无任何机器绝对路径**——引用一律工作区相对（`<ws>` 占位）。

## 安装（作为 DSH 插件）

```sh
dsh plugin --profile web add github:drscrewdriver/dsh-docs-deliverables-skill
```

bundle 行挂载 `src/index.js`，向 `skills/` 注册 bundled SkillProvider。若某 profile 未挂技能注册表，插件静默空转（`ctx.get('skills')` 软守卫）。

## 安装（不经插件宿主）

把 `skills/` 下五个目录拷入 `<项目>/.agents/skills/`（项目级）或 `~/.agents/skills/`（用户级）。布局即宿主原生发现格式（`<技能名>/SKILL.md`），Qoder/Trae 系 agent 读同一约定。

## 技能一览

| 技能 | 一句话 |
|---|---|
| `dsh-plugin-dev` | 文件结构、双半架构、家族节契约、9 语本地化、判定语义 |
| `dsh-plugin-peer-adapt` | 症状路由表 → 十三线 171 张变化卡、D/V/G 门禁、我方 32 仓适配判例 |
| `dsh-plugin-release` | awesome 投稿流程、npm registry/dist-tag 纪律、stale-build 三层防线 |
| `dsh-host-internals` | 12 篇宿主子系统解读摘要 + 100 条 @0.2.0 重锚源码指针 + 漂移对照至 0.4.1-alpha.1 |
| `dsh-version-docs-sync` | **上游发版后同步入口**：一条命令对接 cwd 内 harness git 仓，出「哪份文档/skill 的哪段要改」的更新计划（16 个面 / `--check` 可当 CI 门） |

## 开发

```sh
npm run verify   # 布局 + kebab-case + 绝对路径闸 + 内容漂移闸（prepack 自动跑）
                 #   漂移检查：每个技能都带 contentVersion/contentUpdated、
                 #   scripts/ 在 files 白名单内、CHANGELOG 首版 == package.json 版本
node scripts/check-surface-classes.mjs --root <插件仓>   # 设置面样式类名闸（可拷进任何插件仓）
```

## 状态与边界

- 内容是编纂时点（2026-12-30）的快照，**不是**在线文档服务；按需库文档请看 `dsh-context7` / `dsh-mcp-context7`。
- 逐线运行时矩阵（各 host profile 是否挂载 `ctx.skills`）为 PENDING：`registerProvider` 已对探测范围内至 `0.4.1-alpha.1` 的各 tag 做源码级证实，尚未逐线装机验证。
- npm publish 与 view 均钉 `--registry=https://registry.npmjs.org`（镜像污染教训）；`repository` 字段已存在。

## 许可

MIT
