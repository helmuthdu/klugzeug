# klugzeug

A stack-agnostic set of ten agent skills: nine for frontend and backend engineering (`kz-plan`, `kz-build`, `kz-test`, `kz-review`, `kz-docs`, `kz-deliver`, `kz-pipeline`, `kz-issue`, and `kz-onboard`) and `kz-studio` for motion design. The `kz-` prefix keeps them from colliding with built-in client skills such as Cursor's `/review` and `/onboard`. Project specifics live in each repository's `AGENTS.md`, in a `## Project profile` section, not in the skills.

## Skills

| Skill         | Use it for                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------------- |
| `kz-onboard`  | Writing or refreshing a repository's `## Project profile`                                          |
| `kz-plan`     | Audits, feature specs, bug triage, and new-module designs in `<scope>/.plan.md`                    |
| `kz-build`    | Implementing, fixing (test first), refactoring, migrating, and upgrading dependencies              |
| `kz-test`     | Coverage gaps, behaviour-focused tests, flaky-test removal                                         |
| `kz-review`   | Code, PR, and design critiques (`greenfield`); `reliability`, `security`, `a11y`, `perf`, `ux`, `ui`, and `consistency` lenses |
| `kz-docs`     | Diátaxis guides, JSDoc, README, verified against source                                            |
| `kz-deliver`  | Commits, branches, PR bodies, pull requests, change files; only the named action                   |
| `kz-pipeline` | Making a change end to end, one run per independent task, with one aggregate validation         |
| `kz-issue`    | End-to-end, planned, or resumed work from Jira, GitHub, GitLab, Linear, or manual issues           |
| `kz-studio`   | Motion design and title films, from art direction to validated delivery                            |

Ownership: `kz-review` finds problems and never edits; `kz-build` edits; `kz-deliver` only ships. `kz-plan` writes only `.plan.md`; `kz-onboard` writes only the profile section; `kz-issue` normalizes tracker context, routes engineering through `kz-pipeline`, and writes to the tracker only when sync is enabled. `kz-studio` works alone: it produces film sources and media, and no other skill routes to it.

[`docs/snippets.md`](docs/snippets.md) has short prompts for everyday work (reviews, fixes, new packages, docs) that invoke these skills.

## Shared files

- `shared/contract.md`: profile resolution, write scope, approval gates, persistence, progress updates and recap, markers, evidence, validation, findings, concise prose rules, and the plan file. Every skill reads it on activation, so it stays short.
- `shared/browser-verification.md`: the procedure for checking UI in a real browser. Used by `kz-build` and `kz-review`.
- `shared/reuse-check.md`: the canonical-helper checklist before adding exports or duplicate patterns. Used by `kz-build` and `kz-review` (`consistency` lens).

Each skill carries the shared files it cites as regular copies under `references/`, because installers copy skill folders one by one. Edit `shared/`, then run `node scripts/check-skills.mjs --fix` to regenerate the copies. Only `SKILL.md` may cite sibling skills; reference files must not.

