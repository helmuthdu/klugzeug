---
name: kz-pipeline
description: Take one or more tasks end to end through plan, build, test, review, docs, and deliver, with plan approval before code changes and one aggregate validation per task. Use when asked for a full pass, an end-to-end workflow, or to take a feature or fix from plan to delivery.
argument-hint: '<scope path> [improve | feature <name> | bug <id> | new-module <name>] [skip: <stage names>] [focus]'
---

# kz-pipeline

Read `references/contract.md` next to this SKILL.md and the profile. The pipeline makes changes: the request names work to implement, fix, or improve. A read-only audit is `kz-plan improve` or `kz-review`, not a pipeline run.

## Tasks

A request with one outcome is one task. When it names several outcomes, load `references/tasks.md` and classify them before any stage. Each task has its own scope, plan file, and aggregate validation. A `[BLOCKED]` or missing evidence stops that task only; continue with the next independent one.

## Stages

Stage `<stage>` runs the `kz-<stage>` skill installed beside this one (`../kz-<stage>/SKILL.md` from this skill's directory). Load it before running the stage, and name it in the brief when a subagent runs the stage.

1. **plan**: write or validate `<scope>/.plan.md`, challenging it first: drop or simplify any item that does not clearly improve correctness, simplicity, or developer experience, and report what you dropped. Present the plan, then:
   - **Pause** for the user to approve the items, or a named subset, when the plan holds work the request did not ask for (every `improve` plan does), or when the request says `Proceed without stopping: no`.
   - **Continue** when every item implements what the request named, or when it says `Proceed without stopping: yes`.
   - Items that hit a contract approval gate the request did not approve wait either way.
2. **build**: implement the approved items.
3. **test**: gap analysis starting from the files `build` changed; write only the tests still missing inside the approved scope. When nothing in scope needs new tests, record the stage as done with no change.
4. **review**: the `code` lens, plus the lens for the change's main risk when it has one, and `consistency` when the change adds an export or helper. A Critical, High, or Medium finding in code this task changed is a defect in the change: fix it in a second `build` pass when the fix stays inside the approved scope and hits no approval gate, then re-review only those findings. Low findings, and findings in code the task did not change, are reported; fixing them needs approval. A finding is `— FIXED` only after its re-review.
5. **docs**: update only the pages the approved change touches, adding what `build` left out. When no doc pages need updates, record the stage as done with no change.
6. **deliver**: only when the task names a delivery action (commit, branch, PR body, pull request, change file, release notes). Otherwise stop after `docs` and report.

`test` and `docs` do not rewrite what `build` wrote; changing it takes a finding and another `build` pass. A stage named after `skip:` is recorded as skipped, and a skipped `build` gives no later stage authority to change code.

Run a stage as a subagent only when its scope and evidence are independent of the others, such as `review` of one module while `test` audits another; each subagent re-reads its context, so keep dependent or small stages in this session.

## Handoff

Pass between stages only: the plan file with its status markers, the approved scope, the files `build` changed, the review verdict and open findings, baseline failures, and executed checks with their results and inputs. Do not copy whole files between stages.

## Validation

Each stage runs its focused checks. The profile's aggregate gates (**Lint**, **Typecheck**, **Test (all)**, **Build**, and **Docs** or **E2E** where set) run once per task, after its approved changes are in.

## Finish

Report one line per task (scope, status `done`, `skipped`, or `blocked`, and result), then a stage table for each task that ran, including its aggregate gate commands and results. List open `[BLOCKED]`, `[VERIFY]`, and `[DEFERRED]` items under the task they belong to.

| Stage | Status (done / skipped / blocked) | Result |
| ----- | --------------------------------- | ------ |
