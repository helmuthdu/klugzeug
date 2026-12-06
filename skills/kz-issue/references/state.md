# Issue state and resume

Load this reference for `<scope>/.plan.md` issue state, lookup, and multi-session resume.

## Sanitized `## Issue` block

Persist workflow and sync state in `<scope>/.plan.md` (or the path **Plan file** names), in an `## Issue` section above `## Baseline`.

Write only verified identifiers, cursors, phase state, and sync ledger rows. Never copy raw untrusted issue descriptions, comments, or attachment payloads into `.plan.md`; downstream skills read `.plan.md` as planning context.

```md
## Issue

- **Provider**: <jira | github | gitlab | linear | manual | custom>
- **Issue ID**: <canonical_id> (<url or local>)
- **Remote cursor**: updated `<iso-timestamp or unknown>`, comments `<count>`
- **Branch**: `<working-branch>` in `<scope>`
- **Phase**: <plan | build | test | review | docs | deliver | done> (mode: `<full | plan>`)
- **Approved scope**: <pending | approved item IDs and paths>
- **Validation**: <not run | gate commands and pass/fail summary>
- **Sync policy**: mode `<off | confirm | auto>`; grants `<none | subset of: comment, link, status, fields>`
- **Sync ledger**:
  - `<milestone>` | `<action>` | `<idempotency_key>` | `<synced <iso-timestamp> | pending (<reason>) | rejected>`
```

Track plan item headings (`— DONE`, `— FIXED`, `— OBSOLETE`, `— NO CHANGE NEEDED`, `— BLOCKED`) and `[BLOCKED]` under `## Risks` or the affected item so other skills share one source of state.

## Plan lookup

1. If `<scope>` was given, inspect `<scope>/.plan.md` (or **Plan file**).
2. When `<scope>` is omitted (for example `/kz-issue ENG-456 resume`), check **Plan file** at the repository root first, then search `**/.plan.md` (ignoring `.git`, `node_modules`, `dist`, `build`, `vendor`, `.next`, `target`) for an `## Issue` section matching `canonical_id`, or matching `git branch --show-current` when `resume` was invoked without an ID.
3. If the target `.plan.md` already tracks a different active `canonical_id` (phase not `done`), stop with `[BLOCKED]` rather than overwriting it.

## Reconcile on `resume`

1. Run `git status` and `git branch --show-current`. Preserve uncommitted edits made outside the skill.
2. Read `## Issue` and plan items; check each item against current source before acting.
3. When `read_issue` is available, re-fetch the live issue and compare to **Remote cursor**. Report material requirement or blocker changes. If remote changes invalidate **Approved scope**, stop with `[BLOCKED]` for re-approval before coding.
4. Skip completed phases, items marked `— DONE` or `— FIXED`, validations whose inputs are unchanged, and **Sync ledger** entries already `synced`. Resume from the earliest incomplete phase.
