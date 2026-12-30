# Design

## Context

See `proposal.md`. `tooltipMarkdown` in `src/render.ts` appends a Markdown footer line with command links. The status-bar menu and command registrations live in `src/extension.ts`; command titles are contributed in `package.json`. The JetBrains spinner width fix targets its Swing settings row; VS Code renders extension settings with its native settings editor controls, so there is no custom spinner to constrain.

## Goals / Non-Goals

**Goals:**

- Remove the tooltip footer line.
- Add an "Ollama dashboard" action that opens `https://ollama.com/dashboard`.

**Non-Goals:**

- Changing the settings storage, polling logic, or other actions.
- Adding authentication or embedding the dashboard inside VS Code.
- Changing the native VS Code settings control for `ollamaBalance.pollInterval` (the JetBrains spinner-width fix does not apply).

## Decisions

- **Delete the tooltip footer line entirely.** The status-bar menu itself shows the available actions; repeating them in the tooltip adds noise and command links are no longer needed in the hover.
- **Add `ollamaBalance.openDashboard` using `vscode.env.openExternal`.** The action is placed in the status-bar menu after "Show details" and before "Copy raw response", matching the JetBrains menu order, and is also available from the command palette as "Ollama Balance: Open Dashboard". `vscode.env.openExternal` opens the URL in the user's default browser.
- **Keep the dashboard URL in one constant.** The menu entry and the command both call the same helper, so the URL cannot drift between entry points.

## Risks / Trade-offs

- [Browser unavailable in headless/test environments] → The action only invokes `openExternal` on user click; no change to polling or startup.
- [Command palette label differs from menu label] → The menu entry follows the JetBrains wording "Ollama dashboard", while the command palette title uses the existing "Ollama Balance: …" verb pattern ("Open Dashboard"), matching the other commands.
