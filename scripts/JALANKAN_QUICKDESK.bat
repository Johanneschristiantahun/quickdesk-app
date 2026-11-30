@echo off
title QuickDesk Kelompok 12 - IT Helpdesk Portal
echo QuickDesk - IT Helpdesk Portal (Kelompok 12)
echo.

cd /d "%~dp0..\backend"

:: Pasang dependensi backend jika folder node_modules belum ada
if not exist "%~dp0..\backend\node_modules" (
    echo Mengunduh paket modul backend (npm install)...
    call npm install
)

echo Menyiapkan server backend dan database SQLite...
echo Membuka aplikasi di http://localhost:3000
start http://localhost:3000

echo Server berjalan di http://localhost:3000 (Tekan CTRL + C untuk berhenti)
node server.js
pause
