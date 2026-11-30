@echo off
rem One-click launcher: PostgreSQL + Next.js, then open the default browser.
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-project.ps1"
if errorlevel 1 (
  echo.
  echo Startup failed. See the message above.
  pause >nul
)
