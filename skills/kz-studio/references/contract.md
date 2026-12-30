# klugzeug contract

Every klugzeug skill follows these rules. The skill says what to do; this file says how to do it safely. Read it once per task and reuse it across stages.

## Project profile

Project facts come from the `## Project profile` section of an `AGENTS.md`. Re-read instruction files from disk; copies in context may be stale. Resolve each fact in this order:

1. The user's current request.
2. The profile: walk up from the target path to the first `AGENTS.md` with a `## Project profile` section. Files without one do not end the search.
3. Files the profile links.
4. Detection: manifest and task-runner scripts (`package.json`, `Makefile`, `pyproject.toml`, `Cargo.toml`, or the stack's equivalent), the lockfile, and tool configs. A value from detection is `[VERIFY]` until confirmed.
5. When the fact is needed to proceed and steps 1–4 do not settle it, ask the user as `[BLOCKED]`.

Rules are collected separately from the profile: every `AGENTS.md` from the target up to the repository root applies, a nearer file wins for its subtree, and a symlinked `AGENTS.md` counts at its own location. A rule that conflicts with the profile is `[BLOCKED]`.

Skills name profile keys in bold, for example **Test (all)**. A key set to `none`, or named on the profile's `**None**:` line, is skipped and listed in the report, never inferred. A command found only by guessing is `[VERIFY]` and never reported as run. Without a profile, say so once and suggest `kz-onboard`.

Conventions the profile does not hold (error types, return shapes, test helpers, state and query patterns, translation) follow the nearest sibling code doing the same job; when siblings disagree, follow the majority and say so.

## Write scope

- The request sets the write scope. "Fix", "implement", "build", "update", "refactor", "migrate" authorise changes inside the named scope. "Review", "audit", "plan", "check", "explain" are read-only, except that `kz-plan` writes `.plan.md`.
- Stay inside it. Related occurrences are fixed only when they are inside the scope and verifiable; otherwise they are `[DEFERRED]`.
- Check `git status` before editing and preserve changes you did not make, including other agents' concurrent work; never revert, stash, or reformat them. When their change breaks yours, fix the break in place.
- Change generated files and lockfiles only through their generator or the package manager, during an approved change.

## Smallest change

For each part you are about to add, take the first option that fully solves it:

1. Leave it out and record it `[DEFERRED]`. Never use this for what the user asked for.
2. Reuse what the codebase already has, the way the surrounding code uses it.
3. Use the standard library or platform.
4. Use an installed dependency. Adding one stays an approval gate.
5. Write the minimum that works.

Finish the callers, tests, fixtures, and exports inside the write scope. Add no abstraction, option, or config nobody asked for. When two versions of the same size differ on edge cases, take the correct one. Never cut validation at trust boundaries, error handling that prevents data loss, security, accessibility, or anything the user asked for.

## Approval gates

Stop and emit `[BLOCKED] <decision>` before:

- a breaking change to a public export, or removing or renaming one;
- changing a path that **Protected paths** lists, unless the request names that path;
- adding a runtime dependency (replacing one counts as adding);
- deleting files or data beyond the named scope, or any irreversible operation;
- commit, push, tag, publish, release, or opening a pull request, unless the request names that action (approval does not carry over to the next action);
- handing off a change while a check that validates it is red, unless the task is to fix that failure; an unrelated red check is baseline context only, not a gate;
- choosing between materially different designs, when the request, the code, and project rules do not settle the choice.

A public export is anything reachable from **Public API entry points**. When that key is `none` or absent, whether a change is breaking is `[VERIFY]`; do not guess.

A request satisfies a gate only by explicitly approving that kind of decision, such as "breaking changes are approved"; the approval covers nothing else.

Pass a gate only by approval, not with `--no-verify`, skipped hooks, or a bypassed check.

Inside the write scope and the skill's allowed actions, proceed without asking. Through failing tests, timeouts, locked files, or empty results: diagnose, retry, and finish rather than listing work left or asking to continue. Stop only at a gate, a skill-defined pause (such as plan approval), or a hard blocker such as missing credentials.

## Markers

- `[BLOCKED] <decision>`: needs the user before continuing.
- `[VERIFY] <claim>: <reason>`: not confirmed from source or by a run.
- `[DEFERRED] <work>: <reason>`: valid but out of scope for this pass.

A lens file may add a finding marker of its own; the `security` lens uses `[VULN]` and `[CONCERN]`. No other markers exist.

## Evidence

- Source code and tests are the truth. Docs, comments, plans, and past conversations are claims to check against them; a stale `.plan.md` authorises nothing.
- Every finding cites a file and line range you have read. A claim that something is absent is `[VERIFY]` until a search confirms it.
- Read code you will change, and text that needs whole-text judgement, yourself. Delegate only a large independent read (over about 500 lines), and only when the client has subagents; brief it with the scope, the question, and the answer shape (facts with path:line). Its result is claims: open the cited source before a finding or edit depends on it.

## Validation

- While iterating, run the narrowest check for the changed code (one test file, lint on the file).
- After the last change, run the aggregate gates for each changed surface once, batched. Reuse a passing result until its inputs change.
- In a typed language, changed test files are type-checked too. If **Typecheck** excludes them, use the separate test typecheck it lists; if nothing covers them, report the gap `[VERIFY]`. Do not assume the test runner type-checks.
- Separate baseline failures (red before the change) from regressions. Attribute a failure to the change only after reading its assertion. Classify a suspected flake by rerunning that file alone; never hide it.
- Never claim green from inspection. Report each command with its result, and commands not run with the reason.

## Findings

One line per finding:

```text
[Critical|High|Medium|Low] <file>:<line> — <problem>. <evidence or impact>. <fix>
```

- **Critical**: data loss, an exploitable security flaw, or a broken core path with no workaround.
- **High**: a correctness, public-contract, or security problem users are likely to hit. Blocks merge.
- **Medium**: a real defect or maintainability problem with bounded impact.
- **Low**: a source-backed improvement with limited risk. Style preferences and anything the formatter or linter handles are never findings.

## Plan file

`<scope>/.plan.md`, or the location **Plan file** names, is the worklist shared by `kz-plan`, `kz-build`, `kz-review`, `kz-pipeline`, and `kz-issue`. It is never committed unless **Plan file** says so. One active plan per scope; replace it only with the user's direction.

- Item IDs: `B` bug, `R` reliability, `S` security, `F` feature, `D` design (including UX and UI), `P` performance, `A` accessibility, `T` tests, `X` docs.
- Item status goes on its heading: `— DONE`, `— FIXED`, `— OBSOLETE`, `— NO CHANGE NEEDED`, `— BLOCKED`.

## Concise prose

Unless **Output language** is `verbose`, keep chat, skill reports, and `.plan.md` prose (Assessment, What, Why) concise: plain, direct sentences, active voice, concrete verbs, no filler or hedging except on `[VERIFY]` claims. Commit messages, pull request bodies, and published docs follow **Commit convention**, the PR template, and the project's voice. Do not rewrite code, paths, citations, markers, finding lines, or command lines.

## Report

Before the first tool call, state the next step in one line; on long runs, one-line status every few tool calls. Unless a skill defines its own report, end with its sections for a reader who saw none of the work: found, changed, remaining, in plain language. Every report lists **Validation** and open `[BLOCKED]`, `[VERIFY]`, and `[DEFERRED]` items.
