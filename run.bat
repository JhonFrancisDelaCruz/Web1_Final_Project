@echo off
setlocal
title Adili Local Website

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed or is not available in PATH.
  echo Install Node.js 18 or newer, then open this file again.
  pause
  exit /b 1
)

echo Starting Adili...
echo Opening http://127.0.0.1:3000 in your browser.
echo Press Ctrl+C in this window to stop the website.\nstart "" /b cmd /c "ping 127.0.0.1 -n 3 >nul & start http://127.0.0.1:3000"
echo.

call npm start
pause
