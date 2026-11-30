@echo off
title QuickDesk Kelompok 12 - Mobile Client (Expo)
color 0E
echo =========================================================================
echo               QUICKDESK - IT HELPDESK MOBILE CLIENT (EXPO)
echo            Mata Kuliah: Web and Mobile Application Development
echo                      Kelompok 12 (Semester 4)
echo =========================================================================
echo.

cd /d "%~dp0mobile"

:: Cek apakah dependensi sudah terpasang, jika belum pasang otomatis
if not exist "%~dp0mobile\node_modules" (
    echo [INFO] Dependensi mobile belum terpasang.
    echo Mengunduh paket modul Expo (npm install), mohon tunggu sebentar...
    echo.
    call npm install
    echo.
    echo Dependensi mobile berhasil dipasang!
    echo =========================================================================
)

echo Menjalankan aplikasi mobile QuickDesk di browser (Expo Web)...
echo.
echo Tekan 'w' di terminal jika browser belum terbuka otomatis.
echo Tekan 's' untuk berpindah mode ke Expo Go QR code.
echo =========================================================================
echo.
npx expo start --web
pause
