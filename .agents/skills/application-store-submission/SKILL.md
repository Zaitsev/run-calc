---
name: application-store-submission
description: >-
  Use when preparing, building, certifying (WACK), or verifying Run-Calc MSIX
  packages and .msixbundle artifacts for Microsoft Partner Center (Microsoft
  Store) submission, or when analyzing bin/wack-report.xml.
---

# Application Store Submission Skill

## Goal

Build, certify with Windows App Certification Kit (WACK), analyze, and verify a clean `x64` + `arm64` `.msixbundle` for Microsoft Partner Center submission.

## Key Constraints

1. **Architectures:** Always ship **x64 (`amd64`) + native Arm64 (`arm64`)** in a single `.msixbundle`. Never target AArch32 (`arm`).
2. **Unsigned upload, signed WACK test:** WACK and local sideloading require a dev-signed bundle (`-Sign`), whereas Microsoft Partner Center expects an **unsigned** `.msixbundle` (Microsoft signs Store packages during ingestion). Always re-pack unsigned after WACK passes.
3. **PowerShell execution policy:** On machines with `LocalMachine: AllSigned`, invoke repo `.ps1` scripts via:
   `powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\Build-MsixPackages.ps1 ...`
4. **Elevation for WACK:** `appcert.exe` requires an **elevated (Administrator) interactive desktop session** and will fail with `Access is denied` in non-elevated or sandboxed shells. Have the user run `appcert.exe` in an Administrator terminal and then analyze `bin/wack-report.xml`.
5. **Never log or commit secrets:** Never commit `build/certs/*.pfx` or echo PFX passwords. `Build-MsixPackages.ps1` prompts securely when `-Sign` is run interactively and masks `CERT_PASSWORD`.

## Workflow

### 1. Pre-flight Version & Manifest Check
- Confirm `build/windows/msix/app_manifest.xml` `<Identity Version="x.y.z.0">` matches `build/config.yml` `info.version` (`x.y.z`). If a version bump is needed first, load `application-version-bump`.
- Verify `<Identity>` keeps `Name="VladZaitsev.Run-Calc"` and `Publisher="CN=9B7E30DB-5D4F-41F4-9A64-A0FE774F4A33"`, and `<Capabilities>` lists `runFullTrust` and `internetClient`.
- Ensure frontend and Go tests pass (`.\scripts\ci-verify.ps1` or `cd frontend && npm run build && npm test` + `go test ./...`).

### 2. Build & Sign Bundle for Local WACK Certification
- If no trusted dev cert exists on the machine (one-time, Administrator PowerShell):
  ```powershell
  powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\New-MsixDevCert.ps1 -Trust
  ```
- Build `x64` + `arm64` executables and pack a **dev-signed** `.msixbundle`:
  ```powershell
  powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\Build-MsixPackages.ps1 -Sign
  ```
  - Pass `-SkipBuild` if `bin\Run-Calc-amd64.exe` and `bin\Run-Calc-arm64.exe` are already freshly built.
  - If `build\certs\Run-Calc-Dev.pfx` is password-protected, `-Sign` prompts interactively (or accepts `-CertPassword "<pwd>"` for scripted runs).

### 3. Run Windows App Certification Kit (WACK)
Ask the user to run WACK from an **Administrator** PowerShell prompt (replacing `<version>` with the 4-part version, e.g. `7.1.1.0`):

```powershell
$appcert = "C:\Program Files (x86)\Windows Kits\10\App Certification Kit\appcert.exe"
& $appcert reset
& $appcert test -appxpackagepath "D:\vlz\calc\bin\store\Run-Calc-<version>.msixbundle" -reportoutputpath "D:\vlz\calc\bin\wack-report.xml"
```

### 4. Analyze `bin/wack-report.xml`
Read `bin/wack-report.xml` in full and check every item:
- `<REPORT>` attributes:
  - `OVERALL_RESULT="PASS"` and `PARTIAL_RUN="FALSE"`
  - `APP_VERSION` matches the target version and `ReportGenerationTime` is fresh (not a stale prior run)
  - `APP_NAME="VladZaitsev.Run-Calc"` and `PUBLISHER_DISPLAY_NAME="CN=9B7E30DB-5D4F-41F4-9A64-A0FE774F4A33"`
- `<REQUIREMENTS>`:
  - Count total `<TEST>` entries and confirm every `<RESULT>` is `PASS`.
  - Inspect all `<MESSAGES>` elements and report any warnings, errors, or optional-test notices verbatim.
- `<BundleManifest>`:
  - Confirm **both** `Architecture="x64"` and `Architecture="arm64"` packages are listed with identical `Version` and `TargetDeviceFamily` (`Windows.Desktop`).
- `<StaticProperties>`:
  - Verify `Run-Calc.exe` file/product versions and `BinaryType` (`pe64_amd64` on x64 host; note that WACK dynamically tests the host architecture while validating the full bundle manifest).

If any test fails or warns, diagnose and fix the root cause, rebuild with `-Sign`, and re-run WACK before proceeding.

### 5. Re-pack Unsigned Bundle for Microsoft Partner Center
Once WACK passes, strip the dev signature by re-packing **without** `-Sign` (reusing the verified binaries via `-SkipBuild`):

```powershell
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\Build-MsixPackages.ps1 -SkipBuild
```

Verify the final bundle is unsigned and intact:
```powershell
(Get-AuthenticodeSignature "bin\store\Run-Calc-<version>.msixbundle").Status
```
Expected output: `NotSigned`.

### 6. Partner Center Submission Checklist
Remind the user of these Partner Center steps when handing off the final file:
- Upload the **single file** `bin\store\Run-Calc-<version>.msixbundle` under **Partner Center → Packages** (never upload both `.msixbundle` and individual `.msix` files together; switching to `.msixbundle` is one-way).
- Verify no legacy `ARM` (AArch32) package remains active in the submission.
- Include the `runFullTrust` capability justification in **Notes for certification**:
  - Win32 Wails desktop app using WebView2, system tray integration (`Shell_NotifyIcon`), native open/save file dialogs, Windows Credential Manager (DPAPI) for encrypted worksheets, and process power throttling (Efficiency Mode) when hidden to tray.

## Completion Criteria
- `bin/wack-report.xml` shows `OVERALL_RESULT="PASS"`, `PARTIAL_RUN="FALSE"`, 0 errors/warnings, and both `x64` + `arm64` in `<BundleManifest>`.
- Final `bin\store\Run-Calc-<version>.msixbundle` is **unsigned** (`NotSigned`), verified for `x64` (`0x8664`) + `arm64` (`0xAA64`) PE headers and matching manifest versions.
- No stray `*.syso` files or staging directories remain in the repository.
