# Design

## Context

See `proposal.md`. The `ollamaBalance.pollInterval` setting currently carries a long `markdownDescription` explaining polling of `/api/balance` and `/api/usage`, backoff and `Retry-After`.

## Goals / Non-Goals

**Goals:**

- Display the exact short hint `Time interval for balance update.`
- Keep the setting description free of horizontal scrolling.

**Non-Goals:**

- Changing the interval default, range, or polling/backoff behaviour.
- Changing the Behaviour section of the README that documents backoff and rate limits.

## Decisions

- Change the `markdownDescription` of `ollamaBalance.pollInterval` in `package.json` to `Time interval for balance update.` and mirror it in the README settings table.
- VS Code renders settings descriptions as wrapped Markdown in the Settings editor, so no layout change is required; a single short sentence cannot introduce horizontal scrolling.
- No new tests are needed for the static manifest string; typecheck and the existing suite verify the change.

## Risks / Trade-offs

- [The detailed backoff explanation disappears from the settings UI] → It remains documented in the README Behaviour section, which is the right place for it.
