# Protocol: Help Documentation Hybrid Orchestration

Operational state machine for **Orchestrator Mode** supporting both **Single-Target** (in-session authoring) and **Multi-Page Parallel** (per-page worker fan-out) workflows for Run-Calc help documentation.

---

## 1. Role Ownership & Subagent Lifecycle

| Role | Execution Surface | Tool Grant | Lifecycle |
| :--- | :--- | :--- | :--- |
| **Coordinator / Author (Planner + Executor)** | Active Orchestrator Mode session | Full workspace read/write (`read_file`, `edit_file`, `run_command`) | Single-target: authors directly. Multi-page: partitions disjoint page files, exclusively owns shared files (`site/src/content/helpContent.ts`, `site/src/types/help.ts`, `site/src/components/HelpLayout.tsx`, `frontend/src/HelpPanel.tsx`), routes messages, runs final verification gate. |
| **`help-topic-worker`** | Subagent *(Multi-page Tier 2–3 only)* | `EnableWriteTools: true`, `Workspace: "inherit"` | Registered once via `define_subagent` using [`topic-worker-prompt.md`](topic-worker-prompt.md). Invoked once per disjoint page file in parallel; each worker is locked to its assigned `site/src/pages/{Page}.tsx` (or `site/src/content/functionReference.ts`). Reused via `send_message` on heading approvals or `REVISE` passes. |
| **`help-technical-editor`** | Subagent *(Tier 3 only)* | `EnableWriteTools: false` | Registered once via `define_subagent` using [`technical-editor-prompt.md`](technical-editor-prompt.md). Invoked per target in parallel with `help-pedagogical-editor`. Reused via `send_message` on `REVISE`. |
| **`help-pedagogical-editor`** | Subagent *(Tier 3 only)* | `EnableWriteTools: false` | Registered once via `define_subagent` using [`pedagogical-editor-prompt.md`](pedagogical-editor-prompt.md). Invoked per target in parallel with `help-technical-editor`. Reused via `send_message` on `REVISE`. |

---

## 2. Single-Target Pipeline (1 File or Shared-Only)

```
[User Request (1 target)]
       │
       ├─► (Tier 1: mechanical)     ──► [Edit Directly via edit_file] ──────────────────────────┐
       ├─► (Tier 2: single-domain)  ──► [Draft In-Session] ──► [Matching Self-Audit] ───────────┤
       ▼ (Tier 3: complex / default)                                                             │
[Draft In-Session: openwiki -> React/Go Code -> edit_file]                                      │
       ├─► (Heading rename?) ──► [Pause & Ask User Permission]                                  │
       ▼                                                                                        │
[Parallel Read-Only Gates: help-technical-editor || help-pedagogical-editor]                    │
       ├─► (Either REVISE?) ──► Fix in-session ──► send_message to flagging reviewer(s) (≤2)    │
       ▼ (Both APPROVED)                                                                        │
[Final Verification Gate: site build + frontend build (& go test for Tier 3 / functions)] ◄─────┘
       ▼
[Delivery to User]
```

---

## 3. Multi-Page Parallel Pipeline (2+ Disjoint Pages, e.g. `OperationsPage.tsx` + `WorksheetsPage.tsx`)

```
[User Request (N pages, Tier 2–3)]
       │
       ▼
[Coordinator: Partition Disjoint Pages & Keep Exclusive Ownership of helpContent.ts / HelpLayout.tsx / HelpPanel.tsx]
       │
       ├──► Page 1: invoke_subagent(help-topic-worker, "OperationsPage.tsx") ───┐
       ├──► Page 2: invoke_subagent(help-topic-worker, "WorksheetsPage.tsx") ───┼── (Run in parallel)
       └──► Page N: invoke_subagent(help-topic-worker, "{Page}.tsx") ───────────┘
                                  │
           (Any worker proposes heading rename? Coordinator asks user -> send_message to resume)
                                  │
       ┌──────────────────────────┴──────────────────────────┐
       │ (Tier 2)                                            │ (Tier 3)
       ▼                                                     ▼
[Workers self-audit before returning]          [As each page finishes, spawn parallel reviewers:]
       │                                         Page i -> (help-technical-editor || help-pedagogical-editor)
       │                                         ├─► (REVISE?) -> send_message to Page i worker
       │                                         │                -> send_message to flagging reviewer(s) (≤2)
       │                                         ▼ (All pages APPROVED)
       └──────────────────────────┬──────────────────────────┘
                                  ▼
[Coordinator: Apply any shared helpContent.ts / HelpLayout.tsx / HelpPanel.tsx updates]
                                  │
                                  ▼
[Single Final Verification Gate: site build + frontend build (& go test for Tier 3 / functions)]
                                  │
                                  ▼
[Consolidated Delivery to User (per-target diffs, verdicts, media request cards)]
```

---

## 4. Orchestration Rules

1. **OpenWiki Freshness & Pre-Flight Confirmation (Tier 2–3)**: Before exploring code or spawning subagents on Tier 2–3, read `openwiki/.last-update.json` (`status`, `updatedAt`, optional `gitHead`) and check whether `frontend/src/` or root `*.go` files changed since then (or if `status` is incomplete/interrupted). Include the freshness status along with the detected target(s), tier, and recommended Antigravity setup (**Orchestrator (Neon Medium + Hydrogen)**) in `ask_question` (skip confirmation on Tier 1 or when the user says "just run" / "no confirm"). If OpenWiki is stale or incomplete, offer a `Pause so I can refresh OpenWiki first` option and pass the list of changed files to any spawned topic workers / technical editors.
2. **Subagent Model Tiers**: Use `Model: "inherit"` for `help-topic-worker` and `help-technical-editor`, and `Model: "flash"` for `help-pedagogical-editor`.
3. **Disjoint File Locking**: In multi-page mode, every `help-topic-worker` is strictly limited to its single assigned file (`site/src/pages/{Page}.tsx` or `site/src/content/functionReference.ts`). Never assign two workers to the same file, and never let workers edit shared files (`site/src/content/helpContent.ts`, `site/src/types/help.ts`, `site/src/components/HelpLayout.tsx`, `frontend/src/HelpPanel.tsx`).
4. **Pipelined Tier 3 Reviews**: In multi-page Tier 3 runs, you do not need to wait for all `N` workers to finish before starting reviews — as soon as Page 1's worker returns its diff, immediately spawn Page 1's `help-technical-editor` and `help-pedagogical-editor` while Page 2 is still drafting.
5. **Reuse Existing Subagents on `REVISE`**: Always use `send_message` to the existing `conversationId` of the topic worker and flagging reviewer(s) rather than spawning fresh subagents. Cap at 2 review passes per target.
6. **Single Deferred Verification Gate**: Subagents never run terminal scripts. Run `cd site && npm run build`, `cd frontend && npm run build`, and `go test -run TestFunctionReference ./...` (plus `cd frontend && npm test` if `HelpPanel.tsx` changed) once after all targets finish.
7. **Human Permission**: Pause and get user approval before any major heading rename (`## ` in `helpContent.ts`, `<h2>` on a site page, or nav label in `HelpLayout.tsx`) or section reorganization.
