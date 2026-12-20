# Protocol: Help Documentation Triad Orchestration

Operational state machine coordinating `help-writer`, `help-technical-editor`, and `help-pedagogical-editor` for Run-Calc help documentation.

---

## 1. Subagent Lifecycle & Permissions

| Subagent Identifier | System Prompt Reference | Tools Granted | Role |
| :--- | :--- | :--- | :--- |
| `help-writer` | [`writer-prompt.md`](writer-prompt.md) | `EnableWriteTools: true`, read tools | Reads relevant `openwiki/*.md` pages first, explores React/Go codebase, drafts surgical diffs, emits desktop media capture requests, seeks heading permissions. |
| `help-technical-editor` | [`technical-editor-prompt.md`](technical-editor-prompt.md) | `EnableWriteTools: false`, read tools | Fast-bootstraps via `openwiki/`, diff-scoped Code-Traced Behavior audit against `frontend/src/` and Go backend, checks site/app help sync and zero leakage. |
| `help-pedagogical-editor` | [`pedagogical-editor-prompt.md`](pedagogical-editor-prompt.md) | `EnableWriteTools: false`, read tools | Focuses on clarity, concise wording, beginner-friendly language, page stability, runnable Run-Calc examples, and canonical terminology. |

---

## 2. State Machine Pipeline

```
[User Request / Intent]
       │
       ├─► (Tier 1: "quick fix" / mechanical) ──► [Orchestrator Fast Path: apply diff directly] ──┐
       │                                                                                           │
       ├─► (Tier 2: "rephrase" / style-only)  ──► [help-writer] ──► [help-pedagogical-editor] ────┤
       │                                                                                           │
       ├─► (Tier 2: tech-drift only)          ──► [help-writer] ──► [help-technical-editor] ──────┤
       │                                                                                           │
       ▼ (Tier 3: Default / feature / structural reorg / complex)                                  │
[Phase 1: Target Doc Identification] (Orchestrator: Thin Router — DO NOT READ CODE)               │
       │                                                                                           │
       ▼                                                                                           │
[Phase 2: Invoke help-writer] (Reads openwiki/*.md -> React/Go code -> surgical draft)             │
       │                                                                                           │
       ├─► (Heading rename proposed?) ──► [Ask User Permission] ──► (Approved) ──┐                 │
       │                                                                         │                 │
       ├─► (Media capture needed?) ────► [Emit Media Capture Request Card]       │                 │
       ▼                                                                         │                 │
[Phase 3: Dispatch Review Editors (Parallel)] ◄──────────────────────────────────┘                 │
       │                                                                                           │
       ├──► Gate A: help-technical-editor (Fast-bootstrap via openwiki -> Behavior & Sync audit)   │
       └──► Gate B: help-pedagogical-editor (Audit clarity, wording, examples & stability)         │
       │                                                                                           │
       ▼                                                                                           │
[Phase 4: Consensus Check]                                                                         │
       ├─► (Either REVISE?) ──► Consolidate issues ──► send_message to help-writer (Max 2 passes)  │
       │                                                                                           │
       ▼ (Both APPROVED)                                                                           │
[Phase 5: Verification Gate] ◄─────────────────────────────────────────────────────────────────────┘
       │
       ├──► Run builds/tests: `cd site && npm run build`, `cd frontend && npm run build`
       │    (+ `go test -run TestFunctionReference ./...` for Tier 3 or functionReference.ts)
       │
       ▼
[Delivery to User] (Present surgical diff & media summary)
```

---

## 3. Orchestration Rules

1. **Routing Classification & User Intent**:
   - Honor user keywords: "quick fix" $\to$ Tier 1, "rephrase" / "style only" $\to$ Tier 2 Pedagogical, "tech only" $\to$ Tier 2 Technical.
   - For unstated intent: classify purely mechanical edits into Tier 1, single-domain changes into Tier 2, and new features, release notes, or new sections into Tier 3.
2. **Thin Router**: The orchestrator MUST NOT read application source code (`frontend/src/`, root `*.go`). Offload exploration to `help-writer` and verification to `help-technical-editor`. On Tier 1, the orchestrator only edits help files without code investigation.
3. **Reuse Existing Subagents on `REVISE`**: Always send itemized revision feedback via `send_message` to the existing `help-writer` and flagging reviewer(s) rather than spawning duplicate subagents. Cap at 2 review passes.
4. **Deferred Verification**: Subagents MUST NOT execute build or test commands. The orchestrator runs all builds and tests once at Phase 5.
5. **Human Permission**: If any change proposes renaming a major section heading (`## ` subsection in `helpContent.ts`, `<h2>` on a site page, or nav item in `HelpLayout.tsx`) or reorganizing sections, pause and solicit user permission before editing.
