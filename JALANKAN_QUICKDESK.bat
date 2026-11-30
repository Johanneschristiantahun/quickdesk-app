@echo off
title QuickDesk Kelompok 12 - IT Helpdesk Portal
color 0A
echo =========================================================================
echo               QUICKDESK - IT HELPDESK & SUPPORT PORTAL
echo            Mata Kuliah: Web and Mobile Application Development
echo                      Kelompok 12 (Semester 4)
echo =========================================================================
echo.

cd /d "%~dp0backend"

:: Cek apakah dependensi sudah terpasang, jika belum pasang otomatis
if not exist "%~dp0backend\node_modules" (
    echo [INFO] Dependensi backend belum terpasang.
    echo Mengunduh paket modul (npm install), mohon tunggu sebentar...
    echo.
    call npm install
    echo.
    echo Dependensi backend berhasil dipasang!
    echo =========================================================================
)

echo Sedang menyiapkan server backend & database SQLite...
echo Membuka aplikasi di browser (http://localhost:3000)...
start http://localhost:3000

echo.
echo Server QuickDesk sedang berjalan di: http://localhost:3000
echo Tekan CTRL + C untuk menghentikan server.
echo =========================================================================
echo.
node server.js
pause
