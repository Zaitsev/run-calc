---
type: "Reference"
title: "Run-Calc Quickstart & Workspace Overview"
openwiki_generated: true
verified:
  - by: openwiki/0.9.0
    at: 2026-12-15T17:21:01.201Z
sources:
  - id: openwiki-source-a018a3f58c4ca2e584ff3b09
    resource: repo://app.go
  - id: openwiki-source-454c9bcdde0b77b35e0fc994
    resource: repo://frontend/src/App.tsx
  - id: openwiki-source-e5442be4a59a411423c163f1
    resource: repo://frontend/src/components/BurgerMenu.tsx
  - id: openwiki-source-2c7c8c4c05491cae822c7c07
    resource: repo://frontend/src/components/StatusBar.tsx
  - id: openwiki-source-4a50c1c84d9f8b38ad4a30b2
    resource: repo://frontend/src/HelpPanel.tsx
  - id: openwiki-source-ff961834d8cfa397b04fcd18
    resource: repo://frontend/src/HelpWindowApp.tsx
  - id: openwiki-source-cce56c01d56177d24da04b51
    resource: repo://help_window.go
  - id: openwiki-source-29b4b6da030f0cb9e2e31279
    resource: repo://main.go
  - id: openwiki-source-f67a038d05990d6c103ae476
    resource: repo://tray_stub.go
  - id: openwiki-source-8628a6d979ea98e4ce1988cd
    resource: repo://tray_windows.go
generated: { by: "antigravity", at: "2026-12-15T17:21:01.201Z" }
---

# Run-Calc Quickstart & Workspace Overview

> **Audience:** Help-page writers (humans and AI agents) grounding user documentation on actual Run-Calc behavior.

Run-Calc is a local-first, notepad-style desktop calculator for Windows, macOS, and Linux. Instead of clicking calculator buttons or filling out form fields, users type natural expressions line by line, press **Enter**, and get inline `expression = result` output with variables, list pipelines, multi-worksheet tabs, optional password locking, custom themes, and optional BYOK AI assistance.

## First-Run & Core Workflow

1. **Type an expression and press Enter:** For example, typing `10 + 5 * 2` and pressing **Enter** turns the line into `10 + 5 * 2 = 20`.
2. **Chain from the previous result:** Starting the next line with `+`, `-`, `*`, or `/` automatically carries over the nearest numeric result above (or its variable name if **Use variables for new lines** is enabled).
3. **Define reusable variables:** Type `tax = 0.21` or `subtotal = 49.99 * 3` and press **Enter** to store worksheet-scoped variables.
4. **Add notes inline:** Start a comment anywhere on a line with a double quote (`"`, e.g. `subtotal * (1 + tax) " final price`).
5. **Ask the AI assistant (optional):** After configuring a BYOK API key in **Settings → AI**, type `? <question>` and press **Enter** to insert verified Run-Calc formulas and results below the prompt.

## Main Workspace Layout

From top to bottom, the main **Run-Calc** window (`1100 × 760` default, `240 × 120` minimum) consists of:

- **Worksheet Tabs:** Switch, create (`+`), rename (double-click), close (`×`), lock, and save/export/load worksheets. Can be positioned at the **Top**, **Bottom**, or **Left** via Settings.
- **Stale Banner (contextual):** Appears above the editor whenever background checks detect out-of-date or unevaluated lines, offering **Re-evaluate All** and an **Auto-eval: on/off** toggle.
- **Left Gutter:** Shows 1-based line numbers, click-to-mark toggles, hover `+` buttons to insert lines above/below, and single highest-priority status icons (`!`, `~0`, `≈`, `↻`, `?`, `@`, `◆`).
- **Notepad Editor:** Plain-text editor with syntax highlighting, autocomplete suggestions, hover **Copy result** (`⧉`) button on numeric results, and an inline numeric clipboard paste pill (`⎘ <number>`).
- **Bottom Status Bar:** Displays status/error messages on the left and quick controls on the right: `clear`, `wrap: on/off`, `copy: raw/expr`, `auto-eval: on/off`, `prec: ...`, Menu (`☰`), Help (`?`), and Settings (`⚙`).
- **Slide-Over Drawers:**
  - **Settings (`⚙`):** Resizable drawer (`360px`–`1520px`, default `420px`) for Editor, Privacy, Calculation, AI, Appearance (including the **Theme Store**), and Window preferences.
  - **AI Debug Log (`☰ → AI Debug Log`):** Session inspector for AI prompts, tool calls, and responses.

