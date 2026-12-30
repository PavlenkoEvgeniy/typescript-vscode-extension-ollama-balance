# Proposal

## Why

Three usability issues remain after the previous release: the poll-interval spinner stretches across the settings panel, the status-bar tooltip has a redundant footer hint about click actions, and the status-bar menu has no shortcut to the Ollama dashboard. Porting the JetBrains fix to VS Code covers the last two; VS Code renders the `ollamaBalance.pollInterval` setting with its native settings control, so the spinner layout fix has no VS Code equivalent.

## What Changes

- Remove the bottom "Update now · Set API key… · Copy raw response" links from the status-bar tooltip.
- Add an "Ollama dashboard" action to the status-bar item menu and command palette that opens `https://ollama.com/dashboard` in the system browser.
- Documentation and specs are updated for the removed tooltip footer and the new action.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `quota-indicator`: tooltip has no click-action footer; commands and menu include "Ollama dashboard" opening `https://ollama.com/dashboard`.

## Impact

- Rendering: `src/render.ts`, `src/render.test.ts`.
- Platform layer: `src/extension.ts` (menu entry and command), `package.json` (command contribution), `README.md`.
- OpenSpec: `quota-indicator` spec delta.
