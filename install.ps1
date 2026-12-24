# PettingHand installer for Windows (Vencord / Vesktop / patched Discord)
# Usage (PowerShell):  powershell -ExecutionPolicy Bypass -File .\install.ps1
# Or just double-click install.bat
param([switch]$RestartDiscord)

$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$inject = Join-Path $scriptDir 'petting-hand-inject.js'
$plugin = Join-Path $scriptDir 'PettingHand.js'
$marker = '// PETTING-HAND-INJECT-END'

Write-Host "[1/4] Looking for renderer.js (Vencord/Vesktop) under %APPDATA% ..."
$cands = @(
    (Join-Path $env:APPDATA 'Vencord\dist\renderer.js'),
    (Join-Path $env:APPDATA 'vesktop\dist\renderer.js'),
    (Join-Path $env:APPDATA 'Discord\dist\renderer.js')
)
$target = $null
foreach ($c in $cands) { if (Test-Path $c) { $target = $c; break } }
if (-not $target) {
    $found = Get-ChildItem $env:APPDATA -Recurse -Filter renderer.js -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -match 'Vencord|vesktop|Discord' } |
        Select-Object -First 1
    if ($found) { $target = $found.FullName }
}
if (-not $target) {
    Write-Host "!! renderer.js not found. Put this folder next to the dist folder and run again."
    exit 1
}
Write-Host "    target: $target"

Write-Host "[2/4] Backup ..."
Copy-Item $target "$target.bak-petting" -Force

Write-Host "[3/4] Injecting effect (idempotent, one copy only) ..."
$text = [System.IO.File]::ReadAllText($target)
if ($text.Contains($marker)) {
    Write-Host "    already injected, skipping"
} else {
    $add = [System.IO.File]::ReadAllText($inject)
    $utf8 = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($target, $text + "`n" + $add, $utf8)
    Write-Host "    injected"
}

Write-Host "[4/4] Verify marker ..."
if ((Get-Content $target -Raw) -match [regex]::Escape($marker)) {
    Write-Host "    OK: marker found in $target"
} else {
    Write-Host "    ERROR: marker not found"; exit 1
}

$distDir = Split-Path (Split-Path $target -Parent) -Parent
$pluginsDir = Join-Path (Split-Path (Split-Path $target -Parent) -Parent) 'plugins'
if ((Test-Path $pluginsDir) -and (Test-Path $plugin)) {
    Copy-Item $plugin (Join-Path $pluginsDir 'PettingHand.js') -Force
    Write-Host "    also copied PettingHand.js to $pluginsDir (optional)"
}

Write-Host ""
Write-Host "Done. Now FULLY restart Discord (close it and launch again)."
Write-Host "Petting Hand will NOT appear in the plugins settings list - that is normal,"
Write-Host "the effect lives inside renderer.js."
Write-Host ""
Write-Host "After every Vencord UPDATE, run install.bat again (update overwrites renderer.js)."
if (-not $RestartDiscord) {
    Write-Host ""
    Write-Host "To close Discord now and re-open it, run:"
    Write-Host "    powershell -ExecutionPolicy Bypass -File `"$PSCommandPath`" -RestartDiscord"
}