Skills that use another skill (`kz-pipeline` runs every stage; `kz-issue` routes engineering through `kz-pipeline` and plan mode through `kz-plan`; `kz-plan` reads `kz-review`'s checklist and lenses) find it as a sibling directory, so install all ten into the same folder. The composition is one-way: `kz-issue` → `kz-pipeline` → stage skills, and `kz-plan` → `kz-review`.

## Install

From a clone, link the skills into your agent folders. This is the install to keep when you are changing klugzeug. `npx skills add -g` may replace these links with a copy of the published branch.

```sh
./install.sh --dry-run                       # show what would be linked
./install.sh                                 # link into ~/.agents/skills, and into ~/.claude/skills when Claude Code is installed
./install.sh --no-claude                     # skip the Claude Code links
./install.sh --client ~/.cursor/skills       # also link each skill into another client folder
./install.sh --uninstall                     # remove links that point into this repository
```

The installer first runs `scripts/check-skills.mjs` and refuses to link a broken set. It never overwrites a path that is not a link into this repository; it reports the collision.

On a machine that does not have the clone, install the published branch. Select all ten skills and the agents you use. Before installing, check for existing skills with the same names in those agents and back up or resolve any collisions: the CLI can overwrite them without asking.

```sh
npx skills add helmuthdu/klugzeug -g
npx skills update -g kz-plan kz-build kz-test kz-review kz-docs kz-deliver kz-pipeline kz-issue kz-onboard kz-studio
npx skills remove helmuthdu/klugzeug -g
```

`update` matches installed skill names, not repository names; check that those names belong to klugzeug before updating. `npx skills update -g` with no names refreshes every global skill on the machine, including ones that are not klugzeug. Removal uses the repo recorded as the source in the lock.

Claude Code cloud sessions and cloud threads in Claude projects do not read `~/.claude/skills` on your machine. They load skills from each repository's `.claude/skills/`, so this repository links every skill there. To use the skills in a project, add `helmuthdu/klugzeug` under Project settings > Environment and start a new thread. When you add, rename, or remove a skill, update its link: `ln -s ../../skills/<name> .claude/skills/<name>`. `check-skills` fails when a link is missing, wrong, or stale.

Before relying on a client, confirm that it reads the folder you linked. Cursor reads `~/.agents/skills` directly. For personal skills, Claude Code reads only `~/.claude/skills` (or `$CLAUDE_CONFIG_DIR/skills`), so `install.sh` links each skill there automatically, pointing back at `~/.agents/skills`; if you installed with `npx skills add -g` and did not select Claude Code, run `./install.sh` from a clone or reinstall with Claude Code selected. Other clients are `[VERIFY]`. Clients that discover skills only inside the repository, such as Copilot, need a file inside the repo and will not see the global install.

## Project profile

`kz-onboard` writes a `## Project profile` section into `AGENTS.md` from `skills/kz-onboard/references/profile-template.md`, the canonical list of profile keys (commands, policies, boundaries, validation gates). Each key has a value, appears on `**None**:`, or is marked `[VERIFY]`. **Output language** is `concise` (default) or `verbose`. `check-skills` fails when a template key is read by no skill.

The profile holds only what an agent cannot read reliably from the code. `AGENTS.md` loads into every session in the repository, so conventions the code already shows (error types, return shapes, test helpers, state and query patterns, translation, the package manager) are not keys: skills follow the nearest sibling code that does the same job.

Resolution order: the user's request, then the profile (walk up until an `AGENTS.md` contains `## Project profile`), then linked files, then detection from manifests, scripts, and tool configs (detected values are `[VERIFY]` until confirmed), then `[BLOCKED]` when the fact is needed and still unset. Subtree rules in nearer `AGENTS.md` files bind their directories. A command that is only guessed is marked `[VERIFY]` and never reported as run.

## Design rules

- One canonical shared contract, kept short because every activation pays for it; checked copies for installation.
- Each `SKILL.md` stays within a word budget. Checklists and templates live in `references/`, are cited directly from `SKILL.md`, and load only when used.
- Descriptions say what the skill does and when to use it, without overlapping. Reliability, security, accessibility, performance, UX, UI, and consistency are lenses of `kz-review`, not separate skills.
- `kz-issue` splits tracker references: `references/state.md` (`.plan.md` issue block and resume) and `references/sync.md` (tracker writes when sync is enabled).
- `kz-studio` keeps one reference per film stage and loads only the current one. The stages are adapted from the Motion Foundry field guide by @4rblaber.
- Approval gates match risk: the request authorises the action it names, and the contract lists the decisions that always stop. `kz-pipeline` and `kz-issue` pause for plan approval only when the plan adds work the request did not name, and fix their own Critical, High, and Medium review findings without asking.
- Skills never widen the scope the request sets, and the contract's smallest-change rule applies to every skill.

## Check

```sh
node scripts/check-skills.mjs          # validate
node scripts/check-skills.mjs --fix    # regenerate shared copies, then validate
node --test scripts/*.test.mjs
```

The checker enforces, among other rules:

- Spec frontmatter (`name`, `description` with a "Use when" clause and no angle brackets, `argument-hint`, known fields only; nested `metadata` maps allowed).
- Word budgets for each `SKILL.md` and for `SKILL.md` plus the contract.
- Every skill cites `references/contract.md`; every cited reference exists; no orphans; no nested `references/` dirs; reference files do not cite sibling skills.
- Shared copies match `shared/` (`contract.md`, `browser-verification.md`, `reuse-check.md` where cited).
- Contract markers and plan statuses; every onboard template key is read by a skill; this repository's own profile lists every template key and no other.
- Skills that load siblings form no cycle.
- `.claude/skills/` links every skill and nothing else.
- `kz-pipeline` stages map to `kz-<stage>` skills; `kz-deliver` gates on `kz-review` verdicts; `kz-issue` provider/sync contract.
- Snippet invocations match skill modes; snippet blocks start with `/kz-`; snippets do not pre-approve breaking changes.
