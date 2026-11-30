// mobile/config.js — Central Configuration for QuickDesk Mobile Client
import Constants from "expo-constants";
import { Platform } from "react-native";

const envUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

const resolveApiUrl = () => {
  // 1. Pada Web Browser di Laptop, 'localhost' bekerja langsung
  if (Platform.OS === "web") {
    return envUrl;
  }

  // 2. Pada HP Fisik (Expo Go): 'localhost' mengarah ke HP itu sendiri.
  // Deteksi otomatis IP LAN laptop teman dari hostUri Expo Metro:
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
