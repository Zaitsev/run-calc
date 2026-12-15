---
name: help-docs-orchestrator
description: Hybrid Orchestrator-Mode workflow for authoring, modifying, reviewing, or validating Run-Calc user-facing help documentation (`site/src/content/helpContent.ts`, `site/src/content/functionReference.ts`, `site/src/pages/*.tsx`, and `frontend/src/HelpPanel.tsx`). Uses Planner+Executor directly for exploration, drafting, and Tier 1–2 audits, and spawns read-only adversarial reviewers in parallel for Tier 3 changes.
---

# Help Documentation Hybrid Orchestrator

Designed for **Antigravity Orchestrator Mode** (native Planner + Executor split) for Run-Calc's synchronized help site and in-app help panel.
- **Single-Target Mode**: The active session acts directly as **Author & Coordinator** (0 writer subagents); fresh-context read-only reviewers are spawned only on Tier 3.
- **Multi-Page Parallel Mode** *(2+ site pages, e.g. `OperationsPage.tsx` + `WorksheetsPage.tsx`)*: The active session acts as **Coordinator** and fans out one `help-topic-worker` per disjoint page file in parallel (strictly file-locked to its assigned `site/src/pages/{Page}.tsx` or `site/src/content/functionReference.ts`), while the Coordinator exclusively owns shared files (`site/src/content/helpContent.ts`, `site/src/types/help.ts`, `site/src/components/HelpLayout.tsx`, `frontend/src/HelpPanel.tsx`), with parallel per-target reviewers on Tier 3 and a single verification gate at the end.

> [!NOTE]
> Always uphold the sync invariants in `.agents/skills/application-help-content-sync/SKILL.md` and `.github/instructions/site-help-sync.instructions.md`: `site/src/content/helpContent.ts` is the single source of truth for shared in-app and site lists (`basics`, `operations`, `shortcuts`, `worksheets`, `new`).

---

## 1. Hard Constraints & Routing Tiers

> [!CAUTION]
> 1. **Single-Target vs. Multi-Page Ownership**:
>    - **1 file (or shared-only `helpContent.ts`)**: Draft and revise directly in-session with `read_file` / `edit_file` (no `help-topic-worker` subagent).
>    - **2+ disjoint site pages**: Spawn one `help-topic-worker` per page in parallel (`EnableWriteTools: true`, `Workspace: "inherit"`). Each worker may edit **only** its assigned file (`site/src/pages/{Page}.tsx` or `site/src/content/functionReference.ts`). The Coordinator exclusively owns shared files (`site/src/content/helpContent.ts`, `site/src/types/help.ts`, `site/src/components/HelpLayout.tsx`, `site/src/staticSite.tsx`, `frontend/src/HelpPanel.tsx`).
>    - All authoring follows [`references/authoring-rules.md`](references/authoring-rules.md).
> 2. **Deferred Verification Gate**:
>    - Subagents (both topic workers and reviewers) **MUST NOT** run terminal build or test commands.
>    - The Coordinator runs the verification builds/tests **once** at the end after all pages and review passes complete.
> 3. **Human Permission Checkpoint**:
>    - If any change proposes renaming a major section heading (`## ` subsection in `helpContent.ts`, `<h2>` section on a site page, or nav label in `HelpLayout.tsx`) or reorganizing page sections, **pause and ask user permission** before editing (in multi-page mode, the worker pauses and reports to the Coordinator, who asks the user and resumes the worker via `send_message`).

### Routing Tiers (Automatic Classification & Explicit Intent)

Select the execution tier automatically by task scope, while **ALWAYS respecting explicit user intent** (e.g. "quick fix", "rephrase only"):

