# Prompt Snippets

Copy-paste prompts for everyday work with [Klugzeug](https://github.com/helmuthdu/klugzeug). Each snippet states **what** you want; the skill and `references/contract.md` own **how** (evidence, validation, gates, reporting).

## Quick index

| Goal | Snippet | Skill |
| --- | --- | --- |
| Improve existing architecture | Architecture Review | `kz-plan improve` |
| Challenge a plan or proposal | Challenge Proposal | `kz-review greenfield` |
| Review API design for consumers | API Design Review | `kz-review greenfield` |
| Reduce package duplication | Consolidation Plan | `kz-plan improve` |
| Spec a new feature | Spec Feature | `kz-plan feature` |
| Investigate a bug (plan first) | Triage Bug | `kz-plan bug` |
| Plan from a tracker issue | Plan from Issue | `kz-issue plan` |
| Implement approved work | Implement | `kz-build` |
| Fix a reported bug | Fix Bug | `kz-build` |
| Fix failing checks | Fix Red Checks | `kz-build` |
| Rename, remove, or migrate | Rename or Remove | `kz-build` |
| Upgrade dependencies | Update Dependencies | `kz-build` |
| Add a monorepo package | New Package | `kz-pipeline new-module` |
| Review a diff | Review Diff | `kz-review pr` |
| Security, reliability, consistency, perf | Focused Review | `kz-review` lens |
| Review UI, UX, accessibility | UI/UX Review | `kz-review ux ui a11y` |
| Add, restructure, or fix tests | Improve Tests | `kz-test` |
| Audit test coverage (read-only) | Test Gaps | `kz-test audit-only` |
| Update docs or JSDoc | Update Docs | `kz-docs` |
| Refresh project profile | Refresh Profile | `kz-onboard` |
| Issue end-to-end | Work an Issue | `kz-issue` |
| Resume issue work | Resume an Issue | `kz-issue resume` |
| Full improvement cycle | Full Pass | `kz-pipeline improve` |
| Commit, branch, PR, or release notes | Ship | `kz-deliver` |
| Make a title or brand film | Title Film | `kz-studio full` |
| Run one film stage | Film Stage | `kz-studio` stage |

## Conventions

Replace `[placeholders]` with your context. Delete slots you do not need.

- First line of each block: one `/kz-...` invocation.
- Further lines: `Key: [value]` context slots, not skill instructions.
- At most two lines of extra intent when the skill does not already imply it.
- **Approval slots** (fill in to authorize): `Breaking changes: [approved | not approved]`, `Proceed without stopping: [yes | no]` (omit it and `kz-pipeline` and `kz-issue` pause for plan approval only when the plan adds work you did not ask for; `yes` never pauses, `no` always does), `Delivery: [none | commit | branch | pull request | …]`.

---

## 1. Explore & plan

### Architecture Review

Improvement worklist for architecture, API design, and DX.

```text
/kz-plan [path] improve

Focus: [architecture, API design, developer experience]
Count: [5–8 ranked plan items]
```

### Challenge Proposal

Challenge a `.plan.md` or design doc before implementation.

```text
/kz-review greenfield [.plan.md or proposal path]

Challenge the proposal against its original goal and the current codebase.
Prefer the simplest design that fully meets the goal.
```

### API Design Review

Greenfield review when API shape must fit specific consumers or constraints.

```text
/kz-review greenfield [path]

Consumers: [e.g. React, Vue, Solid, Svelte]
Constraints: [e.g. no UI framework or DOM in core; no adapter packages]
Show before/after signatures and one realistic example per consumer where it helps.
```

### Consolidation Plan

Plan consolidation across packages in a monorepo.

```text
/kz-plan [packages directory] improve

Catalogue: [path or discover packages]
Focus: [overlap, misplaced utilities, dependency boundaries]
Preserve intentional differences between packages.
Breaking changes: [approved | not approved]
```

### Spec Feature

Specify a feature inside an existing module (no implementation).

```text
/kz-plan [path] feature [name]

Problem: [what problem this solves]
Users: [who benefits]
Out of scope: [what this pass will not do]
```

### Triage Bug

Investigate and plan a fix before coding.

```text
/kz-plan [path] bug [id or symptom]

Expected: [expected behaviour]
Actual: [observed behaviour]
Reproduction: [steps, failing test, or unknown]
```

### Plan from Issue

Load a tracker issue and write `.plan.md` only.

```text
/kz-issue [issue URL or ID] plan

Provider: [jira | github | gitlab | linear, if needed]
Scope: [target path, if not obvious]
```

---

## 2. Implement & fix

### Implement

Implement approved plan items or review findings.

```text
/kz-build [path] [plan item IDs or finding summary]

Challenge recommendations that conflict with the code or add unnecessary complexity.
Breaking changes: [approved | not approved]
```

### Fix Bug

Fix a reported bug with a regression test first.

```text
/kz-build [path]

Bug: [id or short description]
Expected: [expected behaviour]
Actual: [observed behaviour]
Reproduction: [steps, failing test, or unknown]
```

### Fix Red Checks

Fix a red build, typecheck, test, or lint run.

```text
/kz-build [path]

Fix: [build | typecheck | tests | lint]
Command: [command or discover from repository]
Last known-good: [commit, branch, or unknown]
Failure output: [paste output or reproduce]
```

### Rename or Remove

Rename, remove, or migrate a surface (inventory before editing).

```text
/kz-build [path]

Change: [rename X to Y | remove X | migrate X to Y]
Breaking changes: [approved | not approved]
```

### Update Dependencies

Upgrade one package, a group, or outdated deps.

```text
/kz-build [path]

Upgrade: [package or group or all outdated]
Target: [version, latest compatible, or latest]
Constraints: [optional]
```

### New Package

Create and wire a new workspace package end-to-end.

```text
/kz-pipeline packages/[name] new-module [name]

Package: [@scope/name]
Purpose: [one-sentence responsibility]
Proceed without stopping: [yes | no]
```

---

## 3. Review & audit

### Review Diff

Review uncommitted changes, a branch, or a diff.

```text
/kz-review pr [paths, branch name, or diff]

Intent: [what the change should accomplish, or infer from diff]
```

### Focused Review

Single-lens review: security, reliability, consistency, or performance.

```text
/kz-review [security | reliability | consistency | perf] [path]

Concern: [trust boundary | failure scenario | duplicated job | slow route or flow and baseline]
```

### UI/UX Review

Usability, visual design, and accessibility on a route or component.

```text
/kz-review ux ui a11y [route, component, or URL]

Surface: [marketing page | product UI]
Priority devices: [mobile, desktop, or both]
Watch for: overflow clipping, focus order, empty/error states, narrow layouts.
```

---

## 4. Quality & maintenance

### Improve Tests

Add tests, restructure a suite, or fix flakes.

```text
/kz-test [path]

Goal: [add coverage | restructure | fix flaky]
Focus: [module or behaviour, optional]
```

### Test Gaps

Coverage and quality audit without editing files.

```text
/kz-test [path] audit-only

Focus: [module, behaviour, or general coverage]
```

### Update Docs

Align docs or JSDoc with source.

```text
/kz-docs [path] [jsdoc | audit]

Target: [pages and README | jsdoc]
Scope: [what changed | audit all]
```

### Refresh Profile

Rewrite only `## Project profile` in `AGENTS.md`.

```text
/kz-onboard [repo path]
```

---

## 5. End-to-end workflows

### Work an Issue

Plan, implement, validate, and review from a tracker or inline issue.

```text
/kz-issue [issue URL, ID, or description]

Sync: [off | confirm | auto]
Provider: [jira | github | gitlab | linear, if needed]
Proceed without stopping: [yes | no]
Delivery: [none | commit | branch | pull request]
```

### Resume an Issue

Continue from `.plan.md` and local git after a prior run.

```text
/kz-issue [issue URL or ID] resume

Sync: [off | confirm | auto]
Provider: [jira | github | gitlab | linear, if needed]
Proceed without stopping: [yes | no]
Delivery: [none | commit | branch | pull request]
```

### Full Pass

Plan → build → test → review → docs for a scope.

```text
/kz-pipeline [path] improve

Proceed without stopping: [yes | no]
Breaking changes: [approved | not approved]
Delivery: [none | commit | pull request]
```

### Ship

Delivery action only (no code judgement).

```text
/kz-deliver [commit | branch | pr-body | pr | change-file | release-notes]

Branch: [name, optional]
Base: [base branch, optional]
Issue: [tracker id, optional]
```

---

## 6. Motion design

### Title Film

Take a title or brand film from art direction to validated exports.

```text
/kz-studio [film project path] full

Brief: [idea, audience, and message]
Copy: [exact approved words]
Assets: [brand files, fonts, references]
Spec: [duration, fps, aspect ratios]
Budget: [render time or compute cap]
```

### Film Stage

Run one stage on an existing film project.

```text
/kz-studio [film project path] [direction | type | geometry | camera | light | comp | delivery]

Focus: [shot, frame range, or change]
Budget: [render time or compute cap]
```
