# Design

## Context

See `proposal.md`. The status-bar text uses `$(ollama)` and `package.json` contributes an icon with id `ollama`. VS Code validates `contributes.icons` keys against `^[A-Za-z0-9]+(-[A-Za-z0-9]+)+$` (at least two hyphen-separated segments, `component-iconname`). The renderer log records the rejection:

```
'configuration.icons' keys represent the icon id and can only contain letter, digits and minuses. They need to consist of at least two segments in the form `component-iconname`.
```

Because the icon is not registered, no `.codicon-ollama:before` rule is generated and the `$(ollama)` span stays empty.

## Goals / Non-Goals

**Goals:**

- Register the icon font so the Ollama icon renders in the status bar in every state.
- Prevent a single-segment icon id from regressing silently.

**Non-Goals:**

- Changing the icon artwork, the font file, or the status-bar text.
- Changing any spec-level behaviour; the existing `quota-indicator` spec already requires the icon.

## Decisions

- **Use the id `ollama-balance`.** It is a valid two-segment id, namespaced to the extension, and is used both as the `contributes.icons` key and in the status text `$(ollama-balance)`.
- **Keep the icon reference in the `ICON` constant.** `src/render.ts` already centralises the prefix; only its value changes.
- **Add a manifest-level regression test.** `src/render.test.ts` parses `package.json`, checks that the id in `ICON` matches VS Code's multi-segment rule, and asserts that `contributes.icons` contains it. This catches the exact class of bug in `npm test` before a release.

## Risks / Trade-offs

- [Users may have an older version with the broken id] → The fix is released as 1.3.1; installing the new VSIX replaces 1.3.0. No settings or stored keys change.
