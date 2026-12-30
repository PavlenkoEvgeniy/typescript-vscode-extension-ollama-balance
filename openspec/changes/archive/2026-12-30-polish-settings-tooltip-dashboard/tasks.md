# Tasks

## 1. Tooltip footer

- [x] 1.1 Remove the click-action footer from `tooltipMarkdown` in `src/render.ts` and add tests asserting the footer is absent for every state; verify tests pass

## 2. Dashboard action

- [x] 2.1 Add `ollamaBalance.openDashboard` opening `https://ollama.com/dashboard` via `vscode.env.openExternal`, add the "Ollama dashboard" entry to the status-bar menu after "Show details", and contribute the command in `package.json`
- [x] 2.2 Verify the command is registered, wired into the menu, and passed to `context.subscriptions`

## 3. Docs and verification

- [x] 3.1 Update `README.md` tooltip description and commands table for the removed footer and "Ollama dashboard"
- [x] 3.2 Run `npm run typecheck`, `npm test`, and `openspec validate --strict polish-settings-tooltip-dashboard`; verify all pass
- [x] 3.3 Sync main specs and archive the OpenSpec change

## Workflow follow-up

- Bump the version, commit, push the branch, merge into `main`, publish the release, and update the task journal.
