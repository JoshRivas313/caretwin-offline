# CareTwin Offline — Frontend Startup
Write-Host "==> CareTwin Frontend Setup" -ForegroundColor Cyan

Set-Location "$PSScriptRoot\frontend"

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing Node.js dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host ""
Write-Host "==> Starting Next.js dev server at http://localhost:3000" -ForegroundColor Cyan
Write-Host ""

npm run dev
