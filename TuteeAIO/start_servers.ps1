# TuteeAIO Production Network Server Startup Script
# Save this file as: start_servers.ps1
# Run with: .\start_servers.ps1

Write-Host "🚀 Starting TuteeAIO Production Network System..." -ForegroundColor Green
Write-Host "=" * 50 -ForegroundColor Yellow

# Check if we're in the correct directory
$currentDir = Get-Location
$projectDir = "c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO"

if ($currentDir.Path -ne $projectDir) {
    Write-Host "Navigating to project directory..." -ForegroundColor Yellow
    Set-Location $projectDir
}

Write-Host "📍 Current Directory: $(Get-Location)" -ForegroundColor Cyan

# Get the current IP address
Write-Host "🔍 Getting network IP address..." -ForegroundColor Yellow
try {
    # Try multiple methods to get the network IP
    $localIP = $null
    
    # Method 1: Wi-Fi interface
    $wifiIPs = Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi*" -ErrorAction SilentlyContinue | Where-Object {$_.IPAddress -like "192.168.*" -or $_.IPAddress -like "10.*" -or $_.IPAddress -like "172.*"}
    if ($wifiIPs) {
        $localIP = $wifiIPs[0].IPAddress
        Write-Host "✅ Found Wi-Fi IP: $localIP" -ForegroundColor Green
    }
    
    # Method 2: Ethernet interface
    if (-not $localIP) {
        $ethernetIPs = Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Ethernet*" -ErrorAction SilentlyContinue | Where-Object {$_.IPAddress -like "192.168.*" -or $_.IPAddress -like "10.*" -or $_.IPAddress -like "172.*"}
        if ($ethernetIPs) {
            $localIP = $ethernetIPs[0].IPAddress
            Write-Host "✅ Found Ethernet IP: $localIP" -ForegroundColor Green
        }
    }
    
    # Method 3: Any private network IP
    if (-not $localIP) {
        $allPrivateIPs = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object {
            $_.IPAddress -like "192.168.*" -or $_.IPAddress -like "10.*" -or ($_.IPAddress -like "172.*" -and $_.IPAddress -match "^172\.(1[6-9]|2[0-9]|3[0-1])\.")
        }
        if ($allPrivateIPs) {
            $localIP = $allPrivateIPs[0].IPAddress
            Write-Host "✅ Found private network IP: $localIP" -ForegroundColor Green
        }
    }
    
    # Fallback to localhost
    if (-not $localIP) {
        Write-Host "⚠️  Could not detect network IP address. Using localhost..." -ForegroundColor Red
        $localIP = "localhost"
    }
} catch {
    Write-Host "⚠️  Error detecting IP address: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Using localhost as fallback..." -ForegroundColor Yellow
    $localIP = "localhost"
}

# Update API configuration for network access
Write-Host "🔧 Updating API configuration for network access..." -ForegroundColor Yellow

# Create/Update .env.local for frontend
$envContent = @"
VITE_API_BASE_URL=http://$localIP`:8000
VITE_APP_ENVIRONMENT=production
VITE_LOG_LEVEL=info
"@
$envContent | Out-File -FilePath "frontend\.env.local" -Encoding UTF8 -NoNewline
Write-Host "✅ Frontend .env.local updated" -ForegroundColor Green

# Update Vite config proxy target
$viteConfigPath = "frontend\vite.config.js"
if (Test-Path $viteConfigPath) {
    $viteConfig = Get-Content $viteConfigPath -Raw
    $updatedConfig = $viteConfig -replace "target: 'http://[^']*'", "target: 'http://$localIP`:8000'"
    $updatedConfig | Set-Content $viteConfigPath -Encoding UTF8
    Write-Host "✅ Vite config updated for IP: $localIP" -ForegroundColor Green
}

Write-Host "✅ Configuration updated for IP: $localIP" -ForegroundColor Green
Write-Host ""

# Check if frontend dependencies are installed
Write-Host "🔍 Checking frontend dependencies..." -ForegroundColor Yellow
if (-not (Test-Path "frontend\node_modules")) {
    Write-Host "⚠️  Frontend dependencies not found. Installing..." -ForegroundColor Yellow
    cd frontend
    npm install
    cd ..
    Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✅ Frontend dependencies are installed" -ForegroundColor Green
}

# Function to check if a port is in use
function Test-Port {
    param([int]$Port)
    $connection = Test-NetConnection -ComputerName "localhost" -Port $Port -InformationLevel Quiet -WarningAction SilentlyContinue
    return $connection
}

# Check if MongoDB is running
Write-Host "🔍 Checking MongoDB..." -ForegroundColor Yellow
try {
    $mongoProcess = Get-Process -Name "mongod" -ErrorAction SilentlyContinue
    if ($mongoProcess) {
        Write-Host "✅ MongoDB is running (PID: $($mongoProcess.Id))" -ForegroundColor Green
    } else {
        Write-Host "⚠️  MongoDB not detected. Please start MongoDB first." -ForegroundColor Red
        Write-Host "   Command: mongod" -ForegroundColor Gray
    }
} catch {
    Write-Host "⚠️  Could not check MongoDB status" -ForegroundColor Red
}

