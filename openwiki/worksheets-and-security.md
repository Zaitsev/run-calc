---
type: "Reference"
title: "Worksheets, Tabs, Persistence & Encrypted Files"
openwiki_generated: true
verified:
  - by: openwiki/0.9.0
    at: 2026-12-15T17:21:01.201Z
sources:
  - id: openwiki-source-a018a3f58c4ca2e584ff3b09
    resource: repo://app.go
  - id: openwiki-source-454c9bcdde0b77b35e0fc994
    resource: repo://frontend/src/App.tsx
  - id: openwiki-source-01aea6e38d76e6b9bb933a53
    resource: repo://frontend/src/components/ClearWorksheetModal.tsx
  - id: openwiki-source-ec7da6ccc3c266de975b2a32
    resource: repo://frontend/src/components/PasswordDialog.tsx
  - id: openwiki-source-f87c622e328dab3bb109cd48
    resource: repo://frontend/src/components/SettingsPanel.tsx
  - id: openwiki-source-80300c552f993e674ac7208b
    resource: repo://frontend/src/components/WorksheetTabs.tsx
  - id: openwiki-source-9737456f1103bab2bc476b01
    resource: repo://frontend/src/constants.ts
  - id: openwiki-source-a4b6040d3d02fc034f4fd3dd
    resource: repo://frontend/src/utils/worksheetLock.ts
  - id: openwiki-source-5ed71c8678f525551735f0ed
    resource: repo://PRIVACY_POLICY.md
  - id: openwiki-source-412273e85679913fb4fbe395
    resource: repo://secure_worksheet_darwin.go
  - id: openwiki-source-d6a104b19f937a8192ca4dfe
    resource: repo://secure_worksheet_linux.go
  - id: openwiki-source-056420606778c7501f87d2bc
    resource: repo://secure_worksheet_windows.go
generated: { by: "antigravity", at: "2026-12-15T17:21:01.201Z" }
---

# Worksheets, Tabs, Persistence & Encrypted Files

> **Audience:** Help-page writers (humans and AI agents) grounding user documentation on actual Run-Calc behavior.

Run-Calc supports multiple independent worksheets managed through a tab bar, with automatic local saving, per-worksheet password locking, encrypted `.rcalc` file save/load, and plaintext JSON export.

## Multi-Worksheet Tabs & Isolation

Each worksheet has its own isolated **content**, **variables**, **last result**, **marked lines**, and **lock status**. Changes or variables in one worksheet do not affect any other worksheet.

- **Tab bar placement:** Configurable in **Settings → Editor → Worksheet tabs position** (**Top**, **Bottom**, or **Left**).
- **Add a worksheet:** Click **`+`** on the tab bar, right-click any tab → **Add worksheet**, or press **Ctrl/Cmd + N**.
- **Switch worksheets:** Click a tab (or focus a tab and press **Enter** or **Space**).
- **Rename a worksheet:** Double-click an unlocked tab, or right-click → **Rename**. Press **Enter** (or click outside) to save, or **Esc** to cancel. Locked worksheets cannot be renamed.
- **Close / Delete a worksheet:** Click **`×`** on a tab, middle-click a tab, or right-click → **Delete worksheet**.
  - At least **one** worksheet must remain open (the last worksheet cannot be deleted).
  - **Locked worksheets cannot be deleted** until unlocked.
- **Clear a worksheet:** Click **`clear`** in the Status Bar (or **Menu → New worksheet**) to open the **Confirm Clear Worksheet** dialog (`Clear worksheet and remove all expressions?`).
- **Automatic local persistence:** All worksheets and preferences are stored locally on the user's device. Run-Calc does not require an account and does not sync data to any server.

## Worksheet Locking (Password Protection)

Users can password-protect sensitive worksheets so their contents are hidden when locked:

