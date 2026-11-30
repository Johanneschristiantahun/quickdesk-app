@echo off
title QuickDesk Kelompok 12 - Mobile Client (Expo)
echo QuickDesk - Mobile Client Expo (Kelompok 12)
echo.

cd /d "%~dp0..\mobile"

:: Pasang dependensi mobile jika folder node_modules belum ada
if not exist "%~dp0..\mobile\node_modules" (
    echo Mengunduh paket modul Expo (npm install)...
    call npm install
)

echo Menjalankan Expo Web di http://localhost:8081
echo Tekan 'w' di terminal jika browser belum terbuka otomatis, atau 's' untuk mode Expo Go.
echo.
npx expo start --web
pause
