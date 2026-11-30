#!/bin/bash
# JALANKAN_MAC.sh — QuickDesk 1-Click Launcher untuk macOS (Ivan - MacBook)

echo "=========================================================="
echo "   QuickDesk — IT Helpdesk Portal (Kelompok 12 - macOS)   "
echo "=========================================================="

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$DIR"

# 1. Cek dan Pasang Dependensi jika belum ada
if [ ! -d "backend/node_modules" ]; then
  echo "📦 Memasang dependensi Backend..."
  (cd backend && npm install)
fi

if [ ! -d "frontend/node_modules" ]; then
  echo "📦 Memasang dependensi Frontend Web..."
  (cd frontend && npm install)
fi

if [ ! -d "mobile/node_modules" ]; then
  echo "📦 Memasang dependensi Mobile Expo..."
  (cd mobile && npm install)
fi

# 2. Jalankan Backend Server di background
echo "🚀 Menyalakan Backend Server di http://localhost:3000..."
(cd backend && node server.js) &
BACKEND_PID=$!

sleep 2

# 3. Jalankan Expo Metro Bundler di foreground
echo "📱 Menyalakan Expo Mobile Bundler..."
echo "Scan QR Code di bawah dengan aplikasi Expo Go di HP kamu!"
(cd mobile && npx expo start)

# Bersihkan proses backend saat script ditutup
kill $BACKEND_PID 2>/dev/null
