// mobile/config.js
// Konfigurasi alamat dasar backend API dengan deteksi otomatis IP LAN saat dijalankan di Expo Go.

import Constants from "expo-constants";
import { Platform } from "react-native";

const envUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

// [Penentu URL Backend API]
// Mengembalikan alamat localhost di browser web, atau menggantinya dengan IP host Metro bundler saat berjalan di HP fisik.
const resolveApiUrl = () => {
  if (Platform.OS === "web") {
    return envUrl;
  }

  if (envUrl.includes("localhost") || envUrl.includes("127.0.0.1")) {
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
      const laptopIp = hostUri.split(":")[0];
      return `http://${laptopIp}:3000`;
    }
  }

  return envUrl;
};

export const API_URL = resolveApiUrl();