# Check if ports are available
Write-Host "🔍 Checking ports..." -ForegroundColor Yellow

if (Test-Port -Port 8000) {
    Write-Host "⚠️  Port 8000 is already in use" -ForegroundColor Red
    $backend_port = 8001
    Write-Host "   Using port $backend_port for backend instead" -ForegroundColor Yellow
} else {
    $backend_port = 8000
    Write-Host "✅ Port 8000 is available" -ForegroundColor Green
}

if (Test-Port -Port 5173) {
    Write-Host "⚠️  Port 5173 is already in use" -ForegroundColor Red
    Write-Host "   Frontend will auto-select next available port" -ForegroundColor Yellow
} else {
    Write-Host "✅ Port 5173 is available" -ForegroundColor Green
}

Write-Host "`n🔧 Starting servers for network access..." -ForegroundColor Yellow
Write-Host "=" * 50 -ForegroundColor Yellow

# Start Django backend
Write-Host "🐍 Starting Django Backend for Network Access..." -ForegroundColor Blue
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "cd '$projectDir'; Write-Host '🐍 Django Backend Server - Network Access' -ForegroundColor Blue; Write-Host 'Backend URL: http://$localIP`:$backend_port' -ForegroundColor Yellow; python manage.py runserver 0.0.0.0:$backend_port"
) -WindowStyle Normal

# Wait for backend to start
Write-Host "⏳ Waiting for backend to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Start React frontend
Write-Host "⚛️  Starting React Frontend for Network Access..." -ForegroundColor Blue

# Verify that Vite is available
$viteCheck = cd "frontend"; npx vite --version 2>$null; cd ..
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error: Vite not found or not working properly" -ForegroundColor Red
    Write-Host "   Please ensure frontend dependencies are installed" -ForegroundColor Yellow
    Write-Host "   Run: cd frontend && npm install" -ForegroundColor Gray
} else {
    Write-Host "✅ Vite is ready" -ForegroundColor Green
}

Start-Process powershell -ArgumentList @(
    "-NoExit", 
    "-Command",
    "cd '$projectDir\frontend'; Write-Host '⚛️  React Frontend Server - Network Access' -ForegroundColor Blue; Write-Host 'Frontend URL: http://$localIP`:5173' -ForegroundColor Yellow; Write-Host 'Starting Vite dev server...' -ForegroundColor Gray; npx vite --host 0.0.0.0 --port 5173"
) -WindowStyle Normal

# Wait for frontend to start
Write-Host "⏳ Waiting for frontend to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

Write-Host "`n✅ Production Network Servers Started Successfully!" -ForegroundColor Green
Write-Host "=" * 50 -ForegroundColor Yellow

Write-Host "🌐 Network Access URLs (for all devices):" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   📱 Frontend:  http://$localIP`:5173" -ForegroundColor White
Write-Host "   🔧 Backend:   http://$localIP`:$backend_port" -ForegroundColor White
Write-Host "   👑 Admin:     http://$localIP`:$backend_port/admin/" -ForegroundColor White
Write-Host "   📖 API Docs:  http://$localIP`:$backend_port/" -ForegroundColor White

Write-Host "`n🔑 Important Endpoints:" -ForegroundColor Cyan
Write-Host "   📝 Register:     http://$localIP`:$backend_port/api/auth/register/" -ForegroundColor White
Write-Host "   📧 Verify Email: http://$localIP`:$backend_port/api/auth/verify-email/" -ForegroundColor White
Write-Host "   🔐 Login:        http://$localIP`:$backend_port/api/auth/login/" -ForegroundColor White
Write-Host "   📊 Dashboard:    http://$localIP`:$backend_port/api/dashboard/student/" -ForegroundColor White

Write-Host "`n📱 Mobile Access:" -ForegroundColor Cyan
Write-Host "   Use the URLs above on mobile devices connected to the same network" -ForegroundColor Gray

Write-Host "`n🔧 Configuration:" -ForegroundColor Cyan
Write-Host "   • API Configuration automatically updated for: $localIP" -ForegroundColor Gray
Write-Host "   • Frontend .env.local updated with network IP" -ForegroundColor Gray
Write-Host "   • Vite proxy target updated for network access" -ForegroundColor Gray

Write-Host "`n💡 Tips:" -ForegroundColor Cyan
Write-Host "   • Check Django console for email OTPs if SEND_REAL_EMAILS=false" -ForegroundColor Gray
Write-Host "   • Use Ctrl+C in server windows to stop servers" -ForegroundColor Gray
Write-Host "   • All devices on network can access using the URLs above" -ForegroundColor Gray

Write-Host "`n🎯 Production Network System Ready!" -ForegroundColor Green
Write-Host "Press any key to close this window..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
