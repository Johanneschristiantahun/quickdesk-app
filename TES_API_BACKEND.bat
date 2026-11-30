@echo off
title QuickDesk - Automated API Test Runner
color 0B
echo =========================================================================
echo       QUICKDESK AUTOMATED INTEGRATION & UNIT TEST RUNNER (10 TESTS)
echo =========================================================================
echo.
cd /d "%~dp0backend"
node test.js
echo.
echo Pengujian selesai.
pause