## Window, Single-Instance & Platform Behavior

- **Single instance:** Launching Run-Calc while it is already running brings the existing window to the front instead of opening a second instance.
- **Saved window layout:** Window size and position are persisted locally and can be restored to defaults via **Settings → Window → Reset** or **Menu → Reset window layout**.
- **Double-Escape hide:** Pressing **Esc** twice quickly (within 420 ms) hides the main window when no menu or dialog consumes the first press.
- **Platform differences:**
  - **Windows:** Displays a system tray icon (`Run-Calc`). Left-clicking restores the window; right-clicking shows **Show Run-Calc** and **Quit (your work is saved)**. Closing the window hides to tray by default (configurable in **Settings → Window → Close button behavior**) and puts the hidden process into Windows Efficiency Mode to reduce background resource usage.
  - **macOS:** Displays a menu-bar tray icon (`Show Run-Calc`, `Quit (your work is saved)`), supports hiding to tray on close by default, reopens on Dock click, and provides native **File**, **View**, **Help**, **App**, and **Edit** menu-bar menus.
  - **Linux:** Runs without a system tray icon; closing the main window quits Run-Calc directly.

## In-App Help Window & Documentation Site

- Clicking **`?`** in the Status Bar or **Menu → Help** opens a separate **Run-Calc Help** window (`680 × 720` default, `420 × 360` minimum) automatically placed beside the main window (to the right if space permits, otherwise to the left).
- Pressing **Esc** or closing the Help window hides it so it reopens instantly.
- The Help window presents five concise tabs (**Basics**, **Operations**, **Shortcuts**, **New**, **Worksheets**) with independent text zoom (70%–220%) and links to the **Full documentation site** (`https://run-calc.taalgem.nl/`) and **Download app** (`https://github.com/Zaitsev/run-calc/releases`).

## Wiki Map for Help-Page Writers

<!-- openwiki: broken internal link [/openwiki/editor-and-evaluation.md] link "/openwiki/editor-and-evaluation.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Editor, Inline Evaluation & Line Behaviors](/openwiki/editor-and-evaluation.md)
<!-- openwiki: broken internal link [/openwiki/expressions-and-operators.md] link "/openwiki/expressions-and-operators.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Expressions, Operators & Syntax](/openwiki/expressions-and-operators.md)
<!-- openwiki: broken internal link [/openwiki/functions-and-constants.md] link "/openwiki/functions-and-constants.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Built-in Functions & Constants Reference](/openwiki/functions-and-constants.md)
<!-- openwiki: broken internal link [/openwiki/worksheets-and-security.md] link "/openwiki/worksheets-and-security.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Worksheets, Tabs, Persistence & Encrypted Files](/openwiki/worksheets-and-security.md)
<!-- openwiki: broken internal link [/openwiki/ai-assistant.md] link "/openwiki/ai-assistant.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [AI Assistant & BYOK Configuration](/openwiki/ai-assistant.md)
<!-- openwiki: broken internal link [/openwiki/themes-and-appearance.md] link "/openwiki/themes-and-appearance.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Themes, Theme Store & Display Settings](/openwiki/themes-and-appearance.md)
<!-- openwiki: broken internal link [/openwiki/shortcuts-and-menus.md] link "/openwiki/shortcuts-and-menus.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Keyboard Shortcuts, Menus & Help Window](/openwiki/shortcuts-and-menus.md)
