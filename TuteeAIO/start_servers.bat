@echo off
title TuteeAIO Production Network Server Startup
color 0A

echo.
echo ========================================
echo   TuteeAIO Production Network System
echo ========================================
echo.

cd /d "c:\Users\Gowrish\Desktop\My\Connect CITNC\TuteeAIO"

echo [INFO] Current Directory: %CD%
echo.

REM Get the current IP address
echo [INFO] Getting network IP address...
set LOCAL_IP=
for /f "tokens=2 delims=:" %%i in ('ipconfig ^| findstr /i "IPv4" ^| findstr "192.168."') do (
    for /f "tokens=1" %%j in ("%%i") do set LOCAL_IP=%%j
)

if "%LOCAL_IP%"=="" (
    for /f "tokens=2 delims=:" %%i in ('ipconfig ^| findstr /i "IPv4" ^| findstr "10\."') do (
        for /f "tokens=1" %%j in ("%%i") do set LOCAL_IP=%%j
    )
)

if "%LOCAL_IP%"=="" (
    echo [ERROR] Could not detect network IP address. Using localhost...
    set LOCAL_IP=localhost
) else (
    echo [INFO] Network IP Address: %LOCAL_IP%
)

echo.
echo [INFO] Updating API configuration for network access...

REM Create/Update .env.local for frontend
echo VITE_API_BASE_URL=http://%LOCAL_IP%:8000 > frontend\.env.local
echo VITE_APP_ENVIRONMENT=production >> frontend\.env.local
echo VITE_LOG_LEVEL=info >> frontend\.env.local

REM Update Vite config proxy target
powershell -Command "(Get-Content 'frontend\vite.config.js') -replace 'target: ''http://[^'']*''', 'target: ''http://%LOCAL_IP%:8000''' | Set-Content 'frontend\vite.config.js'"

echo [INFO] Configuration updated for IP: %LOCAL_IP%
echo.

echo [INFO] Checking frontend dependencies...
if not exist "frontend\node_modules" (
    echo [WARNING] Frontend dependencies not found. Installing...
    cd frontend
    npm install
    cd ..
    echo [INFO] Frontend dependencies installed
) else (
    echo [INFO] Frontend dependencies are installed
)

echo.

REM Check if MongoDB is running
echo [INFO] Checking MongoDB status...
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [INFO] ✓ MongoDB is running
) else (
    echo [WARNING] ⚠ MongoDB not detected. Starting MongoDB...
    start "MongoDB" cmd /k "mongod"
    timeout /t 2 /nobreak >nul
)

echo.
echo [INFO] Starting Django Backend Server for Network Access...
start "Django Backend" cmd /k "echo Django Backend Server - Network Access && echo Backend URL: http://%LOCAL_IP%:8000 && python manage.py runserver 0.0.0.0:8000"

echo [INFO] Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo [INFO] Starting React Frontend Server for Network Access...
start "React Frontend" cmd /k "cd frontend && echo React Frontend Server - Network Access && echo Frontend URL: http://%LOCAL_IP%:5173 && npx vite --host 0.0.0.0 --port 5173"

echo.
echo ========================================
echo      PRODUCTION SERVERS STARTED!
echo ========================================
echo.
echo 🌐 Network Access URLs (for all devices):
echo ========================================
echo Frontend:  http://%LOCAL_IP%:5173
echo Backend:   http://%LOCAL_IP%:8000
echo Admin:     http://%LOCAL_IP%:8000/admin/
echo API Docs:  http://%LOCAL_IP%:8000/
echo.
echo 📱 Mobile Access:
echo Use the URLs above on mobile devices connected to the same network
echo.
echo 🔧 API Configuration automatically updated for: %LOCAL_IP%
echo.
echo Press any key to close this window...
pause >nul
