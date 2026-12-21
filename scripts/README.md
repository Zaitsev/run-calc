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

## Build-MsixPackages.ps1

Builds and verifies Windows MSIX packages (`x64` + `arm64`) and a combined `.msixbundle` ready for Microsoft Partner Center submission. Packages are left **unsigned** by default (Microsoft Store signs packages during ingestion).

```powershell
# Default (Microsoft Store upload): build x64 + arm64 .msix and combined .msixbundle into bin\store\
.\scripts\Build-MsixPackages.ps1

# Reuse already-built bin\Run-Calc-amd64.exe and bin\Run-Calc-arm64.exe
.\scripts\Build-MsixPackages.ps1 -SkipBuild

# Build & open bin\store\ in Explorer for drag-and-drop into Partner Center
.\scripts\Build-MsixPackages.ps1 -OpenFolder

# Override version without modifying build\windows\msix\app_manifest.xml
.\scripts\Build-MsixPackages.ps1 -Version 7.1.2.0

# Build and sign for local sideloading / WACK testing (prompts securely if the PFX has a password)
.\scripts\Build-MsixPackages.ps1 -Sign

# Pass PFX password explicitly (non-interactive / scripted runs)
.\scripts\Build-MsixPackages.ps1 -Sign -CertPassword "MyPass"

# Single architecture only (no bundle)
.\scripts\Build-MsixPackages.ps1 -Target arm64 -NoBundle
```

> **Execution policy note:** If Windows PowerShell blocks unsigned local scripts (`AllSigned` policy), run with:
> ```powershell
> powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\Build-MsixPackages.ps1
> ```

| Parameter | Default | Description |
|-----------|---------|-------------|
| `-Target` | `both` | Architectures to build: `both` (`x64` + `arm64`), `x64`, or `arm64` |
| `-SkipBuild` | off | Reuse existing `bin\Run-Calc-amd64.exe` / `bin\Run-Calc-arm64.exe` |
| `-NoBundle` | off | Skip `.msixbundle` generation (emit individual `.msix` files only) |
| `-Version` | from `app_manifest.xml` | Override 4-part package/bundle version (e.g. `7.1.2.0`) |
| `-OutDir` | `bin\store` | Output directory for generated `.msix` / `.msixbundle` files |
| `-Sign` | off | Sign with `build\certs\Run-Calc-Dev.pfx` (or `-CertPath`) for local sideloading / WACK; prompts securely for the PFX password if needed |
| `-CertPath` | — | Custom PFX path for local signing (implies `-Sign`) |
| `-CertPassword` | `""` | Password for `-CertPath` (validated before building; omitted from logs) |
| `-OpenFolder` | off | Open the output directory in File Explorer when finished |

**Generated files (`bin\store\`):**
- `Run-Calc-<version>.msixbundle` — **upload this single file** to Microsoft Partner Center → Packages (delivers native `x64` and `arm64` binaries automatically).
- `Run-Calc-<version>-x64.msix` / `Run-Calc-<version>-arm64.msix` — individual per-architecture packages (only upload both of these instead of the bundle if your existing Store listing uses standalone `.msix` packages; never upload both the bundle and individual `.msix` files together).

---

## MSIX Packaging (via Wails3)

Under the hood, MSIX packaging is handled by the Wails v3 Taskfile pipeline (`build/windows/Taskfile.yml`) using `MakeAppx.exe` and `build/windows/msix/app_manifest.xml`.

```powershell
# Full build + pack x64 + arm64 MSIX bundle (no signing)
wails3 task windows:package FORMAT=msixbundle

# Full build + pack single arch (ARCH=amd64 or ARCH=arm64)
wails3 task windows:package FORMAT=msix ARCH=arm64

# Skip build (package existing bin\Run-Calc.exe)
wails3 task windows:pack:msix

# Pack + sign for local sideload testing
wails3 task windows:pack:msix:bundle CERT_PATH=.\build\certs\Run-Calc-Dev.pfx CERT_PASSWORD="MyPass"
```

| Variable | Default | Description |
|----------|---------|-------------|
| `ARCH` | host arch (`amd64`) | Target architecture (`amd64` or `arm64`) |
| `EXE` | `bin/Run-Calc.exe` | Executable path for `windows:pack:msix` |
| `MANIFEST` | `build/windows/msix/app_manifest.xml` | Path to `AppxManifest.xml` |
| `STORE_ASSETS` | `build/windows/store-assets` | Store tile/logo assets directory |
| `OUT` | `bin/Run-Calc-<ARCH>.msix` / `bin/Run-Calc.msixbundle` | Output `.msix` or `.msixbundle` path |
| `CERT_PATH` | — | Path to PFX file (create with `New-MsixDevCert.ps1`) |
| `CERT_PASSWORD` | — | PFX password |

**Typical local test workflow:**
```powershell
# 1. One-time cert setup (elevated PowerShell for -Trust)
.\scripts\New-MsixDevCert.ps1 -Password "MyPass" -Trust

# 2. Build and sign bundle
.\scripts\Build-MsixPackages.ps1 -Sign -CertPassword "MyPass"

# 3. Install
Add-AppxPackage .\bin\store\Run-Calc-7.1.1.0.msixbundle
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