- **Locking a worksheet:** Press **Ctrl/Cmd + L** (for the active worksheet) or right-click a tab → **Lock worksheet**.
  - On first lock, Run-Calc prompts for **Password** and **Confirm password**.
  - On subsequent locks (while protection is still configured), the worksheet locks immediately without re-entering the password.
- **Tab indicators:**
  - **`🔒`** — Worksheet is currently locked; its editor content is hidden behind a **Worksheet locked** screen with an **Unlock** button.
  - **`🔓`** — Worksheet is currently unlocked but still has password protection configured (so it can be re-locked immediately or by auto-lock rules).
- **Unlocking:** Click **Unlock** on the lock screen or right-click the tab → **Unlock worksheet**, then enter the password.
- **Removing protection:** Unlock the worksheet first, then right-click the tab → **Remove worksheet lock** (this option is disabled while locked).
- **Password storage:** Passwords are hashed locally with **PBKDF2-SHA256** (310,000 iterations with a random 16-byte salt); plain passwords are never stored.
- **Automatic re-locking (Settings → Privacy):** Protected unlocked (`🔓`) worksheets can re-lock automatically on:
  - **Inactivity auto-lock:** Slider from **Off** to **30 minutes** (default: **5 minutes**).
  - **Lock on minimize or hide:** Default **on**.
  - **Lock on system sleep/resume:** Default **on** (triggers after detecting a sleep gap longer than 2 minutes).

## Saving, Exporting & Loading Worksheet Files

File operations are accessed from the **right-click context menu on any worksheet tab**. Native file dialogs default to the user's `Documents` folder.

### Save to File (`*.rcalc`, Encrypted)

- Encrypts the worksheet (`content`, `lastResult`, `markedLines`, `variableValues`, and lock status/hash) using **AES-256-GCM** with a fresh random 32-byte key and 12-byte nonce, written with `0600` file permissions.
- Stores the encryption key in the **OS native keyring** under service `run-calc-worksheets`:
  - **Windows:** Windows Credential Manager (DPAPI)
  - **macOS:** macOS Keychain
  - **Linux:** Linux Secret Service (if unavailable, saving fails cleanly rather than writing keys to disk)
- **Portability limitation (important for help docs):** Because the decryption key is stored in the local OS keyring on the machine/user account that saved the file, `.rcalc` files are **device- and user-bound** and cannot be decrypted on a different computer or OS user account.
- If the worksheet is currently locked, Run-Calc requires its password before saving.

### Export Plain Text (`*.rcalc.json`)

- Saves a readable JSON file containing `content`, `lastResult`, `markedLines`, and `variableValues` for portability, backup, or external inspection.
- Automatically strips worksheet lock metadata (`isLocked` is cleared and `lockPasswordHash` is omitted).
- If the worksheet is currently locked, Run-Calc requires its password before exporting.

### Load from File (`*.rcalc`)

- Opens an encrypted `.rcalc` file, retrieves its key from the local OS keyring, decrypts the payload, and loads it into the selected worksheet tab.
- Automatically renames the tab to match the loaded filename (without `.rcalc` / `.json`).
- If the saved worksheet was locked, Run-Calc prompts for the worksheet password before loading its contents.
- Note: **Load from file** expects the encrypted `.rcalc` format; plaintext `.rcalc.json` exports are not loaded by this command.

## Related Topics

<!-- openwiki: broken internal link [/openwiki/quickstart.md] link "/openwiki/quickstart.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Run-Calc Quickstart & Workspace Overview](/openwiki/quickstart.md)
<!-- openwiki: broken internal link [/openwiki/shortcuts-and-menus.md] link "/openwiki/shortcuts-and-menus.md" is root-absolute, which no real consumer resolves against the repository root (not a coding agent reading the page, not GitHub's Markdown renderer, not a local viewer); use a path relative to this file instead. Fix the href or restore the target, then delete this comment. -->
- [Keyboard Shortcuts, Menus & Help Window](/openwiki/shortcuts-and-menus.md)
