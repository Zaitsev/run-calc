# Builds Windows MSIX packages (x64 + Arm64) and a combined .msixbundle ready
# for Microsoft Partner Center (Microsoft Store) submission.
#
# By default, packages are left UNSIGNED because Microsoft Store signs packages
# with its own certificate during ingestion. Pass -Sign (or -CertPath) when
# building for local sideloading or Windows App Certification Kit (WACK) tests.
#
# Usage:
#   .\scripts\Build-MsixPackages.ps1
#   .\scripts\Build-MsixPackages.ps1 -SkipBuild
#   .\scripts\Build-MsixPackages.ps1 -Target arm64 -NoBundle
#   .\scripts\Build-MsixPackages.ps1 -Version 7.1.2.0 -OpenFolder
#   .\scripts\Build-MsixPackages.ps1 -Sign
#   .\scripts\Build-MsixPackages.ps1 -CertPath .\build\certs\Run-Calc-Dev.pfx -CertPassword "MyPass"

[CmdletBinding()]
param(
    # Target architectures to package: 'both' (x64 + arm64), 'x64', or 'arm64'.
    [ValidateSet('both', 'x64', 'arm64')]
    [string] $Target = 'both',

    # Skip building the Go/frontend executables and reuse bin\Run-Calc-<arch>.exe.
    [switch] $SkipBuild,

    # Do not create a combined .msixbundle (emit only per-arch .msix packages).
    [switch] $NoBundle,

    # Optional version override (e.g. '7.1.2' or '7.1.2.0'). Defaults to the
    # Version attribute in build\windows\msix\app_manifest.xml.
    [string] $Version = '',

    # Output directory for generated MSIX artifacts. Defaults to bin\store.
    [string] $OutDir = '',

    # Sign output package for local sideloading / WACK testing (not needed for
    # Microsoft Store submission). Uses build\certs\Run-Calc-Dev.pfx unless
    # -CertPath is explicitly specified.
    [switch] $Sign,

    # Path to a PFX certificate for local signing (implies -Sign).
    [string] $CertPath = '',

    # Optional password for -CertPath.
    [string] $CertPassword = '',

    # Open the output folder in File Explorer when packaging completes.
    [switch] $OpenFolder
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.IO.Compression.FileSystem

$root = Split-Path $PSScriptRoot -Parent
$appName = 'Run-Calc'
$manifestSrc = Join-Path $root 'build\windows\msix\app_manifest.xml'
$configPath = Join-Path $root 'build\config.yml'

function Resolve-FullPath([string]$PathValue) {
    return $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($PathValue)
}

function Normalize-QuadVersion([string]$RawVersion) {
    $clean = $RawVersion.Trim() -replace '^v', ''
    $parts = @($clean -split '\.')
    if ($parts.Count -lt 2 -or $parts.Count -gt 4) {
        throw "Invalid version '$RawVersion'. Expected 2 to 4 numeric segments (e.g. 7.1.1 or 7.1.1.0)."
    }
    foreach ($p in $parts) {
        if ($p -notmatch '^\d+$') {
            throw "Invalid numeric segment '$p' in version '$RawVersion'."
        }
        $n = [int]$p
        if ($n -lt 0 -or $n -gt 65535) {
            throw "Version segment '$p' in '$RawVersion' must be between 0 and 65535."
        }
    }
    while ($parts.Count -lt 4) { $parts += '0' }
    return ($parts -join '.')
}

function Read-ZipEntryText([string]$ZipPath, [string]$EntryName) {
    $zip = [System.IO.Compression.ZipFile]::OpenRead($ZipPath)
    try {
        $entry = $zip.GetEntry($EntryName)
        if ($null -eq $entry) {
            throw "Missing '$EntryName' inside '$ZipPath'."
        }
        $reader = [System.IO.StreamReader]::new($entry.Open())
        try {
            return $reader.ReadToEnd()
        }
        finally {
            $reader.Dispose()
        }
    }
    finally {
        $zip.Dispose()
    }
}

function Read-ZipExePeMachine([string]$ZipPath, [string]$EntryName) {
    $zip = [System.IO.Compression.ZipFile]::OpenRead($ZipPath)
    try {
        $entry = $zip.GetEntry($EntryName)
        if ($null -eq $entry) {
            throw "Missing '$EntryName' inside '$ZipPath'."
        }
        $ms = [System.IO.MemoryStream]::new()
        try {
            $stream = $entry.Open()
            try {
                $stream.CopyTo($ms)
            }
            finally {
                $stream.Dispose()
            }
            $ms.Position = 0
            $br = [System.IO.BinaryReader]::new($ms)
            if ($br.ReadUInt16() -ne 0x5A4D) {
                throw "Invalid DOS header for '$EntryName' in '$ZipPath'."
            }
            $ms.Seek(0x3C, [System.IO.SeekOrigin]::Begin) | Out-Null
            $peOffset = $br.ReadInt32()
            $ms.Seek($peOffset, [System.IO.SeekOrigin]::Begin) | Out-Null
            if ($br.ReadUInt32() -ne 0x00004550) {
                throw "Invalid PE signature for '$EntryName' in '$ZipPath'."
            }
            return $br.ReadUInt16()
        }
        finally {
            $ms.Dispose()
        }
    }
    finally {
        $zip.Dispose()
    }
}

function Invoke-WailsTask([string[]]$TaskArgs) {
    $displayArgs = $TaskArgs | ForEach-Object {
        if ($_ -like 'CERT_PASSWORD=*') { 'CERT_PASSWORD=***' } else { $_ }
    }
    Write-Host "  > wails3 $($displayArgs -join ' ')" -ForegroundColor DarkGray
    & wails3 @TaskArgs
    if ($LASTEXITCODE -ne 0) {
        throw "Command failed (exit code $LASTEXITCODE): wails3 $($displayArgs -join ' ')"
    }
}

function Test-PfxPassword([string]$PfxPath, [string]$Password) {
    $cert = $null
    try {
        $cert = [System.Security.Cryptography.X509Certificates.X509Certificate2]::new(
            $PfxPath,
            $Password,
            [System.Security.Cryptography.X509Certificates.X509KeyStorageFlags]::EphemeralKeySet
        )
        return $true
    }
    catch {
        return $false
    }
    finally {
        if ($null -ne $cert) {
            $cert.Dispose()
        }
    }
}

$tempManifest = $null

Push-Location $root
try {
    if (-not (Get-Command wails3 -ErrorAction SilentlyContinue)) {
        throw "wails3 CLI not found in PATH. Install it with: go install github.com/wailsapp/wails/v3/cmd/wails3@latest"
    }
    if (-not (Test-Path $manifestSrc)) {
        throw "MSIX manifest not found at $manifestSrc"
    }

    # Read manifest metadata
    $manifestText = [System.IO.File]::ReadAllText($manifestSrc)
    $nameMatch = [regex]::Match($manifestText, '(?i)<Identity\b[\s\S]*?\bName="([^"]+)"')
    $pubMatch = [regex]::Match($manifestText, '(?i)<Identity\b[\s\S]*?\bPublisher="([^"]+)"')
    $verMatch = [regex]::Match($manifestText, '(?i)<Identity\b[\s\S]*?\bVersion="([^"]+)"')
    if (-not $nameMatch.Success -or -not $pubMatch.Success -or -not $verMatch.Success) {
        throw "Could not parse Identity (Name, Publisher, Version) from $manifestSrc"
    }

    $pkgName = $nameMatch.Groups[1].Value
    $pkgPublisher = $pubMatch.Groups[1].Value
    $manifestVersion = $verMatch.Groups[1].Value

    $manifestToUse = $manifestSrc
    $packageVersion = $manifestVersion

    if (-not [string]::IsNullOrWhiteSpace($Version)) {
        $packageVersion = Normalize-QuadVersion $Version
        $tempManifest = Join-Path $root "bin\AppxManifest.store-tmp.xml"
        New-Item -ItemType Directory -Path (Split-Path $tempManifest) -Force | Out-Null
        $updatedManifest = [regex]::Replace(
            $manifestText,
            '(?i)(<Identity\b[\s\S]*?\bVersion=")[^"]*(")',
            { param($m) $m.Groups[1].Value + $packageVersion + $m.Groups[2].Value },
            1
        )
        [System.IO.File]::WriteAllText($tempManifest, $updatedManifest, [System.Text.UTF8Encoding]::new($false))
        $manifestToUse = $tempManifest
    }
    elseif (Test-Path $configPath) {
        $cfgText = [System.IO.File]::ReadAllText($configPath)
        $cfgVer = [regex]::Match($cfgText, '(?m)^\s*version:\s*"([^"]+)"')
        if ($cfgVer.Success) {
            $expectedQuad = Normalize-QuadVersion $cfgVer.Groups[1].Value
            if ($expectedQuad -ne $manifestVersion) {
                Write-Warning "Manifest Version ($manifestVersion) differs from build\config.yml ($expectedQuad). Pass -Version $expectedQuad or update build\windows\msix\app_manifest.xml."
            }
        }
    }

    # Resolve signing options
    $shouldSign = $Sign.IsPresent -or (-not [string]::IsNullOrWhiteSpace($CertPath))
    $resolvedCert = ''
    if ($shouldSign) {
        if ([string]::IsNullOrWhiteSpace($CertPath)) {
            $CertPath = Join-Path $root 'build\certs\Run-Calc-Dev.pfx'
        }
        $resolvedCert = Resolve-FullPath $CertPath
        if (-not (Test-Path $resolvedCert)) {
            throw "Signing certificate not found at $resolvedCert. Run .\scripts\New-MsixDevCert.ps1 first or omit -Sign for unsigned Store submission packages."
        }

        # Validate PFX password upfront before spending time building/packing.
        if (-not (Test-PfxPassword $resolvedCert $CertPassword)) {
            if ([string]::IsNullOrEmpty($CertPassword) -and [Environment]::UserInteractive -and -not [Console]::IsInputRedirected) {
                $secure = Read-Host -Prompt "Enter password for $resolvedCert" -AsSecureString
                $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
                try {
                    $CertPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
                }
                finally {
                    [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
                }
                if (-not (Test-PfxPassword $resolvedCert $CertPassword)) {
                    throw "The entered password for $resolvedCert is not correct."
                }
            }
            elseif ([string]::IsNullOrEmpty($CertPassword)) {
                throw "The certificate '$resolvedCert' is password-protected. Pass -CertPassword '<password>' (or re-export without a password via .\scripts\New-MsixDevCert.ps1)."
            }
            else {
                throw "The specified -CertPassword for '$resolvedCert' is not correct."
            }
        }
    }

    # Resolve output directory
    if ([string]::IsNullOrWhiteSpace($OutDir)) {
        $OutDir = Join-Path $root 'bin\store'
    }
    $resolvedOutDir = Resolve-FullPath $OutDir
    New-Item -ItemType Directory -Path $resolvedOutDir -Force | Out-Null

    # Determine architectures to build/pack
    $archList = switch ($Target) {
        'both'  { @(@{ GoArch = 'amd64'; MsixArch = 'x64';   PeMachine = [uint16]0x8664 },
                    @{ GoArch = 'arm64'; MsixArch = 'arm64'; PeMachine = [uint16]0xAA64 }) }
        'x64'   { @(@{ GoArch = 'amd64'; MsixArch = 'x64';   PeMachine = [uint16]0x8664 }) }
        'arm64' { @(@{ GoArch = 'arm64'; MsixArch = 'arm64'; PeMachine = [uint16]0xAA64 }) }
    }
    $createBundle = ($Target -eq 'both') -and (-not $NoBundle.IsPresent)

    Write-Host "`n==> MSIX Packaging for Microsoft Partner Center" -ForegroundColor Cyan
    Write-Host "    Package   : $pkgName"
    Write-Host "    Publisher : $pkgPublisher"
    Write-Host "    Version   : $packageVersion"
    Write-Host "    Targets   : $(($archList | ForEach-Object { $_.MsixArch }) -join ', ')"
    Write-Host "    Bundle    : $(if ($createBundle) { 'Yes (.msixbundle)' } else { 'No' })"
    Write-Host "    Signing   : $(if ($shouldSign) { $resolvedCert } else { 'Unsigned (recommended for Microsoft Store upload)' })"
    Write-Host "    Output    : $resolvedOutDir"

    $builtMsix = @{}

    foreach ($item in $archList) {
        $goArch = $item.GoArch
        $msixArch = $item.MsixArch
        $exeRel = "bin/$appName-$goArch.exe"
        $exeAbs = Join-Path $root "bin\$appName-$goArch.exe"
        $msixOut = Join-Path $resolvedOutDir "$appName-$packageVersion-$msixArch.msix"

        if ($SkipBuild) {
            if (-not (Test-Path $exeAbs)) {
                throw "-SkipBuild was specified, but expected executable was not found at $exeAbs."
            }
            Write-Host "`n==> [$msixArch] Reusing existing executable: $exeAbs" -ForegroundColor Cyan
        }
        else {
            Write-Host "`n==> [$msixArch] Building Windows $goArch executable..." -ForegroundColor Cyan
            Invoke-WailsTask @('task', 'windows:build', "ARCH=$goArch", "OUTPUT=$exeRel")
        }

        Write-Host "==> [$msixArch] Packing MSIX..." -ForegroundColor Cyan
        $packArgs = @(
            'task', 'windows:pack:msix',
            "ARCH=$goArch",
            "EXE=$exeAbs",
            "MANIFEST=$manifestToUse",
            "OUT=$msixOut"
        )
        # Only sign individual .msix files when not creating a bundle (MakeAppx bundle
        # expects unsigned inner packages; the outer .msixbundle is signed instead).
        if ($shouldSign -and (-not $createBundle)) {
            $packArgs += "CERT_PATH=$resolvedCert"
            if (-not [string]::IsNullOrEmpty($CertPassword)) {
                $packArgs += "CERT_PASSWORD=$CertPassword"
            }
        }
        Invoke-WailsTask $packArgs

        if (-not (Test-Path $msixOut)) {
            throw "Expected MSIX package not found at $msixOut"
        }

        # Verify inner manifest ProcessorArchitecture, Version, and executable PE header
        $innerManifest = Read-ZipEntryText $msixOut 'AppxManifest.xml'
        $innerArch = [regex]::Match($innerManifest, '(?i)<Identity\b[\s\S]*?\bProcessorArchitecture="([^"]+)"')
        $innerVer = [regex]::Match($innerManifest, '(?i)<Identity\b[\s\S]*?\bVersion="([^"]+)"')
        if (-not $innerArch.Success -or $innerArch.Groups[1].Value -ne $msixArch) {
            throw "Verification failed for ${msixOut}: expected ProcessorArchitecture='$msixArch'."
        }
        if (-not $innerVer.Success -or $innerVer.Groups[1].Value -ne $packageVersion) {
            throw "Verification failed for ${msixOut}: expected Version='$packageVersion'."
        }
        $peMachine = Read-ZipExePeMachine $msixOut "$appName.exe"
        if ($peMachine -ne $item.PeMachine) {
            throw ("Verification failed for {0}: expected PE machine 0x{1:X4}, got 0x{2:X4}." -f $msixOut, $item.PeMachine, $peMachine)
        }
        Write-Host ("    Verified: ProcessorArchitecture={0}, Version={1}, PE=0x{2:X4}" -f $msixArch, $packageVersion, $peMachine) -ForegroundColor Green

        $builtMsix[$msixArch] = $msixOut
    }

    $bundleOut = $null
    if ($createBundle) {
        $bundleOut = Join-Path $resolvedOutDir "$appName-$packageVersion.msixbundle"
        Write-Host "`n==> Creating combined x64 + arm64 MSIX bundle..." -ForegroundColor Cyan
        $bundleArgs = @(
            'task', 'windows:pack:msix:bundle',
            "MSIX_AMD64=$($builtMsix['x64'])",
            "MSIX_ARM64=$($builtMsix['arm64'])",
            "MANIFEST=$manifestToUse",
            "BUNDLE_VERSION=$packageVersion",
            "OUT=$bundleOut"
        )
        if ($shouldSign) {
            $bundleArgs += "CERT_PATH=$resolvedCert"
            if (-not [string]::IsNullOrEmpty($CertPassword)) {
                $bundleArgs += "CERT_PASSWORD=$CertPassword"
            }
        }
        Invoke-WailsTask $bundleArgs

        if (-not (Test-Path $bundleOut)) {
            throw "Expected MSIX bundle not found at $bundleOut"
        }

        $bundleManifest = Read-ZipEntryText $bundleOut 'AppxMetadata/AppxBundleManifest.xml'
        if ($bundleManifest -notmatch 'Architecture="x64"' -or $bundleManifest -notmatch 'Architecture="arm64"') {
            throw "Verification failed for ${bundleOut}: bundle manifest does not contain both x64 and arm64 packages."
        }
        if ($bundleManifest -notmatch [regex]::Escape("Version=`"$packageVersion`"")) {
            throw "Verification failed for ${bundleOut}: bundle manifest does not match Version='$packageVersion'."
        }
        Write-Host "    Verified: Bundle contains x64 + arm64 (Version=$packageVersion)" -ForegroundColor Green
    }

    # Print summary
    Write-Host "`n==> Packages Ready" -ForegroundColor Green
    $artifacts = @()
    if ($null -ne $bundleOut) {
        $artifacts += [PSCustomObject]@{ Kind = 'MSIX Bundle (x64 + arm64)'; Path = $bundleOut }
    }
    foreach ($item in $archList) {
        $a = $item.MsixArch
        $artifacts += [PSCustomObject]@{ Kind = "MSIX ($a)"; Path = $builtMsix[$a] }
    }
    foreach ($art in $artifacts) {
        $sizeMB = [Math]::Round((Get-Item $art.Path).Length / 1MB, 2)
        Write-Host ("    [{0,-25}] {1} ({2} MB)" -f $art.Kind, $art.Path, $sizeMB) -ForegroundColor White
    }

    Write-Host "`n==> Microsoft Partner Center Upload Guide" -ForegroundColor Cyan
    if ($shouldSign) {
        $installTarget = if ($null -ne $bundleOut) { $bundleOut } else { $builtMsix[$archList[0].MsixArch] }
        Write-Host "    Signed for local testing. Install with:" -ForegroundColor Yellow
        Write-Host "      Add-AppxPackage `"$installTarget`"" -ForegroundColor White
        Write-Host "    For Microsoft Store submission, re-run without -Sign." -ForegroundColor Yellow
    }
    elseif ($null -ne $bundleOut) {
        Write-Host "    Option A (Recommended): Upload the single bundle file:" -ForegroundColor White
        Write-Host "      $bundleOut" -ForegroundColor Green
        Write-Host "    Option B (If your existing Store submission uses standalone .msix packages): Upload both:" -ForegroundColor White
        Write-Host "      $($builtMsix['x64'])" -ForegroundColor White
        Write-Host "      $($builtMsix['arm64'])" -ForegroundColor White
    }
    else {
        Write-Host "    Upload the generated .msix file(s) from $resolvedOutDir in Partner Center -> Packages." -ForegroundColor White
    }

    if ($OpenFolder) {
        Start-Process explorer.exe $resolvedOutDir
    }
}
finally {
    if ($null -ne $tempManifest -and (Test-Path $tempManifest)) {
        Remove-Item -Path $tempManifest -Force -ErrorAction SilentlyContinue
    }
    Pop-Location
}
