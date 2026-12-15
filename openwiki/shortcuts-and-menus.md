---
type: "Reference"
title: "Keyboard Shortcuts, Menus & Help Window"
openwiki_generated: true
verified:
  - by: openwiki/0.9.0
    at: 2026-12-15T17:21:01.201Z
sources:
  - id: openwiki-source-454c9bcdde0b77b35e0fc994
    resource: repo://frontend/src/App.tsx
  - id: openwiki-source-e5442be4a59a411423c163f1
    resource: repo://frontend/src/components/BurgerMenu.tsx
  - id: openwiki-source-2c7c8c4c05491cae822c7c07
    resource: repo://frontend/src/components/StatusBar.tsx
  - id: openwiki-source-9737456f1103bab2bc476b01
    resource: repo://frontend/src/constants.ts
  - id: openwiki-source-708c4a9300ab3e4ec3fe32c9
    resource: repo://frontend/src/editorShortcuts.ts
  - id: openwiki-source-4a50c1c84d9f8b38ad4a30b2
    resource: repo://frontend/src/HelpPanel.tsx
  - id: openwiki-source-ff961834d8cfa397b04fcd18
    resource: repo://frontend/src/HelpWindowApp.tsx
  - id: openwiki-source-870e66330c29fc0006e12026
    resource: repo://frontend/src/utils/helpZoom.ts
generated: { by: "antigravity", at: "2026-12-15T17:21:01.201Z" }
---

# Keyboard Shortcuts, Menus & Help Window

> **Audience:** Help-page writers (humans and AI agents) grounding user documentation on actual Run-Calc behavior.

Run-Calc accepts either **Ctrl** (Windows/Linux) or **Cmd** (macOS) as the primary modifier for all primary shortcuts.

## Keyboard Shortcuts

### Editor & Evaluation

| Shortcut | Action | Notes |
|---|---|---|
| **Enter** | Evaluate current line | Evaluates math expression or runs `?` AI prompt. Disabled when active worksheet is locked. |
| **Ctrl/Cmd + Enter** | Insert newline without evaluating | Inserts a line break at the cursor. Disabled when locked. |
| **Tab** | Accept autocomplete or paste clipboard number | Accepts the top autocomplete suggestion if suggestions are visible; otherwise inserts the detected numeric clipboard value when clipboard preview is active. |
| **Ctrl/Cmd + M** | Toggle line mark (`◆`) | Highlights or unhighlights the current line's result in the gutter and overlay. |
| **Alt + Z** | Toggle word wrap | Switches editor line wrapping on/off (works even when worksheet is locked). |
| **`(`, `[`, or `{` with text selected** | Wrap selection in matching brackets | Wraps the selected text in `(...)`, `[...]`, or `{...}` and keeps the inner text selected. |

### Worksheets & Window

| Shortcut | Action | Notes |
|---|---|---|
| **Ctrl/Cmd + N** | New worksheet | Creates and switches to a new worksheet tab. |
| **Ctrl/Cmd + L** | Lock active worksheet | Prompts for a lock password (if not yet set) and locks the active worksheet. |
| **Esc** (once) | Close open popover / menu | Closes open Burger Menu, Precision Popover, or Help Window. |
| **Esc, Esc** (double-press within 420 ms) | Hide main window | Hides the Run-Calc window when no menu or modal consumes the first Escape. |

### Zoom / Font Size

| Shortcut | Action | Notes |
|---|---|---|
| **Ctrl/Cmd + `+`** (or `=` / Numpad `+`) | Increase font size | Steps by +10% up to 220% (`FONT_SCALE_MAX = 2.2`). |
| **Ctrl/Cmd + `-`** (or `_` / Numpad `-`) | Decrease font size | Steps by -10% down to 70% (`FONT_SCALE_MIN = 0.7`). |
| **Ctrl/Cmd + `0`** (or Numpad `0`) | Reset font size | Resets scale to 100% (`1.0`). |
| **Ctrl/Cmd + Mouse Wheel** | Zoom in/out | Wheel up increases, wheel down decreases. |
| **Trackpad / Touch Pinch** (Help Window) | Smooth zoom | Smoothly adjusts Help Window text size between 70% and 220%. |