| Tier | Trigger / User Intent | Single-Target Execution | Multi-Page Parallel Execution (N pages) | Verification Gate |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1: Fast Path** | User requests "quick fix" / "micro fix", OR purely mechanical edit (typo, broken link, media path, `lucide-react` icon swap). | Edit directly via `edit_file` *(0 subagents)*. | Edit directly via `edit_file` in-session *(0 subagents; faster than spawning for mechanical fixes)*. | `cd site && npm run build` (+ `cd frontend && npm run build` if shared content or `HelpPanel.tsx` changed) |
| **Tier 2: Single-Domain** | User requests "rephrase only" / tone polish (Pedagogical), OR pure technical alignment for a known feature/shortcut/function (Technical). | Draft in-session + run matching self-audit checklist *(0 subagents)*. | Spawn `N` parallel `help-topic-worker`s; each drafts + runs matching self-audit checklist *(N subagents)*. | `cd site && npm run build` + `cd frontend && npm run build` (+ `go test -run TestFunctionReference ./...` if `functionReference.ts` changed) |
| **Tier 3: Full Adversarial Review** | Default for new features, release notes (`new`), new sections, structural reorg, or ambiguous code-vs-doc discrepancies. | Draft in-session $\to$ 2 parallel read-only reviewers $\to$ fix in-session *(2 subagents)*. | Spawn `N` parallel `help-topic-worker`s $\to$ per-target parallel read-only reviewers $\to$ route `REVISE` via `send_message` *(N workers + 2N reviewers)*. | `cd site && npm run build` + `cd frontend && npm run build` + `go test -run TestFunctionReference ./...` (+ `cd frontend && npm test` if `HelpPanel.tsx` changed) |

---

## 2. Recommended App Setup & Pre-Flight Confirmation

Because the agent cannot auto-detect whether the Antigravity UI is currently in **Orchestrator** mode or which thinking level is active, **confirm setup before starting any Tier 2–3 run** (skip on Tier 1 quick fixes, or if the user explicitly says "just run" / "no confirm"):

- **Recommended Antigravity Mode & Model Pairing**:
  - **Tier 2–3 / Multi-Page**: **Orchestrator (Gemini 4 Neon Medium + Hydrogen)** — Neon (Medium) plans, coordinates, and checks technical/clarity accuracy; Hydrogen handles fast file reads, surgical diffs, and build/test commands. *(Upgrade to Orchestrator Carbon + Hydrogen only for massive, cross-cutting documentation rewrites.)*
  - **Tier 1 (Quick Fix)**: **Gemini 4 Hydrogen (Low)** or Orchestrator (Neon + Hydrogen).
- **OpenWiki Freshness Check (Automatic before Pre-Flight Confirmation)**:
  1. Read `openwiki/.last-update.json` to inspect `status`, `updatedAt`, and optional `gitHead`.
  2. Determine freshness:
     - If `status` is not `"complete"` (e.g. `"interrupted"`): report `OpenWiki: Incomplete (<status>, <updatedAt>) — live source code will be treated as authoritative`.
     - Else if `gitHead` exists: run `git diff --name-only <gitHead>..HEAD -- frontend/src/ expr_eval.go app.go help_window.go theme.go secure_worksheet_windows.go secure_worksheet_darwin.go secure_worksheet_linux.go tray_windows.go tray_stub.go`.
     - Else if only `updatedAt` exists: check `git log --since="<updatedAt>" --name-only --pretty=format: -- frontend/src/ "*.go"`.
  3. Include the status in the Pre-Flight Confirmation:
     - **0 changed files (and complete)**: `OpenWiki: Up to date (<updatedAt>)`.
     - **1+ changed files (or incomplete)**: `OpenWiki: Stale (<updatedAt>, N app/evaluator files changed since then)` — list the top changed files and warn that agents will treat live source code as authoritative.
- **Pre-Flight Check (`ask_question`)**: Before reading code or spawning subagents on Tier 2–3, call `ask_question` using this **exact dialog template** so the mode/model recommendation and OpenWiki status appear **inside the dialog itself** (not only in prose above it):
  - **`question`**:
    `"Pre-Flight Setup Check — Target(s): {targets} | Mode: {Single-Target or Multi-Page Parallel} | Tier: {Tier 2 or Tier 3} | OpenWiki: {Up to date (<date>) or Stale/Incomplete (<details>)}. Recommended UI setup: Orchestrator (Gemini 4 Neon Medium + Hydrogen). Please confirm your mode/model and how to proceed:"`
  - **`options`**:
    1. `"(Recommended) Mode confirmed (Orchestrator Neon Medium + Hydrogen) — proceed as Tier {2|3}"`
    2. `"Proceed with my current UI mode/model as Tier {2|3}"`
    3. `"Switch to Tier 2 (lighter, skip adversarial subagent reviewers)"` *(or `"Switch to Tier 3 (full parallel adversarial review)"` if classified as Tier 2)*
    4. *(Include ONLY when OpenWiki is stale or incomplete)* `"Pause so I can refresh OpenWiki first"`

---

## 3. Reference Files & Subagent Registry

