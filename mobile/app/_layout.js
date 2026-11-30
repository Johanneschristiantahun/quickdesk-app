// mobile/app/_layout.js — Global Navigation Stack & Google Fonts Loader
import { useEffect } from "react";
import { Platform } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Inject Web Fonts (Plus Jakarta Sans & JetBrains Mono) for 1:1 Typography Parity with Website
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
