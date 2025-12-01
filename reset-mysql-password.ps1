# MySQL Password Reset Script
# Right-click this file and select "Run with PowerShell as Administrator"

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "MySQL Root Password Reset Script" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop MySQL Service
Write-Host "Step 1: Stopping MySQL service..." -ForegroundColor Yellow
Stop-Service MySQL80 -Force
Start-Sleep -Seconds 2
Write-Host "✓ MySQL service stopped" -ForegroundColor Green
Write-Host ""

# Step 2: Create password reset file
Write-Host "Step 2: Creating password reset file..." -ForegroundColor Yellow
$newPassword = "root123"
$resetSQL = @"
ALTER USER 'root'@'localhost' IDENTIFIED BY '$newPassword';
FLUSH PRIVILEGES;
"@

$tempFile = "$env:TEMP\mysql-reset-init.txt"
$resetSQL | Out-File -FilePath $tempFile -Encoding ASCII -Force
Write-Host "✓ Reset file created: $tempFile" -ForegroundColor Green
Write-Host ""

# Step 3: Start MySQL with reset file
Write-Host "Step 3: Starting MySQL with reset file..." -ForegroundColor Yellow
Write-Host "This will take about 10 seconds..." -ForegroundColor Gray

$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe"

# Start MySQL in background with init file
$process = Start-Process -FilePath $mysqlPath -ArgumentList "--init-file=`"$tempFile`"" -PassThru -WindowStyle Hidden

# Wait for MySQL to initialize
Start-Sleep -Seconds 10

# Stop the process
Write-Host "✓ Password reset applied" -ForegroundColor Green
Stop-Process -Id $process.Id -Force
Start-Sleep -Seconds 2
Write-Host ""

# Step 4: Clean up
Write-Host "Step 4: Cleaning up..." -ForegroundColor Yellow
Remove-Item $tempFile -Force -ErrorAction SilentlyContinue
Write-Host "✓ Temp file removed" -ForegroundColor Green
Write-Host ""

# Step 5: Start MySQL service normally
Write-Host "Step 5: Starting MySQL service..." -ForegroundColor Yellow
Start-Service MySQL80
Start-Sleep -Seconds 3
$serviceStatus = Get-Service MySQL80
Write-Host "✓ MySQL service started: $($serviceStatus.Status)" -ForegroundColor Green
Write-Host ""

# Step 6: Test the new password
Write-Host "Step 6: Testing new password..." -ForegroundColor Yellow
$mysqlCli = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

try {
    $testResult = & $mysqlCli -u root -p$newPassword -e "SELECT 'SUCCESS!' as Status;" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Password reset successful!" -ForegroundColor Green
        Write-Host ""
        Write-Host "==================================" -ForegroundColor Cyan
        Write-Host "NEW ROOT PASSWORD: $newPassword" -ForegroundColor Yellow
        Write-Host "==================================" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor White
        Write-Host "1. Copy this password: $newPassword" -ForegroundColor Gray
        Write-Host "2. Return to VS Code" -ForegroundColor Gray
        Write-Host "3. Tell Copilot your new password" -ForegroundColor Gray
        Write-Host ""
        Write-Host "Press any key to exit..." -ForegroundColor Gray
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    }
    else {
        throw "Password test failed"
    }
}
catch {
    Write-Host "✗ Password test failed. Error: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "You may need to:" -ForegroundColor Yellow
    Write-Host "1. Manually reset password using MySQL Installer" -ForegroundColor Gray
    Write-Host "2. Or try running this script again" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Press any key to exit..." -ForegroundColor Gray
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}
