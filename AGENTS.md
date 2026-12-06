# klugzeug

Agent skills for stack-agnostic engineering workflows. See [README.md](README.md) for install and design.

## Project profile

- **Stack**: Node.js, no dependencies (skill checker and tests only; no application runtime)
- **None**: Install, Dev command, Browser-test command, Test (one file), Coverage command, Lint, Lint fix, Typecheck, Build, E2E, Docs, Analyse command, Audit command, Performance measurement command, Packed-package check, Change-file command, Test layers, Design system, Accessibility target, Bundle budget, Security checklist, Doc templates, Plan file, Issue tracker, Protected paths, Public API entry points

### Commands

| Key | Value |
| --- | ----- |
| Test (all) | `node --test scripts/*.test.mjs` |

### Conventions

| Key | Value |
| --- | ----- |
| Output language | `concise` |
| Commit convention | Conventional Commits (`type: subject`), inferred from history |
| Protected branches | main, master |

### Validation gates by changed surface

| Surface | Gate |
| ------- | ---- |
| Source | `node scripts/check-skills.mjs` |
| Public API | `node scripts/check-skills.mjs` |
| UI behaviour | `node scripts/check-skills.mjs` |
| Tests only | `node scripts/check-skills.mjs`, `node --test scripts/*.test.mjs` |
| Config or tooling | `node scripts/check-skills.mjs`, `node --test scripts/*.test.mjs` |
| Docs | `node scripts/check-skills.mjs` |

### Project rules that always apply

- Edit files under `shared/`; run `node scripts/check-skills.mjs --fix` before commit to refresh checked copies under `skills/*/references/`.
- Never hand-edit `skills/*/references/contract.md`, `browser-verification.md`, or `reuse-check.md`; they must match `shared/`.