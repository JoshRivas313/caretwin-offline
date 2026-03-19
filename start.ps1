# CareTwin Offline — Full Stack Launcher
Write-Host "" 
Write-Host "  ██████╗ █████╗ ██████╗ ███████╗████████╗██╗    ██╗██╗███╗   ██╗" -ForegroundColor Cyan
Write-Host " ██╔════╝██╔══██╗██╔══██╗██╔════╝╚══██╔══╝██║    ██║██║████╗  ██║" -ForegroundColor Cyan
Write-Host " ██║     ███████║██████╔╝█████╗     ██║   ██║ █╗ ██║██║██╔██╗ ██║" -ForegroundColor Cyan
Write-Host " ██║     ██╔══██║██╔══██╗██╔══╝     ██║   ██║███╗██║██║██║╚██╗██║" -ForegroundColor Cyan
Write-Host " ╚██████╗██║  ██║██║  ██║███████╗   ██║   ╚███╔███╔╝██║██║ ╚████║" -ForegroundColor Cyan
Write-Host "  ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝   ╚═╝    ╚══╝╚══╝ ╚═╝╚═╝  ╚═══╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Offline Smart Health Data Mapping — START Hack 2026" -ForegroundColor White
Write-Host ""

$backendJob = Start-Job -ScriptBlock {
    Set-Location $using:PSScriptRoot\backend
    if (-not (Test-Path "venv")) { python -m venv venv }
    & ".\venv\Scripts\Activate.ps1"
    pip install -r requirements.txt --quiet
    if (-not (Test-Path "uploads")) { New-Item -ItemType Directory -Path "uploads" | Out-Null }
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
}
Write-Host "[1] Backend starting on http://localhost:8000 (Job ID: $($backendJob.Id))" -ForegroundColor Green

Start-Sleep -Seconds 4

$frontendJob = Start-Job -ScriptBlock {
    Set-Location $using:PSScriptRoot\frontend
    if (-not (Test-Path "node_modules")) { npm install }
    npm run dev
}
Write-Host "[2] Frontend starting on http://localhost:3000 (Job ID: $($frontendJob.Id))" -ForegroundColor Green

Write-Host ""
Write-Host "Both services are starting. Open http://localhost:3000 in your browser." -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop tracking. Jobs will keep running in background." -ForegroundColor Yellow
Write-Host ""
Write-Host "To stop all services: Stop-Job $($backendJob.Id),$($frontendJob.Id)" -ForegroundColor Red
Write-Host ""

Receive-Job $backendJob -Wait
