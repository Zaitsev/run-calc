---
type: "Reference"
title: "AI Assistant & BYOK Configuration"
openwiki_generated: true
verified:
  - by: openwiki/0.9.0
    at: 2026-12-15T17:21:01.201Z
sources:
  - id: openwiki-source-81269f35a2f12bcd9d9e44af
    resource: repo://ai_stub.go
  - id: openwiki-source-1224031d36354db3e8dc1557
    resource: repo://frontend/src/AIDebugDrawer.tsx
  - id: openwiki-source-58d877648b62f75f82685b8e
    resource: repo://frontend/src/AISettings.tsx
  - id: openwiki-source-6c331dc18f72f25b3c6a010a
    resource: repo://frontend/src/contexts/AIContext.tsx
  - id: openwiki-source-c4b4563024c2aac0946404f0
    resource: repo://frontend/src/hooks/useEvaluation.ts
  - id: openwiki-source-00acd83dcfb947db4297fe33
    resource: repo://frontend/src/lineExpression.ts
  - id: openwiki-source-5ed71c8678f525551735f0ed
    resource: repo://PRIVACY_POLICY.md
generated: { by: "antigravity", at: "2026-12-15T17:21:01.201Z" }
---

# AI Assistant & BYOK Configuration

> **Audience:** Help-page writers (humans and AI agents) grounding user documentation on actual Run-Calc behavior.

Run-Calc includes an optional **Bring Your Own Key (BYOK)** AI assistant that runs directly from the worksheet editor. No account is required, and Run-Calc does not operate a relay server—requests are sent directly from the user's device to the configured AI provider.

## Triggering AI Queries in the Editor

- **Standard query:** Start a line with `?` (leading whitespace is allowed), write a prompt, and press **Enter** (for example: `? compute standard deviation of a`).
- **Empty prompt behavior:** Pressing **Enter** on a bare `?` line inserts a newline and shows the error status: `AI prompt is empty. Add text after ? and press Enter.`
- **One active request at a time:** If another AI request is already running, pressing **Enter** on a `?` line does not start a second request and shows `AI request already in progress...`.
- **Explanation Mode (`??`):** The backend supports an Explanation Mode that instructs the model to break calculations into extra intermediate variables and precede every code line with a Run-Calc comment (`"`). Because the editor strips one leading `?` before sending the prompt and the backend checks whether the remaining prompt starts with `??`, typing `??? <prompt>` in the editor activates Explanation Mode.
- **Visual feedback while waiting:** The active `?` line receives a waiting highlight (`line-ai-waiting`), and live progress updates appear as the backend moves through stages (`preparing request`, `thinking`, `running tool evaluate_expression`, `continuing after tool step X/5`, `repairing invalid JSON X/3`, `finalizing response`).

## How AI Responses Are Inserted

When a query succeeds, Run-Calc inserts the response **directly below the `?` line**:

1. **Numeric answer (`answerNumber`):** Inserted as `ai0 = <formatted number>` using the user's active number formatting settings (decimal delimiter, precision, scientific notation). If the model also returned a short `comment`, it is appended on the same line as `" <comment>`.
2. **Text answer / comment (when no numeric answer is returned):** Inserted as Run-Calc comment lines starting with `" `.
3. **Generated worksheet code (`code`):** Any Markdown code fences are stripped, and each non-empty line is inserted below the answer/comment lines.
4. **Automatic recalculation:** Immediately after inserting the response, Run-Calc re-evaluates all expressions in the worksheet so generated formulas display their computed results automatically.

During generation, the AI model can call an internal `evaluate_expression` tool up to **5 rounds** to verify Run-Calc syntax and results before returning its final response. If the model returns malformed JSON, Run-Calc automatically attempts up to **3 repair retries**.

## Context Modes

Users can control how much of the active worksheet is sent alongside their prompt:

| Mode | Behavior |
|---|---|
| **Above** (default) | Sends only the lines above the `?` line, with computed `= result` suffixes stripped from each line. |
| **Full** | Sends the entire raw content of the active worksheet. |

- If the selected context is blank, Run-Calc sends `(empty worksheet context)`.
- The default context mode is configured in AI settings and applied on startup and after saving settings.

## BYOK Provider Presets & Connection Settings

AI configuration is managed in the **Settings** panel under the AI section.

### Provider Presets

