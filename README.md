# dsh-docs-deliverables-skill

MIT | zero runtime deps | bundle plugin

A DSH bundle plugin that ships the **DSH plugin-development knowledge base as agent skills**: five skills (version→docs sync / plugin dev contract / cross-version adaptation ledger covering the thirteen host lines from 0.1.0-rc.8 through 0.4.1-alpha.1 / release & awesome-submission discipline / host architecture digests), served through the official `ctx.skills` provider registry — plus the raw `skills/` tree you can also drop into any `.agents/skills` directory.

Technical claims carry evidence grades (VERIFIED / FARM / PENDING / UNVERIFIED) and `file:line@version` anchors. Core host-internals baselines remain `deepseek-harness@0.2.3-alpha.2` (`4b399c39a6d1`, added 2026-11-27), `0.2.0-rc.2` (main) and `0.1.7-rc.2` (auxiliary); the cross-version ledger has been extended through `0.4.1-alpha.1`. A maintenance gate (`maintenance/skill-anchor-map.yaml`) tracks the anchors. No machine-absolute paths — references are workspace-relative (`<ws>` placeholder).

## Install (as a DSH plugin)

```sh
dsh plugin --profile web add github:drscrewdriver/dsh-docs-deliverables-skill
```

The bundle row mounts `src/index.js`, which registers a bundled SkillProvider over `skills/`. If a profile does not mount the skill registry, the plugin no-ops silently (soft `ctx.get('skills')` guard).

## Install (without the plugin host)

Copy the five directories under `skills/` into:
- `<your project>/.agents/skills/`  (project scope), or
- `~/.agents/skills/`  (user scope)

The layout is exactly the host's native discovery format (`<skill>/SKILL.md`), and Qoder/Trae-style agents read the same convention.

## Skills

| skill | one-liner |
|---|---|
| `dsh-plugin-dev` | plugin file structure, dual-half architecture, family section contract, 9-language i18n, judgment semantics |
| `dsh-plugin-peer-adapt` | symptom routing table → 171 change-point cards across thirteen host lines, gates D/V/G, our 32-repo adaptation case law |
| `dsh-plugin-release` | awesome-dsh-plugin submission, npm registry/dist-tag discipline, stale-build triple defense |
| `dsh-host-internals` | 12 host-subsystem digests + 100 re-anchored source pointers @0.2.0 + drift maps through 0.4.1-alpha.1 |
| `dsh-version-docs-sync` | **post-release sync entry point**: one command wires the harness git repo in your cwd to this knowledge base and prints which files need editing (16 watched surfaces; `--check` doubles as a CI gate) |

## Development

```sh
npm run verify   # layout + kebab-case + absolute-path gate + CONTENT-DRIFT gate (also runs on prepack)
                 #   drift checks: every skill carries contentVersion/contentUpdated,
                 #   scripts/ is in package.json files, CHANGELOG head == package version
node scripts/check-surface-classes.mjs --root <plugin-repo>   # style-class gate (copy into any plugin)
```

## Status & boundaries

- Content is a point-in-time editorial snapshot (2026-12-30). It is **not** a live docs service; for on-demand library docs see `dsh-context7` / `dsh-mcp-context7`.
- Per-line runtime matrix (does each host profile mount `ctx.skills`) is PENDING — source-level checks cover probed tags through `0.4.1-alpha.1` via `git grep registerProvider`, not yet installed per line.
- npm publish and view commands pin `--registry=https://registry.npmjs.org` (mirror contamination); the `repository` field is already present.

## License

MIT
