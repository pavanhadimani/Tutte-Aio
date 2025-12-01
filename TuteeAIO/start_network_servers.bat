@echo off
echo ==========================================
echo     TuteeAIO Network Server Startup
echo ==========================================
echo.

echo [1/4] Updating frontend configuration with current IP address...
powershell -ExecutionPolicy Bypass -File "%~dp0update_frontend_config.ps1"

if %ERRORLEVEL% NEQ 0 (
    echo Failed to update frontend configuration!
    pause
    exit /b 1
)

echo.
echo [2/4] Starting Django backend server on network interface...
start "Django Backend" cmd /k "cd /d %~dp0 && python manage.py runserver 0.0.0.0:8000"

echo.
echo [3/4] Waiting for backend to initialize...
timeout /t 3 /nobreak >nul

echo.
echo [4/4] Starting Vite frontend server...
start "Vite Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ==========================================
echo     Servers Starting Successfully!
echo ==========================================
echo.
echo Backend: Running on all network interfaces (0.0.0.0:8000)
echo Frontend: Will run on port 5173 with network access
echo.
echo Both servers are starting in separate windows.
echo Close this window or press any key to continue...
echo.
pause
