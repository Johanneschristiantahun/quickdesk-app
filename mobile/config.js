// mobile/config.js
// Konfigurasi alamat dasar backend API dengan deteksi otomatis IP LAN saat dijalankan di Expo Go.

import Constants from "expo-constants";
import { Platform } from "react-native";

const LAN_FALLBACK_URL = "http://192.168.0.109:3000";
const envUrl = process.env.EXPO_PUBLIC_API_URL || LAN_FALLBACK_URL;

// [Penentu URL Backend API]
// Memprioritaskan URL publik dari EXPO_PUBLIC_API_URL bila tersedia, atau mendeteksi IP host Metro bundler saat mode lokal.
const resolveApiUrl = () => {
  const configuredEnv = process.env.EXPO_PUBLIC_API_URL;
  if (configuredEnv && !configuredEnv.includes("localhost") && !configuredEnv.includes("127.0.0.1")) {
    return configuredEnv.replace(/\/+$/, "");
  }

  if (Platform.OS === "web") {
    return envUrl;
  }

  // Cek hostUri dari manifest Expo (Expo SDK 50+)
  const hostUri = Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost || Constants.manifest2?.extra?.expoGo?.debuggerHost;
  if (hostUri) {
    const laptopIp = hostUri.split(":")[0];
    if (laptopIp && laptopIp !== "localhost" && laptopIp !== "127.0.0.1") {
      return `http://${laptopIp}:3000`;
    }
  }

  // Jika envUrl berisi localhost saat berjalan di HP fisik, gunakan IP LAN Wi-Fi laptop
  if (envUrl.includes("localhost") || envUrl.includes("127.0.0.1")) {
    return LAN_FALLBACK_URL;
  }

  return envUrl;
};

export const API_URL = resolveApiUrl();
