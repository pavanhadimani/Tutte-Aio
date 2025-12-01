@echo off
echo === Adding Windows Firewall Rules for TuteeAIO ===
echo This script must be run as Administrator
echo.

echo Adding firewall rule for Django backend (port 8000)...
netsh advfirewall firewall add rule name="TuteeAIO Django Backend" dir=in action=allow protocol=TCP localport=8000
if %errorlevel% equ 0 (
    echo ✓ Django backend firewall rule added successfully
) else (
    echo ✗ Failed to add Django backend firewall rule
)

echo.
echo Adding firewall rule for React frontend (port 5173)...
netsh advfirewall firewall add rule name="TuteeAIO React Frontend" dir=in action=allow protocol=TCP localport=5173
if %errorlevel% equ 0 (
    echo ✓ React frontend firewall rule added successfully
) else (
    echo ✗ Failed to add React frontend firewall rule
)

echo.
echo Firewall configuration complete!
echo Backend should now be accessible at: http://192.168.0.137:8000
echo Frontend should now be accessible at: http://192.168.0.137:5173
echo.
pause
