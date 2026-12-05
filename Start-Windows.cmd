@echo off
setlocal
cd /d "%~dp0"
if not exist "index.html" goto missing
if not exist "dist\app.js" goto missing
start "" "%~dp0index.html"
exit /b 0
:missing
echo Impact Lab files are missing. Extract the complete ZIP first.
pause
exit /b 1
