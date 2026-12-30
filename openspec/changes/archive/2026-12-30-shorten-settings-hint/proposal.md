# Proposal

## Why

The poll-interval explanation in the extension settings is a long multi-sentence text that wraps across several lines. The user asked to shorten it to a single short sentence, matching the JetBrains plugin: `Time interval for balance update.`

## What Changes

- Replace the multi-sentence `ollamaBalance.pollInterval` description in `package.json` with the short text `Time interval for balance update.`
- Keep the README settings table description aligned with the setting.
- Specs are updated for the concise settings description.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `quota-polling`: the extension settings display the concise poll-interval explanation `Time interval for balance update.` without horizontal scrolling.

## Impact

- Manifest: `package.json` setting description.
- Documentation: `README.md`.
- OpenSpec: `quota-polling` spec delta.
