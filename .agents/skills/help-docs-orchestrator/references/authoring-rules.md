# Authoring Rules & Invariants (In-Session Planner + Executor)

Applies whenever authoring or editing Run-Calc user-facing Help documentation:
- Shared in-app & site content: `site/src/content/helpContent.ts` (and `site/src/types/help.ts`)
- Function reference: `site/src/content/functionReference.ts`
- Site help pages: `site/src/pages/*.tsx` (`OverviewPage.tsx`, `GettingStartedPage.tsx`, `OperationsPage.tsx`, `ShortcutsPage.tsx`, `WorksheetsPage.tsx`, `FunctionsPage.tsx`, `BYOKPage.tsx`, `ThemesPage.tsx`, `WhatsNewPage.tsx`, `PrivacyPage.tsx`)
- Site navigation / layout: `site/src/components/HelpLayout.tsx`, `site/src/components/HelpList.tsx`, `site/src/staticSite.tsx`
- In-app Help panel: `frontend/src/HelpPanel.tsx`

---

## 1. Pre-Authoring Investigation (Mandatory for Tier 2 & Tier 3)

Before writing or modifying text, establish ground truth in this sequence:
1. **Primary Entrypoint (`openwiki/`)**: Check `openwiki/index.md` and read the relevant topic page(s) (`quickstart.md`, `editor-and-evaluation.md`, `expressions-and-operators.md`, `functions-and-constants.md`, `worksheets-and-security.md`, `ai-assistant.md`, `shortcuts-and-menus.md`, `themes-and-appearance.md`). Always treat live source code and tests as authoritative, especially if `openwiki/.last-update.json` is stale or interrupted.
2. **Frontend UI Components**: Inspect `frontend/src/App.tsx`, `frontend/src/components/` (`SettingsPanel.tsx`, `StatusBar.tsx`, `WorksheetTabs.tsx`, `BurgerMenu.tsx`, `PasswordDialog.tsx`, `PrecisionPopover.tsx`, `StaleBanner.tsx`, `ClearWorksheetModal.tsx`), `frontend/src/AISettings.tsx`, `frontend/src/ThemeStore.tsx`, `frontend/src/HelpPanel.tsx`, and `frontend/src/HelpWindowApp.tsx` for exact labels, menu paths, buttons, and tooltips.
3. **Frontend State, Shortcuts & Editor Logic**: Inspect `frontend/src/contexts/`, `frontend/src/hooks/`, `frontend/src/editorShortcuts.ts`, `frontend/src/lineExpression.ts`, `frontend/src/appInteractionLogic.ts`, and `frontend/src/utils/` for real shortcuts and state transitions.
4. **Go Backend & Evaluator Truth**: Inspect `expr_eval.go` (built-in functions, constants, operators, `@list` pipelines), `app.go` (Wails methods, AI, settings, file operations), `help_window.go`, `theme.go`, `secure_worksheet_*.go`, and `tray_*.go`.
- **Prohibited**: Never extrapolate or assume features, shortcuts, settings, or function signatures without ground-truth backing.

---

## 2. Single Source of Truth & Sync Policy
- Update shared `basics`, `operations`, `shortcuts`, `worksheets`, and `new` items **only** in `site/src/content/helpContent.ts`.
- Never duplicate shared lists in `frontend/src/HelpPanel.tsx` or `site/src/pages/*.tsx`.
- Keep in-app help (`helpContent.ts`) concise and beginner-friendly; place deep-dive explanations and advanced workflows on `site/src/pages/*.tsx`.
- Every function listed in `site/src/content/functionReference.ts` must be evaluator-backed in `expr_eval.go` (validated by `function_reference_sync_test.go`).

---

## 3. Minimal-Change Baseline (Stability) & Formatting
- Preserve existing headings (`## ` entries in `helpContent.ts`, `<h2>` sections on `site/src/pages/*.tsx`), card layouts, and introductory paragraphs.
- Make targeted, localized diffs via `edit_file`. Prohibited from paraphrasing accurate existing sentences.
- Enforce **LF line endings** and 2-space indentation in all `.ts`/`.tsx` files (per `.gitattributes` and `docs/constraints.md`).

---

## 4. Human Permission Gating
- Prohibited from unilaterally renaming major section headings (`## ` subsection in `helpContent.ts`, `<h2>` on a site page, or nav label in `HelpLayout.tsx`) or reorganizing page sections.
- If a structural change improves clarity, pause and prompt the user with:
  1. Current heading vs. Proposed heading.
  2. Clarity rationale.
  3. Wait for approval before drafting.

---

## 5. User Tone & Canonical Terminology
- **Tone**: Clear, direct, plain language suitable for everyday desktop users. Use short sentences and simple action verbs: *type*, *press*, *click*, *hover*, *save*, *lock*, *copy*, *toggle*.
- **Shortcuts**: Format cross-platform shortcuts as `Ctrl/Cmd + <Key>` (e.g. `Ctrl/Cmd + Enter`, `Ctrl/Cmd + L`, `Alt + Z`).
- **Prohibited Implementation Leakage**: Never mention internal stack or architecture terms in user-facing copy (`Wails`, `Go`, `React`, `Context`, `localStorage`, `DOM`, `AST`, `expr-lang`, `IPC`, `bindings`, CSS units like `px`/`rem`/`vh`).
- **Canonical Terminology**: **Run-Calc**, **worksheet** / **worksheet tab** (not "document", "sheet", or "notebook"), **variable**, **list** / **pipeline** (`|`), **result**, **comment** / **note** (`"`), **gutter**, **status bar**, **Settings**, **Auto-calculate**, **BYOK** / **AI assistant** (`?` / `??`), **In-app help**, **Help window**.

---

## 6. Developer Media Requests (No Automated Capture)
- Automated browser/desktop capture is disabled. For new or updated UI screenshots or walkthrough videos (e.g. `operationsVisualGuide`), emit this card in the final delivery:
```markdown
### 📸 Developer Media Request
- **Page / Target**: `site/src/pages/{Page}.tsx` (or `site/src/content/helpContent.ts`)
- **Target File**: `site/public/images/{area}/{name}.{png|mp4}`
- **Target Viewport**: Desktop (`1280x800` or compact desktop window)
- **App State & Theme**: Exact view, settings, worksheet content, and theme (Light/Dark)
- **Key Elements to Show**: Specific gutter icons, popovers, tabs, or controls in focus
- **Alt Text / Caption**: Descriptive, user-friendly alt text
```

---

## 7. Rendering & Runnable Example Standards
- **Subsection headers in `helpContent.ts`**: Use the `'## Heading'` prefix convention parsed by `toHelpSegments` (`frontend/src/HelpPanel.tsx`) and `HelpList` (`site/src/components/HelpList.tsx`).
- **Site icons**: Use `lucide-react` icon components on `site/src/pages/*.tsx`.
- **Runnable Examples**: Every formula, variable, `@list` pipeline, function call, or `?` / `??` AI example must be valid Run-Calc syntax backed by `expr_eval.go` / `lineExpression.ts` and show the exact calculated result (e.g. `2 + 2 * 4 = 10`, `tax = 0.21`, `@prices | filter(# > 20) | sum`).

---

## 8. Deferred Verification Gate
- Run verification commands once at the end of the workflow, after all edits and review passes finish:
  - `cd site && npm run build`
  - `cd frontend && npm run build` (when shared content or `frontend/` changed)
  - `go test -run TestFunctionReference ./...` (for Tier 3 or `functionReference.ts` changes)
  - `cd frontend && npm test` (when `HelpPanel.tsx` or frontend logic changed)
