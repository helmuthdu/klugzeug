# Frontend testing reference

Behaviour-first rules for component and DOM tests. Use the query, interaction, and network-mocking APIs the existing tests use; this file names no library. When the project has no DOM query library, skip the query and interaction rules.

## Query priority

Prefer lookups that match what a user can perceive:

1. Role and accessible name.
2. The label of a form control.
3. Visible text.
4. A test id or selector only when nothing accessible identifies the element. Say why.

A failed role lookup often means the element has no accessible name. That is a finding for `kz-review a11y`, not a reason to default to test ids.

With shadow DOM or slots, use the helpers' boundary-crossing APIs and stay inside the component's root rather than querying the whole document.

## Interaction

- Interact through the user-level interaction API, with the full user activation the assertion depends on. A helper that dispatches one synthetic event does not prove click, focus, or form behaviour.
- Keyboard: after Tab, Enter, Space, and Escape, assert focus, including `document.activeElement`.
- Dialogs: focus moves in on open and returns to the trigger on close.

## Async

- Wait on a condition or an assertion. No fixed sleeps.
- For loading, assert the indicator, then the success or error that follows a real cause (a failed request, a rejected mock). Do not force internal state.

## Network

- Mock at the HTTP boundary so the real client code runs. Reset handlers between tests.
- Cover the empty, error, and populated responses for each request the UI uses.

## Anti-patterns

- Asserting on private state, framework internals, internal function calls, styles, or class names instead of behaviour.
- Large snapshots that hide what changed.
- Mocking the module under test.
- Several unrelated expectations in one test.
