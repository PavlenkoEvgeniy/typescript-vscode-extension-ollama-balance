# Tasks

## 1. Status-bar session percentage

- [x] 1.1 Extend legacy status text rendering to append ` (5h <session percent>)` when a session window exists and is not the primary window, leaving primary-only and session-only responses unchanged
- [x] 1.2 Add status rendering tests for weekly+session (`60% (5h 25%)`), session-only (`25%`), and no-session legacy responses; verify all tests pass
- [x] 1.3 Update `README.md` legacy example and description for the appended session percentage; verify it matches the tested display

## 2. Verification

- [x] 2.1 Run `npm run typecheck`, `npm test`, and `openspec validate --strict show-session-percent-in-status-bar`; verify tests and validation pass

## Workflow follow-up

- Archive the OpenSpec change and verify the main `quota-indicator` spec is updated.
