# Proposal

## Why

Legacy plans have both a 5-hour session window and a weekly window. The status bar currently shows only the primary window's used percentage, so the session percentage is visible only in the tooltip and details, even though it is the window most likely to run out first.

## What Changes

- Legacy status-bar text keeps the primary window's used percentage and appends the session window's used percentage in parentheses as `(5h <percent>)` when a session window is present and is not already the primary window.
- Session-only legacy responses still show a single percentage without duplication.
- Tests, README, and specs are updated for the new status-bar format.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `quota-indicator`: legacy status-bar item shows the session percentage alongside the primary window percentage.

## Impact

- Rendering: `src/status.ts` and status rendering tests.
- Documentation: `README.md`.
- OpenSpec: `quota-indicator` spec delta.
