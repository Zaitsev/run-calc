# Scripts

All scripts can be run from the repo root or from any directory — they resolve paths relative to their own location.

---

## ci-verify.ps1

Runs the same checks as CI locally. Use this before pushing to catch failures early.

```powershell
.\scripts\ci-verify.ps1
```

Steps performed: frontend `npm install` → frontend build → frontend tests → Go tests → `wails3 task build`.

---

## dev-wails.ps1

Starts the Wails dev server on a random free port in a configurable range (avoids conflicts when multiple dev sessions run on the same machine).

```powershell
.\scripts\dev-wails.ps1
.\scripts\dev-wails.ps1 -StartPort 34115 -EndPort 35999
# Pass extra flags through to wails3 dev:
.\scripts\dev-wails.ps1 -- -config ./build/config.yml
```

| Parameter | Default | Description |
|-----------|---------|-------------|
| `-StartPort` | `34115` | Low end of port search range |
| `-EndPort` | `35999` | High end of port search range |
| remaining args | — | Forwarded verbatim to `wails3 dev` |

---

## New-MsixDevCert.ps1  *(one-time setup per machine)*

> Required to test sideloaded MSIX packages locally, but not needed for Store submission.

Creates a self-signed code-signing certificate whose Subject matches the `Publisher` field in `build\windows\msix\app_manifest.xml`, then exports it to a PFX file. If a valid cert with the same Subject already exists in `Cert:\CurrentUser\My` it is reused rather than creating a duplicate.

```powershell
# Basic — creates build\certs\Run-Calc-Dev.pfx with no password
.\scripts\New-MsixDevCert.ps1

# With a password and trust import (required for sideload installation)
.\scripts\New-MsixDevCert.ps1 -Password "MyPass" -Trust

# Custom output path
.\scripts\New-MsixDevCert.ps1 -OutPfx .\my-certs\dev.pfx -Password "MyPass" -Trust
```

| Parameter | Default | Description |
|-----------|---------|-------------|
| `-Password` | `""` | PFX password (empty = no password) |
| `-OutPfx` | `build\certs\Run-Calc-Dev.pfx` | Where to write the PFX |
| `-Subject` | read from `build\windows\msix\app_manifest.xml` | Override cert Subject (`CN=...`) |
| `-Trust` | off | Import public cert into `CurrentUser\TrustedPeople` + `Root` so Windows accepts sideloaded packages |

> **Security**: `build\certs\*.pfx` is in `.gitignore`. Never commit the PFX — it contains the private key.

---

## MSIX Packaging (via Wails3)

MSIX packaging is handled by the Wails v3 Taskfile pipeline (`build/windows/Taskfile.yml`) using `wails3 tool msix` and `build/windows/msix/app_manifest.xml`.

```powershell
# Full build + pack (no signing)
wails3 task windows:package FORMAT=msix

# Skip build (package existing bin\Run-Calc.exe)
wails3 task windows:pack:msix

# Pack + sign for local sideload testing
wails3 task windows:pack:msix CERT_PATH=.\build\certs\Run-Calc-Dev.pfx CERT_PASSWORD="MyPass"
```

| Variable | Default | Description |
|----------|---------|-------------|
| `ARCH` | host arch (`amd64`) | Target architecture |
| `MANIFEST` | `build/windows/msix/app_manifest.xml` | Path to `AppxManifest.xml` |
| `ICON` | `build/appicon.png` | Source image for generated MSIX tile/logo assets |
| `OUT` | `bin/Run-Calc-<ARCH>.msix` | Output `.msix` path |
| `CERT_PATH` | — | Path to PFX file (create with `New-MsixDevCert.ps1`) |
| `CERT_PASSWORD` | — | PFX password |

**Typical local test workflow:**
```powershell
# 1. One-time cert setup (elevated PowerShell for -Trust)
.\scripts\New-MsixDevCert.ps1 -Password "MyPass" -Trust

# 2. Build and sign
wails3 task windows:package FORMAT=msix CERT_PATH=.\build\certs\Run-Calc-Dev.pfx CERT_PASSWORD="MyPass"

# 3. Install
Add-AppxPackage .\bin\Run-Calc-amd64.msix
```

---

## package-linux-appimage.sh  *(Linux only)*

Packages the already-built Linux binary as an AppImage. Requires `appimagetool` to be available (downloaded automatically into `build/appimage/tools/` if missing).

```bash
# Defaults: APP_NAME=Run-Calc  VERSION=dev  ARCH=x86_64
./scripts/package-linux-appimage.sh

# Override via environment
APP_NAME=Run-Calc VERSION=1.2.3 ARCH=x86_64 ./scripts/package-linux-appimage.sh
```

Output: `release/Run-Calc-<VERSION>-x86_64.AppImage`
