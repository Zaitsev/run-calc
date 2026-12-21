# Run-Calc

[![Security Checks](https://github.com/Zaitsev/run-calc/actions/workflows/security-checks.yml/badge.svg)](https://github.com/Zaitsev/run-calc/actions/workflows/security-checks.yml)

A minimal, notepad-style desktop calculator designed for speed, persistence, and inline AI assistance. 

**Performance Stats:**
- **App size:** ~16MB (includes Go runtime, no installer required)
- **Memory consumption:** ~140MB

---

## 📖 User Guide
 
Full usage documentation is available at [run-calc.taalgem.nl](https://run-calc.taalgem.nl), including detailed explanations of operations, shortcuts, and new features. Below is a quick reference for basic usage.

### Basic Operations
Run-Calc works like a smart text editor. Type your math, and it solves it inline.

**Syntax & Calculations**
- Type an expression directly in the editor (e.g., `2+3*4`) and press `Enter` to evaluate. Results appear inline as `expression = result`.
- Start a new line with `+`, `-`, `*`, or `/` to chain operations from the previous result.
- Use single quotes (`'text'`) or backticks (`` `text` ``) for text values.
- **Scientific notation** is fully supported (e.g., `1e6 / 1e4 = 100` or `2.5E-3`).
- **Validation:** Non-empty lines are validated as you type. Invalid lines turn red and display a `!` icon in the gutter.
- **Generators:** Use `uniform()` for values in `[0,1)` and `normal()` for standard normal values (mean `0`, stddev `1`). *Note: Do not pass parameters to these.*

**Variables & Comments**
- **Variables:** Save values with plain names so you can reuse them later (e.g., `total = 120` or `@prices = [19, 35, 42]`).
- **Comments:** Use `"` to add a note at the end of a line (e.g., `total = price * qty " monthly subtotal`).
- Comment-only lines (e.g., `"todo`) are treated as notes, feature theme-aware styling, and will not throw errors when pressing `Enter`. *(Note: Double quotes are reserved strictly for comments).*

**Worksheets & Window Behavior**
- **Worksheets:** Organize separate calculations and variable scopes in independent tabs. Lock sensitive worksheets with a password, or save and load encrypted worksheet files.
- **Persistence:** Your worksheets, variables, and settings are automatically saved and restored when you restart the app.
- **Settings (⚙):**
  - **Calculation:** Choose your preferred decimal delimiter — dot (`1.23`), comma (`1,23`), or system default — decimal places, scientific notation, and optional auto-calculation.
  - **Window:** Configure close behavior (hide to system tray / menu bar on Windows and macOS vs. normal close).

---

### 🤖 AI Assistant

Run-Calc includes an optional AI assistant to answer questions, generate expressions, and perform look-ups directly in your worksheet. 

> **⚠️ Important: Bring Your Own Key (BYOK)**
> The AI assistant operates strictly on a BYOK basis. Run-Calc does not include built-in API keys or AI subscriptions. To use this feature, you must provide your own API key from a supported provider or connect to a local/self-hosted model (like Ollama).


#### Usage
| Command | Action | Example |
| :--- | :--- | :--- |
| `?` | **Ask a Question:** Sends the prompt to the AI. The response (numeric, code, or comment) is inserted below the line. | `? compound interest formula for 5000 at 3% over 10 years` |
| `??` | **Explain Mode:** Requests a step-by-step calculation. The AI adds plain-English comments before every generated line of code. | `?? how does compound interest work on 5000 at 3% over 10 years` |

#### Context Modes
Control how much of your worksheet the AI can "see" (configurable in Settings or per-query):
- **Above** (Default): Sends only the lines above the current line.
- **Full**: Sends the entire worksheet content.

#### Supported Providers
| Preset | Default model |
|---|---|
| **OpenAI** | `gpt-4o-mini` |
| **Gemini** | `gemini-3.1-flash-lite-preview` |
| **OpenRouter** | `openai/gpt-4o-mini` |
| **Anthropic** (via OpenRouter) | `anthropic/claude-3.5-sonnet` |
| **Custom** | *Configurable* (Accepts any OpenAI-compatible endpoint, e.g., `http://localhost:11434/v1/chat/completions` for Ollama) |
---

### ⌨️ Keyboard Shortcuts

**Evaluation & Navigation**
- `Enter`: Calculate the current line (or move to the next line on empty/note lines)
- `Ctrl/Cmd + Enter`: Insert a new blank line without calculating (above when cursor is at the start of a line; below otherwise)
- `Ctrl/Cmd + N`: Open a new worksheet tab
- `Ctrl/Cmd + L`: Lock the current worksheet
- `Ctrl/Cmd + M`: Mark or unmark the current line
- `Alt + Z`: Toggle word wrap

**Window Management**
- `Ctrl/Cmd + R`: Reload app window
- `Ctrl/Cmd + Q`: Quit app (your work is saved automatically)
- `Esc`, then `Esc` quickly: Hide app window

**Formatting**
- `Ctrl/Cmd + +` (or `=` / `Ctrl/Cmd + Scroll up`): Increase editor text size
- `Ctrl/Cmd + -` (or `Ctrl/Cmd + Scroll down`): Decrease editor text size
- `Ctrl/Cmd + 0`: Reset editor text size

---

## ⚙️ Installation & Downloads

Check the [GitHub Releases](https://github.com/Zaitsev/run-calc/releases) page for the latest binaries.

**Linux Users (Currently Untested):**
Releases include two Linux artifacts:
- `*.AppImage`: A portable, self-contained package for most distributions (Recommended).
- `*.tar.gz`: A raw binary package (may require manual installation of system runtime libraries).

---

## 🛠 For Developers

Run-Calc is built using [Wails](https://wails.io/).

### Development Environment

Run live development mode:
```bash
wails3 dev
```

**Windows Developers:**
For multiple concurrent dev sessions, use the dynamic-port launcher to prevent port collisions:
```powershell
.\scripts\dev-wails.ps1
```

### Build Instructions

Build a redistributable package:
```bash
wails3 task build
```

**Windows Microsoft Store (MSIX bundle for x64 + Arm64):**
```powershell
# Build unsigned x64 + arm64 .msix and combined .msixbundle into bin\store\ for Partner Center upload
.\scripts\Build-MsixPackages.ps1

# Sign locally for sideloading / WACK testing (prompts securely if the dev PFX has a password)
.\scripts\Build-MsixPackages.ps1 -Sign
```
Upload the generated `bin\store\Run-Calc-<version>.msixbundle` to Microsoft Partner Center → Packages. See [`scripts/README.md`](scripts/README.md) for all script options (`-SkipBuild`, `-Version`, `-Target`, `-CertPassword`, `-OpenFolder`, and execution policy usage).

### Contribution Guidelines: Expr Function Coercion Policy

When adding or exposing expression functions in the evaluator backend, please adhere to the following rules:

1. **Assume Floats:** Numeric intermediate values can arrive as `float64` from expr-lang.
2. **Explicit Coercion:** If a function semantically expects an integer argument (e.g., count, index, limit), add explicit coercion that:
   - Accepts integral float values (e.g., `2.0`).
   - Rejects non-integral floats (e.g., `1.5`).
   - Returns a clear, user-facing error.
3. **Keep it Local:** Keep coercion local to the function wrapper (or a shared helper) so behavior is explicit and testable.
4. **Required Tests for New Functions:**
   - Happy path with literal arguments.
   - Happy path with arguments produced by prior expressions (especially float outputs like `floor(...)` or arithmetic chains).
   - Boundary behavior (zero, negatives, oversized counts where applicable).
   - Rejection cases for wrong types and non-integral numeric values when integer semantics are required.
   - Pipeline form and direct-call form (when both are supported).

---

## 📅 What's New (Version 7.0.0)

*Full release history is available in the in-app **Help → New** tab and on the [What's New](https://run-calc.taalgem.nl/whats-new) page.*

- **macOS menu bar tray support:** Closing the window can now hide Run-Calc to the menu bar on macOS just like the system tray on Windows, with quick Show and Quit actions.
- **Faster line insertion:** Press `Ctrl/Cmd + Enter` at the start of a line to insert a blank line above (or anywhere else to insert below), or use the hover `+` buttons in the gutter.
- **Smarter continuation lines:** Starting a new line with `+`, `-`, `*`, or `/` picks up your latest calculated result or variable more reliably.
- **Multi-worksheet tabs & locking:** Organize calculations in independent tabs, lock worksheets with a password and auto-lock rules, and save/load encrypted worksheet files.
- **Modern copy-paste:** Hover any result to copy it in one click, or toggle "Copy expressions only" and "Auto-calculate" in Settings or the Status Bar.

---

## ⚖️ Legal

- **Privacy Policy:** See `PRIVACY_POLICY.md`
- **License:** See `LICENSE` 

> **⚠️ License Note:** Run-Calc is **source-available, not open-source**. You are highly encouraged to read the code, compile it locally, and submit Pull Requests to fix bugs or add features! However, you are not permitted to clone, redistribute, or monetize the app. See the `LICENSE` file for full details.