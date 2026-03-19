# CareTwin Offline — Backend Startup
Write-Host "==> CareTwin Backend Setup" -ForegroundColor Cyan

Set-Location "$PSScriptRoot\backend"

if (-not (Test-Path "venv")) {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Yellow
    python -m venv venv
}

Write-Host "Activating virtual environment..." -ForegroundColor Yellow
& ".\venv\Scripts\Activate.ps1"

Write-Host "Installing dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt --quiet

if (-not (Test-Path "uploads")) {
    New-Item -ItemType Directory -Path "uploads" | Out-Null
    Write-Host "Created uploads/ directory" -ForegroundColor Green
}

Write-Host ""
Write-Host "==> Starting FastAPI server at http://localhost:8000" -ForegroundColor Cyan
Write-Host "==> API docs at http://localhost:8000/docs" -ForegroundColor Green
Write-Host ""

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
