@echo off
setlocal
title Vanessa - Coastal desk - Local trial
cd /d "%~dp0"
if not exist "src\app\coastal\page.tsx" cd /d "C:\workspace\VBstudio" || exit /b 1
if not exist "src\app\coastal\page.tsx" exit /b 1
set "WORKSPACE_DIR=%CD%\workspace-coastal-trial"
set "PORT=4386"
set "NEXT_TELEMETRY_DISABLED=1"
echo Starting the isolated Coastal desk. No records from the original installation are loaded.
if not exist "node_modules\tsx\dist\cli.mjs" (
 call npm.cmd ci
 if errorlevel 1 goto failed
)
if not exist "%WORKSPACE_DIR%\command-center.db" (
 call npm.cmd run setup:empty
 if errorlevel 1 goto failed
)
echo Keep this window open. Local address http://127.0.0.1:4386/coastal
start "" /min powershell.exe -NoProfile -Command "for ($i=0;$i -lt 120;$i++){try{$r=Invoke-WebRequest -UseBasicParsing -Uri http://127.0.0.1:4386/coastal -TimeoutSec 12; if($r.StatusCode -eq 200 -and $r.Content.Contains('coastal')){Start-Process http://127.0.0.1:4386/coastal;exit}}catch{};Start-Sleep 2}"
call npm.cmd run dev
if not errorlevel 1 exit /b 0
:failed
echo Preview stopped. Check the output above. The original installation is unchanged.
pause
