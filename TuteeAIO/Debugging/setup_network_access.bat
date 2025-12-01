@echo off
echo.
echo 🌐 TuteeAIO Network Access Setup
echo ================================
echo.
echo 📡 Your IP Address: 192.168.0.137
echo 🔧 Backend Port: 8000
echo ⚛️  Frontend Port: 5173
echo.
echo 🔗 URLs for mobile access:
echo   Backend:  http://192.168.0.137:8000
echo   Frontend: http://192.168.0.137:5173
echo.

echo 🔥 Adding Windows Firewall rules...
echo (You may see "Access denied" - that's normal if not running as admin)

netsh advfirewall firewall delete rule name="TuteeAIO Django Backend" >nul 2>&1
netsh advfirewall firewall delete rule name="TuteeAIO React Frontend" >nul 2>&1

netsh advfirewall firewall add rule name="TuteeAIO Django Backend" dir=in action=allow protocol=TCP localport=8000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Django port 8000 firewall rule added
) else (
    echo ⚠️  Could not add Django firewall rule - may need admin rights
)

netsh advfirewall firewall add rule name="TuteeAIO React Frontend" dir=in action=allow protocol=TCP localport=5173 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ React port 5173 firewall rule added
) else (
    echo ⚠️  Could not add React firewall rule - may need admin rights
)

echo.
echo 🚀 Starting Django Backend on network interface...
start "Django Backend - Network" cmd /k "python manage.py runserver 0.0.0.0:8000"

timeout /t 3 /nobreak >nul

echo 🚀 Starting React Frontend on network interface...
start "React Frontend - Network" cmd /k "cd frontend && npm run dev -- --host 0.0.0.0 --port 5173"

echo.
echo ✅ Both servers are starting with network access!
echo.
echo 📱 On your phone:
echo    1. Connect to the same WiFi network
echo    2. Open browser and go to: http://192.168.0.137:5173
echo    3. The app will connect to backend at: http://192.168.0.137:8000
echo.
echo 🔍 To test backend directly: http://192.168.0.137:8000
echo.
echo Press any key to continue...
pause >nul
