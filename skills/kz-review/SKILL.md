---
name: kz-review
description: Read-only, source-verified review of code, diffs, PRs, and designs — correctness, APIs, types, and UI or handler behaviour — with optional reliability, security, accessibility, performance, UX, UI, and consistency lenses. Reports findings; changes nothing. Use when asked to review code, a PR, or a design proposal, or for security, accessibility, performance, UX, UI, or duplication concerns.
argument-hint: '<scope path or diff> [code | pr | greenfield | reliability | security | a11y | perf | ux | ui | consistency] [focus]'
---

# kz-review

Read `references/contract.md` next to this SKILL.md and the profile. A review changes no code. If fixes are requested, hand the approved findings to `kz-build`. Start from the named file, diff, or behaviour. Read the controlling source and its tests first. Expand to dependents only when they affect a concrete finding.

## Lenses

- **code** (default): correctness, API design, types, tests, UI state when the scope renders UI, handlers when it accepts a request or a write, and data flow.
- **pr**: the complete diff against its stated intent, plus the call sites of every changed public contract, and whether a simpler change or an existing helper would meet the same intent.
- **greenfield**: critique a design, proposal, or module boundaries in chat and recommend removing what adds no benefit; for a persisted, actionable worklist use `../kz-plan/SKILL.md` in **improve** mode.
- **reliability**, **security**, **a11y**, **perf**, **ux**, **ui**, **consistency**: apply the matching `references/<lens>.md` checklist on top of `code`. For **consistency**, tie-breaking follows `references/reuse-check.md` steps 1 to 4. Evidence: reliability needs the write or job traced to its caller-visible result, security needs an input-to-sink path, perf needs a measurement, ux needs a named user task and screen state, ui needs the design reference a finding departs from, consistency needs a search that shows the existing implementation.

If the request names lenses, load only those. Otherwise use `code`, and add a lens only when that concern is the scope's main risk. For a rendered observation on a local page, use `references/browser-verification.md`.

## Code checklist

- **Correctness**: off-by-one errors, wrong defaults, incorrect narrowing, swallowed errors, unhandled promise rejections, races between async work and disposal or navigation. Also: navigation and link targets that reach the wrong route, and defaults that hide missing data (`?? {}`, `?? 0`, empty `catch`) where the caller needs to know.
- **Contracts**: naming and parameter order; options objects for three or more parameters; errors surfaced at the boundary that owns them, using the **Error types** key; public return shapes that follow **Return-shape convention**.
- **Types**: unnecessary or unsafe casts and escape hatches the language provides (`as`, `!`, `any` in TypeScript); invariants that the types could express; public types that prevent misuse.
- **UI state**: derived values computed from their inputs, not stored; side effects that only copy state or repeat a fetch; event handlers doing work that belongs in the data layer. Use **Reactivity model**. Initial request parameters must agree with the initial UI controls, and reset must return to the same defaults as the first render. Skip when the scope renders no UI.
- **Data fetching** (when a query cache exists): keys follow **Query key convention**; guard dependents; dedupe requests; ignore stale responses.
- **Handlers** (when the scope accepts a request, job, or write): authorise the caller, validate input, return handleable errors.
- **Text**: user-facing strings through **Translation mechanism**; skip when it is `none`.
- **Dependencies and dead code**: unused imports, exports, and packages; module cycles.
- **Tests**: behaviour-focused, aligned with the public API, not over-mocked (see `kz-test`).

Do not report style preferences, anything the formatter handles, or micro-optimisations.

## Process

1. For a PR, read the whole diff first, then full files where a hunk depends on surrounding state, and state whether the change meets its stated intent: met, not met, or `[VERIFY]`.
2. For `greenfield`, list each source reference, export, and dependent before recommending removal. Unknown external usage is `[VERIFY]`.
3. Rank findings by impact relative to the cost of the fix.

## Output

One line per finding, in the contract's format. Security findings use the classes defined in the lens file.

```text
## Summary
Summary: N Critical · N High · N Medium · N Low · open: <list or none>
Verdict: Ready (no open Critical or High) | Needs work (open High) | Block (open Critical)
```

For `greenfield`, report the 4 to 12 highest-value recommendations, each with: Problem, Change, Why better, Impact (references, dependents, unknown usage), Effort (Low/Medium/High), and Done when. End with `## Top Priority Changes`, ranked by value relative to effort. Lens files may add their own closing section.

## Rules

- A fix that would break a public export is `[BLOCKED]`; say so in the finding.
- Do not propose changes outside the reviewed scope unless a finding depends on them.
