# PowerShell script to update frontend Vite config with current IPv4 address
# This script gets the current IPv4 address and updates the Vite proxy configuration

Write-Host "Updating Frontend Configuration with Current IPv4 Address..." -ForegroundColor Green

# Get the current IPv4 address from ipconfig
$ipOutput = ipconfig | Select-String "IPv4 Address" | Where-Object { $_ -notmatch "127.0.0.1" -and $_ -notmatch "169.254" }

if ($ipOutput) {
    # Extract the IPv4 address (take the first non-loopback, non-link-local address)
    $ipAddress = ($ipOutput[0] -split ":")[1].Trim()
    Write-Host "Found IPv4 Address: $ipAddress" -ForegroundColor Yellow
    
    # Define the frontend config file path
    $viteConfigPath = Join-Path $PSScriptRoot "frontend\vite.config.js"
    
    if (Test-Path $viteConfigPath) {
        # Read the current config file
        $configContent = Get-Content $viteConfigPath -Raw
        
        # Update the target URL with the new IP address
        $updatedContent = $configContent -replace "target: 'http://[^']+:8000'", "target: 'http://$ipAddress:8000'"
        
        # Write the updated content back to the file
        Set-Content $viteConfigPath $updatedContent -NoNewline
        
        Write-Host "✅ Updated Vite config successfully!" -ForegroundColor Green
        Write-Host "   Proxy target set to: http://$ipAddress:8000" -ForegroundColor Cyan
        
        # Also update the API config if needed
        $apiConfigPath = Join-Path $PSScriptRoot "frontend\src\config\api.js"
        if (Test-Path $apiConfigPath) {
            Write-Host "✅ API config will auto-detect the network IP when frontend runs" -ForegroundColor Green
        }
    } else {
        Write-Host "❌ Vite config file not found at: $viteConfigPath" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "❌ Could not find a valid IPv4 address from ipconfig" -ForegroundColor Red
    Write-Host "   Please check your network connection" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "🚀 Network Configuration Updated!" -ForegroundColor Green
Write-Host "   Backend will be accessible at: http://$ipAddress:8000" -ForegroundColor Cyan
Write-Host "   Frontend will be accessible at: http://$ipAddress:5173" -ForegroundColor Cyan
Write-Host ""
