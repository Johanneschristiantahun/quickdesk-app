#!/bin/bash
# JALANKAN_MAC.sh - Launcher QuickDesk untuk macOS

echo "QuickDesk - IT Helpdesk Portal (Kelompok 12 - macOS)"

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
ROOT_DIR="$( cd "$SCRIPT_DIR/.." && pwd )"
cd "$ROOT_DIR"

# Pasang dependensi jika belum terpasang
if [ ! -d "backend/node_modules" ]; then
  echo "Memasang dependensi Backend..."
  (cd backend && npm install)
fi

if [ ! -d "frontend/node_modules" ]; then
  echo "Memasang dependensi Frontend Web..."
  (cd frontend && npm install)
fi

if [ ! -d "mobile/node_modules" ]; then
  echo "Memasang dependensi Mobile Expo..."
  (cd mobile && npm install)
fi

# Jalankan Backend Server di background
echo "Menjalankan Backend Server di http://localhost:3000..."
(cd backend && node server.js) &
BACKEND_PID=$!

sleep 2

# Jalankan Expo Metro Bundler di foreground
echo "Menjalankan Expo Mobile Bundler. Scan QR Code dengan aplikasi Expo Go di HP."
(cd mobile && npx expo start)

# Hentikan proses backend saat script ditutup
kill $BACKEND_PID 2>/dev/null
