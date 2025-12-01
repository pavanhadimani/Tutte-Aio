<#
  start-all.ps1

  Opens two PowerShell windows and starts the backend and frontend servers.

  Usage (PowerShell):
    ./start-all.ps1

  Behavior:
  - Uses $PSScriptRoot so the script can be placed in the repo root and run from anywhere.
  - Opens one new PowerShell window running `npm run dev` in the `backend` folder.
  - Opens another new PowerShell window running `npm start` in the `frontend` folder.
  - Windows are left open (-NoExit) so you can see logs and stop them manually (Ctrl+C).

  Note: This script is designed for Windows/PowerShell. If you want a cross-platform launcher,
  consider adding an npm script using the `concurrently` package.
#>

Set-StrictMode -Version Latest

function Start-ServerWindow {
    param(
        [Parameter(Mandatory=$true)] [string] $Folder,
        [Parameter(Mandatory=$true)] [string] $Command,
        [string] $WindowTitle = "Server"
    )

    if (-not (Test-Path $Folder)) {
        Write-Host "Folder not found: $Folder" -ForegroundColor Yellow
        return
    }

    # Build the command that the new PowerShell window will execute
    # Use -NoProfile to speed startup and -NoExit to keep the window open
    $escapedFolder = $Folder -replace '"','\"'
    $psCmd = "cd `"$escapedFolder`"; $Command"

    Write-Host "Starting: $Command in $Folder" -ForegroundColor Green

    Start-Process -FilePath "powershell.exe" -ArgumentList @('-NoExit','-NoProfile','-Command',$psCmd) -WindowStyle Normal
}

try {
    $root = Split-Path -Path $MyInvocation.MyCommand.Definition -Parent
    if (-not $root) { $root = Get-Location }

    $backendDir = Join-Path $root 'backend'
    $frontendDir = Join-Path $root 'frontend'

    # Backend: use dev script (nodemon) if available, otherwise start
    $backendPackage = Join-Path $backendDir 'package.json'
    $backendCmd = 'npm run dev'
    if (Test-Path $backendPackage) {
        $pkg = Get-Content $backendPackage -Raw | ConvertFrom-Json
        if (-not ($pkg.scripts.PSObject.Properties.Name -contains 'dev')) { $backendCmd = 'npm start' }
    }

    # Frontend: use npm start
    $frontendCmd = 'npm start'

    Start-ServerWindow -Folder $backendDir -Command $backendCmd -WindowTitle 'Backend'
    Start-ServerWindow -Folder $frontendDir -Command $frontendCmd -WindowTitle 'Frontend'

    Write-Host "Launched backend and frontend windows. Check the new windows for logs." -ForegroundColor Cyan
}
catch {
    Write-Host "Failed to start servers: $_" -ForegroundColor Red
    exit 1
}
