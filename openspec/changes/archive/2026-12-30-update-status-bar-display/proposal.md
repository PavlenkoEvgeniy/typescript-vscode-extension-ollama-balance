# Proposal

## Why

On legacy plans the status bar currently shows the remaining percentage, while ollama.com shows the used percentage; the inverted polarity makes the same account look nearly full when it is nearly exhausted. The status bar also repeats the word "Ollama" next to a generic cloud glyph instead of using the Ollama icon, and the hover tooltip and details picker do not surface the 5-hour session percentage as clearly as the site does.

## What Changes

- Legacy plans show the **used** percentage in the status bar instead of the remaining percentage, matching ollama.com.
- The legacy tooltip and details picker show every window — including the 5-hour session window — as a used percentage, so the 5-hour figure is visible on hover.
- The status-bar value is prefixed by the Ollama icon for all plans and states; the redundant word "Ollama" and the cloud/key glyphs are removed from the status-bar text.
- Documentation and specs are updated for the changed display polarity, tooltip content, and status-bar presentation.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `quota-indicator`: legacy status-bar value displays the used percentage; tooltip and details show used percentages for all windows including the 5-hour session window; status-bar text no longer contains the word "Ollama" and uses the Ollama icon.
- `api-key-management`: the no-key state no longer includes the word "Ollama" or the key glyph in the status-bar text.

## Impact

- Rendering: `src/status.ts`, `src/extension.ts`, `src/format.ts`, and tests.
- Extension manifest and assets: `package.json` (`contributes.icons`), `media/ollama.ttf` icon font built from the Ollama favicon SVG, `.vscodeignore`.
- Docs: `README.md`, `CONTEXT.md`.
