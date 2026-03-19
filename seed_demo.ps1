<#
.SYNOPSIS
    Seed CareTwin demo data without Docker.

.DESCRIPTION
    Activates the Python virtual environment and runs seed.py to populate the
    local SQLite database with the challenge CSV files.
    
    Run this once before starting the app with start.ps1 if you haven't already
    uploaded files through the UI, or if you want a fresh demo dataset.

.PARAMETER DataDir
    Path to the challenge data folder. Defaults to the epaCC-START-Hack-2026
    subfolder next to this script.

.PARAMETER Force
    Pass -Force to wipe and re-seed even if data already exists.

.EXAMPLE
    .\seed_demo.ps1
    .\seed_demo.ps1 -Force
    .\seed_demo.ps1 -DataDir "C:\path\to\challenge-data"
#>

param(
    [string]$DataDir = (Join-Path $PSScriptRoot "epaCC-START-Hack-2026"),
    [switch]$Force
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "┌─────────────────────────────────────────────┐" -ForegroundColor Cyan
Write-Host "│  CareTwin  ·  Demo Data Seeder               │" -ForegroundColor Cyan
Write-Host "└─────────────────────────────────────────────┘" -ForegroundColor Cyan
Write-Host ""

$backendDir  = Join-Path $PSScriptRoot "backend"
$venvPython  = Join-Path $backendDir "venv\Scripts\python.exe"
$seedScript  = Join-Path $backendDir "seed.py"

# ── Validate prerequisites ────────────────────────────────────────────────────

if (-not (Test-Path $venvPython)) {
    Write-Host "✗  Virtual environment not found at:" -ForegroundColor Red
    Write-Host "   $venvPython" -ForegroundColor Red
    Write-Host ""
    Write-Host "   Run these commands first:" -ForegroundColor Yellow
    Write-Host "   cd backend" -ForegroundColor Yellow
    Write-Host "   python -m venv venv" -ForegroundColor Yellow
    Write-Host "   .\venv\Scripts\Activate.ps1" -ForegroundColor Yellow
    Write-Host "   pip install --prefer-binary -r requirements.txt" -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path $DataDir)) {
    Write-Host "✗  Challenge data folder not found:" -ForegroundColor Red
    Write-Host "   $DataDir" -ForegroundColor Red
    Write-Host ""
    Write-Host "   If you cloned the repo, initialise the submodule with:" -ForegroundColor Yellow
    Write-Host "   git submodule update --init --recursive" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   Or provide a custom path:  .\seed_demo.ps1 -DataDir <path>" -ForegroundColor Yellow
    exit 1
}

Write-Host "  Data source : $DataDir" -ForegroundColor Gray
Write-Host "  Backend     : $backendDir" -ForegroundColor Gray
Write-Host ""

# ── Build argument list ───────────────────────────────────────────────────────

$seedArgs = @("seed.py", "--data-dir", $DataDir)
if ($Force) { $seedArgs += "--force" }

# ── Run seeder from backend directory ─────────────────────────────────────────

Push-Location $backendDir
try {
    & $venvPython @seedArgs
    if ($LASTEXITCODE -ne 0) {
        Write-Host ""
        Write-Host "✗  Seeder exited with code $LASTEXITCODE" -ForegroundColor Red
        exit $LASTEXITCODE
    }
} finally {
    Pop-Location
}

Write-Host ""
Write-Host "Done! Start the app with:  .\start.ps1" -ForegroundColor Green
Write-Host ""
