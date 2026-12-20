# Application

Run-Calc (Wails v3.0.0 + React 19)

Notepad-style expression evaluator with worksheet management, AI integration, and advanced math functions.

**Package manager**: 
 - npm (use `npm install --no-fund` in frontend)
 - use gol-lang tools for wails go files.

| Action | Command |
|---|---|
| Dev server | `wails3 dev` |
| Generate bindings | `wails3 generate bindings -ts` |
| Tests | `go test ./...` (build frontend first), `cd frontend && npm test` |
| Build | `wails3 task build` / `wails3 task windows:build` |

- Full commands, repo structure, CI: [`docs/build-and-dev.md`](docs/build-and-dev.md)\
- Library/framework/API/Specifications docs lookups (`context7`,`ctx7`): [`docs/ctx7-workflow.md`](docs/ctx7-workflow.md)\
- Coding conventions & instruction file map: [`docs/constraints.md`](docs/constraints.md)

Load a skill from `<available_skills>` for domain-specific guidance (e.g. `application-calculator`, `application-test`).

When `docs/*` or skills conflict with `.github/copilot-instructions.md`, `docs/*` and skills take precedence.

<!-- OPENWIKI:START -->

## OpenWiki

This repository has a generated `openwiki/` evidence index. It is optional just-in-time context, not required startup reading.

- Do not enumerate, preload, or search wikis at task start. Use retrieval when the user asks for it, when unfamiliar architecture or dependency behavior materially affects the task, or when source inspection leaves an important uncertainty. Stop once the question is grounded.
- When those conditions apply and OpenWiki retrieval tools are available, use `openwiki_search` for just-in-time context and `openwiki_read` for the relevant complete sections. If search returns `workspace_required`, ask which listed workspace to use and retry with its ID.
- Use `openwiki_list_workspaces` or `openwiki_list_wikis` when workspace membership itself needs to be discovered.
- If the retrieval tools are unavailable, read `openwiki/quickstart.md` and follow its links to the relevant pages.
- Treat source code and tests as authoritative. A brief's unknowns and review items are verification gaps, not automatic requirements.
- Prefer the narrowest quiet validation that proves the changed behavior. Preserve complete failure output.

Use the repository's documented maintenance process to refresh generated pages after source changes. Check its configuration and completed runs before relying on automatic updates. Do not hand-edit generated OpenWiki pages unless explicitly asked; prefer updating source code/docs and letting OpenWiki regenerate.

<!-- OPENWIKI:END -->
