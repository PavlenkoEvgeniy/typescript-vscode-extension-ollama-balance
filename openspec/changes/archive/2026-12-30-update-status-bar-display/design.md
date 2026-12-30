# Design

## Context

See `proposal.md` for motivation. The domain layer already normalises both `/api/balance` branches to the usage fraction (`usedFraction` in `src/quota.ts`); only presentation is inverted on the legacy branch. `src/status.ts` builds the status-bar text, Markdown tooltip, and colour from the same `View` model; `src/extension.ts` builds the Show Details picker.

## Goals / Non-Goals

**Goals:**

- Render legacy plan percentages as usage (spent), consistent with ollama.com and with the existing colour threshold basis.
- Make the 5-hour session percentage visible in the hover tooltip and details picker alongside the weekly percentage.
- Prefix the status-bar value with the Ollama icon for every plan and state, without the redundant word "Ollama".

**Non-Goals:**

- Changing parsing, wire-field handling, or the domain usage fraction.
- Changing which window is primary (the first of monthly/weekly/session present).
- Adding new network requests, including loading the icon remotely.
- Redesigning the extension's Marketplace icon (`images/icon.png`).

## Decisions

### Flip only the legacy presentation to usage

Legacy status text uses `percent(primary.used)` instead of `percent(1 - primary.used)`. The tooltip and details picker present each window as `<used>% used` and drop the "remaining/left" wording; the primary summary line becomes `Window usage:` followed by one line per window. This keeps a single polarity everywhere and matches the thresholds, which already operate on the usage fraction. Changing the parser to store a remaining fraction was rejected because it would invert the domain model and duplicate polarity logic.

### Show all legacy windows, naming the 5-hour session explicitly

The tooltip and details iterate over every parsed window and render each as `<label>: <used>% used`. The session window label in `format.ts` becomes `Session (5 hours)` so the rolling 5-hour window is recognisable and matches the site's "5 hours" wording. This guarantees the 5-hour figure appears in the hover tooltip, not only in Show Details.

### Bundle the Ollama icon as a contributed icon font

VS Code status-bar text renders only codicons and icons contributed through `contributes.icons`, not arbitrary SVG images. The JetBrains plugin's new 16 px Ollama favicon (`ollama.svg`) is therefore converted to a one-glyph TrueType font at `media/ollama.ttf` (glyph `U+E900`) and contributed as the `ollama` icon in `package.json`. The glyph is monochrome and inherits the status-bar foreground colour, so one font serves both light and dark themes. The source SVG is kept as `media/ollama.svg` but excluded from the packaged extension with `.vscodeignore`. The status text prefixes every state with `$(ollama) `. Keeping the icon in the status text rather than in a separate UI layer mirrors how VS Code status items are built.

### Keep the warning glyph where it carries state

The cloud glyph (`$(cloud)`), key glyph (`$(key)`), and the word `Ollama` are removed from the status text; the no-key text becomes `no key`. The warning mark (`⚠`) stays as the staleness/error mark (`⚠ offline`, `⚠ bad key`, `$97.50 ⚠`), replacing the `$(warning)` codicon so the prefix is consistent across states. Tooltip title and details picker still use "Ollama Balance" as the product name, where it provides context.

## Risks / Trade-offs

- [Icon contrast on light and dark themes] → The glyph is rendered with the inherited status-bar foreground colour, so it matches the theme text colour in both light and dark modes.
- [Users may read old "remaining" wording in stale builds] → Tooltip, details, README, and glossary all use used percentages; the spec scenarios assert the new polarity.
- [Session label change may affect tooltip comparisons] → Tests and specs are updated together; the domain glossary notes that `session` is the 5-hour window.
- [Icon font tooling reproducibility] → The committed `media/ollama.svg` source is kept next to the generated font so it can be regenerated and reviewed; the font file is tiny (about 2 KB).

## Migration Plan

No data migration. Update the extension in place; on rollback install the previous VSIX.
