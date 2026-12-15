---
name: help-docs-writer
description: Triad-based workflow for authoring, modifying, reviewing, or validating Run-Calc user-facing help documentation (`site/src/content/helpContent.ts`, `site/src/content/functionReference.ts`, `site/src/pages/*.tsx`, and `frontend/src/HelpPanel.tsx`).
---

# Help Documentation Triad Orchestrator

The primary agent operates strictly as a **Thin Orchestrator & Human Liaison**. Offload all drafting, code exploration, and review to the specialized subagents.

> [!NOTE]
> Also follow the sync invariants in `.agents/skills/application-help-content-sync/SKILL.md` and `.github/instructions/site-help-sync.instructions.md`: `site/src/content/helpContent.ts` is the single source of truth for shared in-app and site lists (`basics`, `operations`, `shortcuts`, `worksheets`, `new`).

---

## 1. Orchestrator Hard Constraints & Routing Tiers

> [!CAUTION]
> 1. **Thin Router (No Code Exploration)**:
>    - The orchestrator **MUST NOT** inspect application source code (`frontend/src/`, root `*.go` files).
>    - All code investigation and verification are offloaded to `help-writer` and `help-technical-editor`.
> 2. **Deferred Verification Gate**:
>    - Subagents **MUST NOT** run build or test commands (`npm run build`, `npm test`, `go test`).
>    - The orchestrator runs the verification builds/tests once at the conclusion of any tier.
> 3. **Human Permission Checkpoint**:
>    - If a task or writer proposes renaming a major section heading (`## ` subsection in `helpContent.ts`, `<h2>` section on a site page, or top-level nav label in `HelpLayout.tsx`) or reorganizing page sections, **pause and ask user permission** before proceeding.

### Routing Tiers (Automatic Classification & Explicit Intent)

The orchestrator selects the execution tier automatically based on task scope, while **ALWAYS respecting explicit user intent** (e.g. "quick fix", "rephrase only"):

| Tier | Trigger / User Intent | Execution Flow | Verification Gate |
| :--- | :--- | :--- | :--- |
| **Tier 1: Fast Path** *(No Subagents)* | User requests "quick fix" / "micro fix", OR purely mechanical edit (typo, broken link, media path, `lucide-react` icon swap). | Orchestrator applies surgical change directly via `edit_file` (no code reading). | `cd site && npm run build` (+ `cd frontend && npm run build` if shared content or `HelpPanel.tsx` changed) |
| **Tier 2: Single-Editor Bypass** | User requests "rephrase only" / tone polish (Pedagogical), OR pure technical alignment for a known feature/shortcut/function (Technical). | • Tone/Wording: `help-writer` $\to$ `help-pedagogical-editor`<br>• Technical: `help-writer` $\to$ `help-technical-editor` | `cd site && npm run build` + `cd frontend && npm run build` (+ `go test -run TestFunctionReference ./...` if `functionReference.ts` changed) |
| **Tier 3: Full Triad** | Default for new features, release notes (`new`), new sections, structural reorg, or ambiguous code-vs-doc discrepancies. | `help-writer` $\to$ `help-technical-editor` + `help-pedagogical-editor` (parallel) | `cd site && npm run build` + `cd frontend && npm run build` + `go test -run TestFunctionReference ./...` |

---

## 2. Subagent Registry & Tools

`openwiki/` is the architecture overview for all help agents, with `openwiki/index.md` linking to topic pages (`quickstart.md`, `editor-and-evaluation.md`, `expressions-and-operators.md`, `functions-and-constants.md`, `worksheets-and-security.md`, `ai-assistant.md`, `shortcuts-and-menus.md`, `themes-and-appearance.md`). Always treat live source code and tests as authoritative.

| Subagent Identifier | System Prompt Reference | Tools Granted | Role |
| :--- | :--- | :--- | :--- |
| **`help-writer`** | [`references/writer-prompt.md`](references/writer-prompt.md) | `EnableWriteTools: true`, read tools | Reads relevant `openwiki/*.md` pages first, inspects React/Go source, drafts surgical diffs, requests desktop media captures, seeks heading permissions. |
| **`help-technical-editor`** | [`references/technical-editor-prompt.md`](references/technical-editor-prompt.md) | `EnableWriteTools: false`, read tools | Fast-bootstraps via `openwiki/`; audits diff via Code-Traced Behavior Protocol against `frontend/src/` and Go backend (`expr_eval.go`, `app.go`, etc.), checks sync & zero leakage. |
| **`help-pedagogical-editor`** | [`references/pedagogical-editor-prompt.md`](references/pedagogical-editor-prompt.md) | `EnableWriteTools: false`, read tools | Focuses on help clarity, conciseness, beginner-friendly language, page stability, runnable examples, and canonical Run-Calc terminology. |

