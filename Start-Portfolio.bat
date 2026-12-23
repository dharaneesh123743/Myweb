@echo off
title Dharaneesh portfolio - http://localhost:3001
cd /d "%~dp0"
rem free port 3001 if the earlier copy of the site is still running
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /R /C:":3001 .*LISTENING"') do taskkill /F /T /PID %%p >nul 2>&1
echo Starting the portfolio on http://localhost:3001 ... keep this window open.
npm run dev -- -p 3001
pause
