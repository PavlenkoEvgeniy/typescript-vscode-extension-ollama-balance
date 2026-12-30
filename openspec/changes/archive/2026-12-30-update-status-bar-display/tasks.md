# Tasks

## 1. Legacy percentage presentation

- [x] 1.1 Change legacy status text in `src/render.ts` to render the primary window's used fraction (`percent(primary.used)`), and add tests asserting `60%` for `weekly.remaining_percent = 40`
- [x] 1.2 Render every legacy window in the tooltip and details picker as a used percentage, label the session window `Session (5 hours)`, and add tests asserting the 5-hour session percentage appears in both tooltip and details
- [x] 1.3 Update status rendering tests for changed legacy text, tooltip, and details, and verify `npm test` and `npm run typecheck` pass

## 2. Ollama icon and status-bar text

- [x] 2.1 Add the Ollama icon assets: copy the JetBrains project's `ollama.svg` to `media/ollama.svg`, build the one-glyph font `media/ollama.ttf` (U+E900), verify it loads and renders with a font tool
- [x] 2.2 Contribute the `ollama` icon in `package.json` (`contributes.icons`) and exclude the source SVG from the package in `.vscodeignore`
- [x] 2.3 Prefix every status-bar text in `src/render.ts` with `$(ollama) `, remove the word "Ollama" and the `$(cloud)`/`$(key)` glyphs (`$97.50`, `60%`, `no key`, `⚠ offline`, stale `⚠`), and verify tests assert the texts contain no "Ollama" and no `$(cloud)`/`$(key)`
- [x] 2.4 Verify legacy no-primary, stale, no-key, and error states render with the icon prefix and without the word "Ollama" via tests

## 3. Documentation and verification

- [x] 3.1 Update `README.md` state table, tooltip description, behaviour bullets, and troubleshooting for used percentages, the 5-hour session window, and icon-prefixed texts; verify the documented examples match the tests
- [x] 3.2 Update `CONTEXT.md` to note the legacy displayed value is the used share and that `session` is the 5-hour window; verify terms match the tooltip and README
- [x] 3.3 Run `npm run typecheck`, `npm test`, and `openspec validate --strict update-status-bar-display`; verify all pass

## Workflow follow-up

- Archive the OpenSpec change after implementation and verification.
- Verify the archive updated `openspec/specs/quota-indicator/spec.md` and `openspec/specs/api-key-management/spec.md`.
