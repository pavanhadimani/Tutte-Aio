# TuteeAIO Network Server Startup Script (PowerShell)
# This script automatically configures and starts both backend and frontend servers

Write-Host "===========================================" -ForegroundColor Blue
Write-Host "     TuteeAIO Network Server Startup" -ForegroundColor Blue  
Write-Host "===========================================" -ForegroundColor Blue
Write-Host ""

# Step 1: Update frontend configuration
Write-Host "[1/4] Updating frontend configuration with current IP address..." -ForegroundColor Yellow
try {
    & "$PSScriptRoot\update_frontend_config.ps1"
    if ($LASTEXITCODE -ne 0) {
        throw "Configuration update failed"
    }
} catch {
    Write-Host "❌ Failed to update frontend configuration: $_" -ForegroundColor Red
    Write-Host "Press any key to exit..."
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

Write-Host ""

# Step 2: Start Django backend
Write-Host "[2/4] Starting Django backend server on network interface..." -ForegroundColor Yellow
try {
    $backendProcess = Start-Process -FilePath "cmd" -ArgumentList "/k", "cd /d `"$PSScriptRoot`" && python manage.py runserver 0.0.0.0:8000" -PassThru
    Write-Host "✅ Backend server starting (PID: $($backendProcess.Id))" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to start backend server: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Step 3: Wait for backend initialization  
Write-Host "[3/4] Waiting for backend to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Step 4: Start Vite frontend
Write-Host "[4/4] Starting Vite frontend server..." -ForegroundColor Yellow
try {
    $frontendProcess = Start-Process -FilePath "cmd" -ArgumentList "/k", "cd /d `"$PSScriptRoot\frontend`" && npm run dev" -PassThru
    Write-Host "✅ Frontend server starting (PID: $($frontendProcess.Id))" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to start frontend server: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "===========================================" -ForegroundColor Green
Write-Host "     Servers Started Successfully!" -ForegroundColor Green
Write-Host "===========================================" -ForegroundColor Green
Write-Host ""

# Get the current IP address for display
$ipOutput = ipconfig | Select-String "IPv4 Address" | Where-Object { $_ -notmatch "127.0.0.1" -and $_ -notmatch "169.254" }
if ($ipOutput) {
    $ipAddress = ($ipOutput[0] -split ":")[1].Trim()
    Write-Host "🌐 Network Access URLs:" -ForegroundColor Cyan
    Write-Host "   Backend API:  http://$ipAddress:8000" -ForegroundColor White
    Write-Host "   Frontend App: http://$ipAddress:5173" -ForegroundColor White
    Write-Host "   Local Access: http://localhost:5173" -ForegroundColor Gray
} else {
    Write-Host "🌐 Local Access URLs:" -ForegroundColor Cyan
    Write-Host "   Backend API:  http://localhost:8000" -ForegroundColor White
    Write-Host "   Frontend App: http://localhost:5173" -ForegroundColor White
}

Write-Host ""
Write-Host "📝 Notes:" -ForegroundColor Yellow
Write-Host "   • Both servers are running in separate windows" -ForegroundColor Gray
Write-Host "   • Frontend is configured to proxy API calls to backend" -ForegroundColor Gray
Write-Host "   • Servers are accessible from other devices on your network" -ForegroundColor Gray
Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Green
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
