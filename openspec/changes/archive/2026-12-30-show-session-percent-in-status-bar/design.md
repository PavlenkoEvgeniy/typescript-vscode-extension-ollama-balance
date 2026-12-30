# Design

## Context

See `proposal.md`. `valueText` in `src/status.ts` renders legacy status-bar text from the primary window's usage fraction. The session window is already parsed and labelled `Session (5 hours)` for tooltip and details. The status bar needs to surface its percentage as well without duplicating it when session is already primary.

## Goals / Non-Goals

**Goals:**

- Append the session used percentage for legacy plans when the session window exists and is not the primary window.
- Keep the text compact and unambiguous: `<primary used percent> (5h <session used percent>)`.
- Leave money-branch text, tooltip text, and details text unchanged.

**Non-Goals:**

- Adding new windows or changing the primary-window order.
- Changing tooltip or details formatting.
- Changing colour thresholds.

## Decisions

- **Append in parentheses with a `5h` marker.** The primary percentage stays first, matching existing behaviour, and the session percentage is clearly marked by its 5-hour window length. An unlabelled pair such as `60% 25%` was rejected as ambiguous.
- **Skip the suffix when session is primary or absent.** A session-only response already shows the session percentage as the primary value; repeating it would be noise.
- **Keep this in pure rendering.** The helper derives the suffix from `PercentQuota.windows` without changing `parseBalance` or the domain model.

## Risks / Trade-offs

- [Longer status-bar text with two windows] → The suffix is compact (` (5h 25%)`) and only appears on legacy plans that have both windows.
- [Label `5h` vs `Session (5 hours)`] → `5h` keeps the status bar narrow while remaining recognizable; tooltip and details keep the full label.
