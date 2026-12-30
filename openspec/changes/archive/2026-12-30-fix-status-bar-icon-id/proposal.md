# Proposal

## Why

In release 1.3.0 the status bar shows the balance but not the Ollama icon. VS Code rejects the contributed icon id `ollama` because `contributes.icons` keys must have at least two segments (`component-iconname`), so the icon is never registered and `$(ollama)` renders nothing.

## What Changes

- Rename the contributed icon id from `ollama` to `ollama-balance` in `package.json`.
- Reference the icon as `$(ollama-balance)` in the status-bar text.
- Add a regression test that the icon id used in the status text is a valid multi-segment id present in the manifest.
- Bump the extension version to 1.3.1.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The `quota-indicator` spec already requires the status bar item to show the Ollama icon; this is a bug fix bringing the implementation in line with the existing spec, so no spec delta is needed (`skip_specs: true`).

## Impact

- Manifest: `package.json` (`contributes.icons` key, version).
- Rendering: `src/render.ts` (`ICON`), `src/render.test.ts`.
- Release: `1.3.1`.
