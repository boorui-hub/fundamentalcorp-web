@echo off
rem One-click start for the IC project: PostgreSQL + Next.js (production)
rem Keeps running as long as this window stays open. Close the window to stop.
cd /d "%~dp0"

echo [1/2] Starting PostgreSQL (127.0.0.1:5432) ...
".runtime\postgres\pgsql\bin\pg_ctl.exe" -D ".runtime\postgres\data" -l ".runtime\postgres\server.log" -w start

echo [2/2] Starting Next.js at http://127.0.0.1:3100 ...
node node_modules\next\dist\bin\next start -H 127.0.0.1 -p 3100

echo.
echo Server stopped. Press any key to exit.
pause >nul