`openwiki/` is the architecture overview, with `openwiki/index.md` linking to topic pages (`quickstart.md`, `editor-and-evaluation.md`, `expressions-and-operators.md`, `functions-and-constants.md`, `worksheets-and-security.md`, `ai-assistant.md`, `shortcuts-and-menus.md`, `themes-and-appearance.md`). Always treat live source code and tests as authoritative.

| Role / Artifact | Reference File | Execution Mechanism | Subagent `Model` | Responsibility |
| :--- | :--- | :--- | :--- | :--- |
| **Author / Coordinator (Planner + Executor)** | [`references/authoring-rules.md`](references/authoring-rules.md) | Active Orchestrator Mode session | *(User UI: Orchestrator Neon Medium + Hydrogen)* | Single-target: explores & drafts directly. Multi-page: partitions page files, exclusively owns `helpContent.ts` / `HelpLayout.tsx` / `HelpPanel.tsx`, coordinates workers/reviewers, runs final verification gate. |
| **`help-topic-worker`** *(Multi-page Tier 2–3)* | [`references/topic-worker-prompt.md`](references/topic-worker-prompt.md) | `define_subagent` (`EnableWriteTools: true`) $\to$ parallel `invoke_subagent` | `inherit` | Strictly scoped to one assigned file (`site/src/pages/{Page}.tsx` or `site/src/content/functionReference.ts`). Explores `openwiki/` + relevant React/Go code, drafts surgical diff, runs Tier 2 self-audit, handles Tier 3 revisions via `send_message`. |
| **`help-technical-editor`** *(Tier 3)* | [`references/technical-editor-prompt.md`](references/technical-editor-prompt.md) | `define_subagent` (`EnableWriteTools: false`) $\to$ parallel `invoke_subagent` | `inherit` | Fast-bootstraps via `openwiki/`; audits diff via Code-Traced Behavior Protocol against `frontend/src/` and Go backend (`expr_eval.go`, `app.go`, etc.), verifies single-source sync and zero leakage. |
| **`help-pedagogical-editor`** *(Tier 3)* | [`references/pedagogical-editor-prompt.md`](references/pedagogical-editor-prompt.md) | `define_subagent` (`EnableWriteTools: false`) $\to$ parallel `invoke_subagent` | `flash` | Audits diff for plain-language clarity, in-app conciseness vs. site depth, page stability, runnable examples, canonical Run-Calc terminology, and icon/media hygiene. |

Full orchestration runbook: [`references/loop-protocol.md`](references/loop-protocol.md).

---

## 4. Orchestration State Machine

```mermaid
flowchart TD
    UserReq["User Prompt / Intent"] --> Classify{"Classify Intent & Scope"}

    Classify -- "Tier 1: 'quick fix' / mechanical" --> Tier1["Tier 1: Edit Directly via edit_file"]
    Tier1 --> PreFlight

    Classify -- "Tier 2: 'rephrase' / style-only" --> T2Ped["Tier 2: Draft In-Session -> Pedagogical Checklist"]
    T2Ped --> PreFlight

    Classify -- "Tier 2: tech-drift only" --> T2Tech["Tier 2: Draft In-Session -> Technical Checklist"]
    T2Tech --> PreFlight

    Classify -- "Tier 3: feature / complex (Default)" --> Draft["Phase 1: Explore openwiki + Code & Draft Diff In-Session"]

    subgraph Tier3 ["Tier 3: Hybrid Adversarial Review"]
        Draft --> HeadingCheck{"Heading Rename / Reorg?"}
        HeadingCheck -- "Yes" --> AskUser["Pause & Ask User Permission"]
        AskUser --> Draft
        HeadingCheck -- "No" --> ReviewGates

        subgraph ReviewGates ["Parallel Read-Only Quality Gates (Diff-Scoped)"]
            GateA["Invoke 'help-technical-editor' (Behavior & Sync Audit)"]
            GateB["Invoke 'help-pedagogical-editor' (Clarity & Tone Audit)"]
        end

        GateA & GateB --> Consensus{"Both Gates APPROVED?"}
        Consensus -- "No (REVISE)" --> Fix["Apply Targeted Fixes In-Session & send_message to Flagging Reviewer(s)"]
        Fix --> ReviewGates
    end

    Consensus -- "Yes (APPROVED)" --> PreFlight["Final Gate: Verification Builds & Tests"]
    PreFlight --> Scripts["Run site build, frontend build (& go test for Tier 3 / functions)"]
    Scripts --> Delivery["Present Verified Diff & Media Summary to User"]
```