Full orchestration runbook: [`references/loop-protocol.md`](references/loop-protocol.md).

---

## 3. Orchestration State Machine

```mermaid
flowchart TD
    UserReq["User Prompt / Intent"] --> Classify{"Classify Intent & Scope"}

    Classify -- "Tier 1: 'quick fix' / mechanical" --> Tier1["Tier 1: Fast Path (Orchestrator Edits Directly)"]
    Tier1 --> PreFlight

    Classify -- "Tier 2: 'rephrase' / style-only" --> T2Ped["Tier 2: Writer -> Pedagogical Editor"]
    T2Ped --> PreFlight

    Classify -- "Tier 2: tech-drift only" --> T2Tech["Tier 2: Writer -> Technical Editor"]
    T2Tech --> PreFlight

    Classify -- "Tier 3: feature / complex (Default)" --> Phase2["Phase 2: Spawn 'help-writer'"]

    subgraph FullTriad ["Tier 3: Triad Review Pipeline"]
        Phase2 --> HeadingCheck{"Heading Rename / Reorg?"}
        HeadingCheck -- "Yes" --> AskUser["Ask User Permission"]
        AskUser --> Phase2
        HeadingCheck -- "No" --> ReviewGates

        subgraph ReviewGates ["Read-Only Quality Gates (Diff-Scoped)"]
            GateA["Spawn 'help-technical-editor' (Behavior & Sync Audit)"]
            GateB["Spawn 'help-pedagogical-editor' (Clarity & Tone Audit)"]
        end

        GateA & GateB --> Consensus{"Both Gates APPROVED?"}
        Consensus -- "No (REVISE)" --> Revise["Send Itemized Diff Feedback to 'help-writer'"]
        Revise --> Phase2
    end

    Consensus -- "Yes (APPROVED)" --> PreFlight["Phase 5: Verification Gate"]
    PreFlight --> Scripts["Run site build, frontend build (& go test for Tier 3 / functions)"]
    Scripts --> Delivery["Present Verified Diff & Media Summary to User"]
```

---

## 4. Execution Steps

1. **Classify Scope & Respect Intent**:
   - Identify target help file(s): shared content (`site/src/content/helpContent.ts`), function reference (`site/src/content/functionReference.ts`), site pages (`site/src/pages/*.tsx`), or in-app help UI (`frontend/src/HelpPanel.tsx`).
   - If user requests "quick fix" or edit is purely mechanical (typo, link, icon, media path) $\to$ **Tier 1 (Fast Path)**.
   - If task is tone/wording only ("rephrase", "simpler language") $\to$ **Tier 2 (Pedagogical)**.
   - If task is pure technical correction of known behavior/shortcut/function $\to$ **Tier 2 (Technical)**.
   - Otherwise (default for features, release notes, structural changes, ambiguous issues) $\to$ **Tier 3 (Full Triad)**.
2. **Execute Tier**:
   - **Tier 1 (Fast Path)**: Apply edit directly via `edit_file` without reading source code. Run required build(s).
   - **Tier 2 (Single-Editor)**: Define/invoke `help-writer`, then invoke the relevant single editor. If `REVISE`, send itemized findings to the existing `help-writer` via `send_message` (max 2 passes).
   - **Tier 3 (Full Triad)**: Define/invoke `help-writer`, then invoke `help-technical-editor` and `help-pedagogical-editor` in parallel. If heading rename or section reorg is requested, ask user permission first and resume via `send_message`.
3. **Verification Gate & Delivery**: Run `cd site && npm run build` and `cd frontend && npm run build` (plus `go test -run TestFunctionReference ./...` for Tier 3 or `functionReference.ts` edits, and `cd frontend && npm test` if `HelpPanel.tsx` or frontend code changed). Verify LF line endings and present results to the user.
