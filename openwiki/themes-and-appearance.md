---
type: "Reference"
title: "Themes, Theme Store & Display Settings"
openwiki_generated: true
verified:
  - by: openwiki/0.9.0
    at: 2026-12-15T17:21:01.201Z
sources:
  - id: openwiki-source-f87c622e328dab3bb109cd48
    resource: repo://frontend/src/components/SettingsPanel.tsx
  - id: openwiki-source-9737456f1103bab2bc476b01
    resource: repo://frontend/src/constants.ts
  - id: openwiki-source-463fa9494372669c0980977a
    resource: repo://frontend/src/ThemeStore.tsx
  - id: openwiki-source-88f8a00ee39dceb6bdca70c3
    resource: repo://frontend/src/useTheme.ts
  - id: openwiki-source-06cccb5decc20615c61cb4c0
    resource: repo://theme.go
generated: { by: "antigravity", at: "2026-12-15T17:21:01.201Z" }
---

# Themes, Theme Store & Display Settings

> **Audience:** Help-page writers (humans and AI agents) grounding user documentation on actual Run-Calc behavior.

Run-Calc supports built-in light, dark, high-contrast, and system themes, plus custom color themes imported directly from the **Open VSX Registry** with live preview.

## Built-in Themes

Under **Settings → Appearance → App theme**, five built-in themes are always available:

| Theme | Description |
|---|---|
| **Light** | Default light theme |
| **Dark** | Default dark theme |
| **Light (High Contrast)** | High-visibility light palette |
| **Dark (High Contrast)** | High-visibility dark palette |
| **System** *(default)* | Automatically follows the operating system's light/dark preference |

## OpenVSX Theme Store (Custom Themes)

Users can open the **Theme Store** via **Settings → Appearance → Browse themes** or **Menu (`☰`) → Open Theme Store**:

- **Search & browse:** Opening the Theme Store loads popular themes from `https://open-vsx.org`. Typing in the search box (`Search themes (e.g., dracula, one dark, github)`) queries Open VSX after a 1-second debounce.
- **Live Preview before saving:**
  1. Click **Preview** on a theme card to download and apply its colors immediately.
  2. While previewing, the card shows **Accept** and **Cancel** buttons.
  3. Click **Accept** to keep the theme and add it to **Downloaded themes** in Settings.
  4. Click **Cancel** (or close the Theme Store without accepting) to restore the previous theme.
- **Managing downloaded themes:** Accepted themes appear under **Appearance → App theme** with a checkmark when active and an **`×`** button to delete them.
- **Compatibility & safety limits:**
  - Downloads are restricted to HTTPS on `open-vsx.org` with a maximum package size of **25 MB**.
  - Only **JSON / JSONC** VS Code color themes with compatible editor/token color keys are supported. Legacy `.tmTheme` / plist / XML themes or themes without compatible color keys show a friendly incompatibility error instead of applying.
  - Imported themes map both workbench colors (editor background, gutter, sidebar, status bar, scrollbars) and TextMate syntax token colors (functions, variables, numbers, operators, constants, punctuation, comments, strings, keywords), falling back to the theme's dark or light base when individual keys are omitted.

## Settings Panel Reference

The **Settings** slide-over drawer opens from the **`⚙`** button in the Status Bar. Its left edge can be dragged to resize (`360px` to `1520px`, default `420px`) or double-clicked to reset to default width.

### Top Control
- **Menus & Help panel text size:** Stepper from **70%** to **220%** in 10% increments, with **Reset to default** (100%).

### Editor
- **Worksheet text size:** Stepper from **70%** to **220%** in 10% increments, with **Reset to default** (100%).
- **Word wrap:** Wraps long lines inside the editor.
- **Copy expressions only:** Strips computed `= result` suffixes when copying text from the editor.
- **Clipboard preview:** Shows an inline paste button with numeric clipboard content on empty lines.
- **Use variables for new lines:** When starting a new line with `+`, `-`, `*`, or `/`, inserts the previous variable name instead of its numeric value (when the previous evaluated line was a variable declaration).
- **Worksheet tabs position:** Places the worksheet tab bar at the **Top**, **Bottom**, or **Left** of the editor.

### Privacy (Protected Worksheet Auto-Lock)
- **Inactivity auto-lock:** Slider from **Off** (`0`) to **30 minutes** (default: **5 minutes**). Automatically locks password-protected worksheets after inactivity.
- **Lock on minimize or hide:** Automatically locks protected worksheets when the window is minimized or hidden (default: **on**).
- **Lock on system sleep/resume:** Automatically locks protected worksheets after the computer wakes from sleep (default: **on**).

### Calculation
- **Auto-calculate:** Automatically recalculates the worksheet when an expression changes (default: **off**).
- **Decimal delimiter:** **Dot (`1.23`)**, **Comma (`1,23`)**, or **Use system setting**.
- **Decimal places:** Stepper across **Full** (no rounding), **Auto** (10 decimal places, default), and fixed **0–15** decimal places, plus **Financial (2)**, **Intermediate (4)**, and **Reset to default** shortcuts.
- **Scientific notation:** Displays values with `|value| >= 1e7` or `|value| < 1e-7` in scientific notation (`1e+7` / `1e-7`).

### AI
<!-- openwiki: broken internal link [/openwiki/ai-assistant.md] link "/openwiki/ai-assistant.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- Provider preset, API URL, Model, **Test and Save** / **Revert changes**, Personal API key, Max wait time, and Linux fallback storage. Shows an **`Unsaved`** badge on the section header when edits have not yet been tested and saved (see [AI Assistant & BYOK Configuration](/openwiki/ai-assistant.md)).

### Appearance
- **Browse themes** button, built-in themes list, and downloaded themes list with delete buttons.

### Window
- **Window layout → Reset:** Restores the default window size (`1100 × 760`) and position.
- **Close button behavior** *(Windows and macOS only)*: Toggle to **Hide to tray on close (default) instead of quitting. Restore from the tray icon menu.**

## Related Topics

<!-- openwiki: broken internal link [/openwiki/quickstart.md] link "/openwiki/quickstart.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Run-Calc Quickstart & Workspace Overview](/openwiki/quickstart.md)
<!-- openwiki: broken internal link [/openwiki/editor-and-evaluation.md] link "/openwiki/editor-and-evaluation.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Editor, Inline Evaluation & Line Behaviors](/openwiki/editor-and-evaluation.md)
<!-- openwiki: broken internal link [/openwiki/ai-assistant.md] link "/openwiki/ai-assistant.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [AI Assistant & BYOK Configuration](/openwiki/ai-assistant.md)