---

## 5. Execution Steps

1. **Classify Scope, Target Count & Intent**:
   - Identify target help file(s): shared content (`site/src/content/helpContent.ts`), function reference (`site/src/content/functionReference.ts`), site pages (`site/src/pages/*.tsx`), or in-app help UI (`frontend/src/HelpPanel.tsx`).
   - Mechanical edit or user says "quick fix" $\to$ **Tier 1** (always in-session, even for multiple files; skip confirmation).
   - Tone/wording only $\to$ **Tier 2 (Pedagogical)**; single known behavior/shortcut/function fix $\to$ **Tier 2 (Technical)**.
   - New features, release notes (`new`), new sections, structural changes, or ambiguous drift $\to$ **Tier 3**.
2. **OpenWiki Freshness & Pre-Flight Setup Confirmation** *(Tier 2–3 only; skip confirmation if user says "just run" / "no confirm", but still note if OpenWiki is stale/incomplete)*:
   - Read `openwiki/.last-update.json` and check freshness as defined in Section 2.
   - Call `ask_question` using the exact Pre-Flight dialog template in Section 2 so the **Orchestrator (Gemini 4 Neon Medium + Hydrogen)** recommendation, **OpenWiki status**, and **mode confirmation options** appear directly inside the dialog.
3. **Author**:
   - **Single Target** *(1 file, or shared `helpContent.ts` + 1 page)*:
     - Read [`references/authoring-rules.md`](references/authoring-rules.md). For Tier 2–3, read relevant `openwiki/*.md` pages first, then inspect target React components/contexts/hooks (`frontend/src/`) and Go backend files (`expr_eval.go`, `app.go`, `help_window.go`, `theme.go`, `secure_worksheet_*.go`, `tray_*.go`).
     - Pause and ask user permission before any major heading rename or section reorg.
     - Apply surgical edits via `edit_file`.
   - **Multi-Page Parallel** *(2+ disjoint site pages, Tier 2–3)*:
     - Register `help-topic-worker` once via `define_subagent` (`EnableWriteTools: true`) using [`references/topic-worker-prompt.md`](references/topic-worker-prompt.md) + [`references/authoring-rules.md`](references/authoring-rules.md).
     - Call `invoke_subagent` **in parallel** (`Model: "inherit"`) — one worker per disjoint page file, each with an explicit Role (e.g. `"Operations Page Author"`, `"Worksheets Page Author"`), its single assigned file path, and the tier.
     - If any worker requests major heading permission, ask the user and resume that worker via `send_message`.
     - Apply any needed shared-file edits (`site/src/content/helpContent.ts`, `site/src/types/help.ts`, `site/src/components/HelpLayout.tsx`, `frontend/src/HelpPanel.tsx`) directly in the Coordinator session.
4. **Review**:
   - **Tier 1**: Skip review.
   - **Tier 2**: Single-target self-audits in-session; multi-page workers self-audit before returning.
   - **Tier 3**:
     1. Register `help-technical-editor` and `help-pedagogical-editor` once via `define_subagent` (`EnableWriteTools: false`).
     2. For each completed target diff, invoke both reviewers **in parallel** via `invoke_subagent` (`Model: "inherit"` for `help-technical-editor`, `Model: "flash"` for `help-pedagogical-editor`), scoped to that diff and touched code.
     3. If either returns `REVISE`, fix in-session (single-target or Coordinator-owned shared files) or send itemized findings to that page's `help-topic-worker` via `send_message` (multi-page), then re-verify with only the flagging reviewer(s) via `send_message` (max 2 review passes per target).
5. **Single Final Verification Gate & Delivery**:
   - After **all** edits and review passes complete, run once:
     - `cd site && npm run build`
     - `cd frontend && npm run build` (whenever `helpContent.ts`, `types/help.ts`, or `frontend/` changed)
     - `go test -run TestFunctionReference ./...` (for Tier 3 or whenever `functionReference.ts` changed)
     - `cd frontend && npm test` (whenever `frontend/src/HelpPanel.tsx` or frontend logic changed)
   - Confirm LF line endings and present a consolidated per-target summary of diffs, reviewer verdicts, and any Developer Media Request cards.
