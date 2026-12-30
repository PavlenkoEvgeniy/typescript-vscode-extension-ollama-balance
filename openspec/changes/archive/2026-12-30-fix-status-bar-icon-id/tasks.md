# Tasks

## 1. Fix icon id

- [x] 1.1 Rename the `contributes.icons` key in `package.json` from `ollama` to `ollama-balance`
- [x] 1.2 Change `ICON` in `src/render.ts` to `$(ollama-balance)`
- [x] 1.3 Add a regression test in `src/render.test.ts` asserting the icon id in `ICON` is a valid multi-segment id and is present in `package.json`

## 2. Verification and release

- [x] 2.1 Run `npm run typecheck`, `npm test`, and `npm run compile`; verify all pass
- [x] 2.2 Verify the icon font loads in Chromium (same OTS sanitizer as VS Code) and that the manifest icon id matches VS Code's validation regex
- [x] 2.3 Validate and archive the OpenSpec change
- [x] 2.4 Bump the version to 1.3.1, commit, push the branch, merge into `main`, publish the release, and update the task journal

## Workflow follow-up

- Download the `1.3.1` VSIX to `~/Downloads` and verify the manifest contains the `ollama-balance` icon id.