Selecting a preset auto-fills the **API URL** and **Model** fields (both remain editable):

| Preset | UI Meta | Default API URL (UI / Backend) | Default Model |
|---|---|---|---|
| **OpenAI** | `api.openai.com` | `https://api.openai.com/v1/chat/completions` | `gpt-4o-mini` |
| **Gemini** | `generativelanguage.googleapis.com` | `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions` | `gemini-3.1-flash-lite-preview` |
| **OpenRouter** | `openrouter.ai` | `https://openrouter.ai/api/v1/chat/completions` | `openai/gpt-4o-mini` |
| **Anthropic** | `via openrouter.ai` | `https://openrouter.ai/api/v1/chat/completions` | `anthropic/claude-3.5-sonnet` |
| **Custom** | `manual endpoint and model` | User-specified | User-specified |

### URL & Protocol Rules

- All non-local endpoints **must use HTTPS** and be absolute URLs.
- **Local HTTP endpoints** (such as `http://localhost` or loopback IPs for local servers like Ollama) are **only allowed when the `Custom` provider preset is selected**.
- If `/chat/completions` is omitted from the API URL, Run-Calc appends it automatically.

### Custom Endpoint Key Reuse Protection

- When using the **Custom** preset with an already-saved custom API key, changing the API URL to a different endpoint triggers a warning and blocks testing/saving by default so the existing key is not accidentally sent to a different host.
- Users must either enable **"Allow key reuse across custom URLs"**, clear the existing key, or save a new key for the new URL.

### Timeout

- **Max wait time (seconds):** Configurable between **5** and **180** seconds (default: **45** seconds). Values outside this range reset to `45`.

### Test and Save Workflow

- Changes to AI settings are held in a draft until the user clicks **Test and Save**.
- Clicking **Test and Save** first runs a live health check against the draft provider/URL/model. If the test fails, **changes are not saved**, the draft is preserved, and the user can fix the configuration or click **Revert changes** to restore the last saved settings.
- Settings are stored locally in the user's OS config directory under `Run-Calc/ai_settings.json`.

## API Key Storage & Privacy

- **Per-provider keys:** API keys are stored separately per provider preset in the OS native credential store (Windows Credential Manager, macOS Keychain, or Linux Secret Service) under the service name `run-calc`.
- **Key management controls:** In **Personal API key**, users see the current status (`Available via secure storage`, `Available via insecure-file storage`, or `Not configured for selected provider. Save an API key before Test and Save.`), paste a key into a masked password input, and use **Save key** or **Clear key**.
- **Linux fallback option:** On Linux only, users can enable **Alternative key storage (Linux)** to save the API key in a local file (`ai_api_key_<preset>.txt` with `0600` permissions) if the OS secret service is unavailable.
- **Privacy:** Run-Calc sends worksheet context and prompts **only** when the user explicitly runs a `?` query (or clicks **Test and Save**). Data goes directly to the chosen provider and is governed by that provider's privacy policy.

## AI Debug Log Drawer

Run-Calc provides an **AI Debug Log** slide-over drawer for inspecting AI requests made during the current session:

- Displays requests in reverse chronological order with an `ok` or `err` badge, truncated prompt, model name, timestamp, and duration in milliseconds.
- Expanding an entry shows:
  - **Model / Endpoint**
  - **Context** (mode and line count)
  - **System prompt**
  - **User prompt sent**
  - **Model output (parsed JSON)** (on success) or **Error** (on failure)
  - **Raw debug data** (including full multi-round tool calls and repair attempts)
- Includes a **Clear** button to wipe the session log. When empty, it prompts: `No AI requests yet. Type a line starting with ? and press Enter.`

## Related Topics

<!-- openwiki: broken internal link [/openwiki/editor-and-evaluation.md] link "/openwiki/editor-and-evaluation.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Editor, Inline Evaluation & Line Behaviors](/openwiki/editor-and-evaluation.md)
<!-- openwiki: broken internal link [/openwiki/shortcuts-and-menus.md] link "/openwiki/shortcuts-and-menus.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Keyboard Shortcuts, Menus & Help Window](/openwiki/shortcuts-and-menus.md)
<!-- openwiki: broken internal link [/openwiki/themes-and-appearance.md] link "/openwiki/themes-and-appearance.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Themes, Theme Store & Display Settings](/openwiki/themes-and-appearance.md)
