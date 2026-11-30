@echo off
title QuickDesk - Automated API Test Runner
echo QuickDesk Automated Test Runner (10 Tests)
echo.
cd /d "%~dp0..\backend"
node test.js
echo.
pause