## Status Bar Controls

The bottom Status Bar shows the latest status message (or error message) on the left and quick-action chips and buttons on the right:

- **Status text:** Displays `Ready`, `Calculated`, `Result copied to clipboard`, AI progress, or friendly evaluation errors.
- **`AI waiting...` chip:** Appears with a spinner while an AI request is in progress.
- **`clear`:** Opens the **Clear worksheet** confirmation modal to clear all expressions in the active worksheet.
- **`wrap: on / off`:** Toggles editor word wrap.
- **`copy: raw / expr`:** Toggles copy mode between **as-is (`raw`)** and **expressions only (`expr`)**, which strips computed `= result` suffixes when copying from the editor.
- **`auto-eval: on / off`:** Toggles automatic full-worksheet re-evaluation after pressing **Enter**.
- **`prec: auto / full / <N>`:** Opens the **Display precision** popover (stepper `Full` / `Auto` / `0`–`15`, presets **Full**, **Financial (2)**, **Intermediate (4)**, **Auto (10)**, and **Scientific mode** toggle).
- **`☰` (Menu):** Opens the Burger Menu popover.
- **`?` (Help):** Opens the detached Help Window.
- **`⚙` (Settings):** Toggles the slide-over Settings Panel.

## Burger Menu (`☰`)

The Burger Menu lists the following actions from top to bottom:

1. **New worksheet** — Opens the clear-worksheet confirmation dialog for the current worksheet (note: `Ctrl/Cmd + N` creates a new tab).
2. **Reload app** — Reloads the application window.
3. **Increase font size** — Increases editor font scale by 10%.
4. **Decrease font size** — Decreases editor font scale by 10%.
5. **Reset font size** — Resets editor font scale to 100%.
6. **Reset window layout** — Resets saved window position/size to defaults.
7. **Open Theme Store** — Opens the Settings sidebar directly to the OpenVSX Theme Store.
8. **Help** — Opens the detached Help Window.
9. **Open Full Help Site** — Opens the full web documentation site in the system browser (`https://run-calc.taalgem.nl/` in production).
10. **AI Debug Log** (shows `(N)` count when entries exist) — Opens the AI Debug Log drawer.
11. **GitHub** — Opens `https://github.com/Zaitsev/run-calc` in the system browser.
12. **About** — Displays the app summary and current version number.
13. **Quit (your work is saved)** — Exits Run-Calc completely (distinct from minimizing to tray on Windows).

## In-App Help Window

Clicking **`?`** or **Menu → Help** opens a separate **Help** window so users can read documentation side-by-side with the calculator:

- **Tabs:** **Basics**, **Operations**, **Shortcuts**, **New**, and **Worksheets** (rendered from the shared help content source).
- **External links in header:** **Full documentation site** (`https://run-calc.taalgem.nl/`) and **Download app** (`https://github.com/Zaitsev/run-calc/releases`).
- **Independent text zoom:** Toolbar shows a `−` / `<percent>%` / `+` stepper (70%–220%) and a **Reset** button when not at 100%. Also supports `Ctrl/Cmd + +/-/0`, `Ctrl/Cmd + Wheel`, and pinch zoom. Help text scale is saved separately from the main editor font scale.
- **Closing:** Pressing **Esc** closes the Help Window.

## Related Topics

<!-- openwiki: broken internal link [/openwiki/quickstart.md] link "/openwiki/quickstart.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Run-Calc Quickstart & Workspace Overview](/openwiki/quickstart.md)
<!-- openwiki: broken internal link [/openwiki/editor-and-evaluation.md] link "/openwiki/editor-and-evaluation.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Editor, Inline Evaluation & Line Behaviors](/openwiki/editor-and-evaluation.md)
<!-- openwiki: broken internal link [/openwiki/worksheets-and-security.md] link "/openwiki/worksheets-and-security.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Worksheets, Tabs, Persistence & Encrypted Files](/openwiki/worksheets-and-security.md)
