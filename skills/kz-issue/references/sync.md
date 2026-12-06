# Issue tracker synchronization

Load this reference when `sync` is `confirm` or `auto`.

Synchronization defaults to `off` unless the request or an explicit `AGENTS.md` rule sets `confirm` or `auto`.

## Modes

| Mode | Rule |
| ---- | ---- |
| `off` | Read issue data only. Execute zero tracker writes. |
| `confirm` | Present each comment body, field diff, or target workflow state and wait for user approval before each write. |
| `auto` | Perform milestone updates without repeated prompts **only** for write classes in `grants` (from the invocation, `AGENTS.md`, or an earlier `confirm` approval in the session). Any class absent from `grants` still stops as `confirm`. |

## Write classes

Granting one class never authorizes another:

- `comment`: post a concise milestone comment.
- `link`: attach a branch, commit, or PR/MR reference (`link_artifacts`).
- `status`: transition between non-terminal workflow states (`transition_status`), using only states in `available_transitions`.
- `fields`: update non-status fields or existing verified workflow labels (`update_fields`).
- `close`: transition to a terminal state. **Never** in `auto` grants; **never** solely because local work finished. Execute `close` only when the user explicitly asks in that turn.

## Milestones

| Milestone | Trigger | Allowed write classes |
| --------- | ------- | --------------------- |
| `work-started` | active implementation begins on `<scope>` | `status`, `link`; skip `comment` unless requested |
| `plan-completed` | `.plan.md` finished and paused for approval | `comment`, `fields` |
| `blocked` | workflow stops on `[BLOCKED]` | `comment`; `status` / `fields` when a blocked state or label exists |
| `ready-for-review` | `build`, gates, and `kz-review` complete | `comment`, `status` (never terminal), `link` |

Emit tracker updates only when pausing or finishing a run. At most one milestone comment per pause or finish.

## Pre-write, idempotency, failures

1. **Refresh before write**: Re-read the issue immediately before every write (`read_comments_and_links` before comments). Do not overwrite concurrent human edits. On terminal or conflicting remote state, skip the write, record `pending (concurrent remote change: <status>)` in **Sync ledger**, and report `[VERIFY]` or `[BLOCKED]`. If already in the target state, record `synced` without calling `transition_status`.
2. **Idempotency key**: `kz-issue:<canonical_id>:<milestone>:<branch-or-scope>`. Skip when already `synced` in **Sync ledger**. Append the key to milestone comments (HTML comment or `(ref: …)` when comments strip HTML). Scan remote comments for the key before posting.
3. **Failures**: User declines `confirm` → `rejected` in ledger, continue locally. MCP write errors → `pending (<reason>)`, preserve local work, report unsent updates.
