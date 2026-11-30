// mobile/app/_layout.js
// Konfigurasi navigator stack Expo Router serta pemuat font Plus Jakarta Sans untuk web preview.

import { useEffect } from "react";
import { Platform } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Menambahkan Google Fonts saat aplikasi dibuka pada target browser web.
if (Platform.OS === "web" && typeof document !== "undefined") {
  const fontId = "quickdesk-google-fonts";
  if (!document.getElementById(fontId)) {
    const link = document.createElement("link");
    link.id = fontId;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap";
    document.head.appendChild(link);
  }
}

// [Root Navigator Aplikasi Mobile]
// Mendaftarkan seluruh layar Expo Router dalam pembungkus SafeAreaProvider.
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerShown: false // Custom Web Navbar is rendered inside screens for 1:1 parity
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="create-ticket" />
        <Stack.Screen name="my-tickets" />
        <Stack.Screen name="ticket/[id]" />
        <Stack.Screen name="faq" />
        <Stack.Screen name="login" />
      </Stack>
    </SafeAreaProvider>
  );
}
