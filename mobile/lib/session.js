// mobile/lib/session.js — Secure Session Token Storage (Week 13 S49 Slide 20-21)
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { normalizeUser } from "./normalize";

const TOKEN_KEY = "quickdesk_mobile_token";
const USER_KEY = "quickdesk_mobile_user";

export async function saveToken(token) {
  try {
    if (Platform.OS === "web") {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
  } catch (e) {
    console.warn("[Session] Failed to persist token:", e.message);
  }
}

export async function getToken() {
  try {
    if (Platform.OS === "web") {
      return localStorage.getItem(TOKEN_KEY);
    }
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (e) {
    return null;
  }
}

export async function saveUser(user) {
  try {
    const json = JSON.stringify(user);
    if (Platform.OS === "web") {
      localStorage.setItem(USER_KEY, json);
    } else {
      await SecureStore.setItemAsync(USER_KEY, json);
    }
  } catch (e) {
    console.warn("[Session] Failed to persist user:", e.message);
  }
}

export async function getUser() {
  try {
    const raw = Platform.OS === "web"
      ? localStorage.getItem(USER_KEY)
      : await SecureStore.getItemAsync(USER_KEY);
    return raw ? normalizeUser(JSON.parse(raw)) : null;
  } catch (e) {
    return null;
  }
}

export async function clearSession() {
  try {
    if (Platform.OS === "web") {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    }
  } catch (e) {
    console.warn("[Session] Failed to clear session:", e.message);
  }
}
