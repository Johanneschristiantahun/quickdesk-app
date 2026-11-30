// mobile/lib/api.js — Unified API Client Helper (Week 13 S49 Slide 27)
import { API_URL } from "../config";
import { getToken, clearSession } from "./session";

export async function apiRequest(path, options = {}) {
  const token = await getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers
    });
  } catch (e) {
    // Server tidak terjangkau (backend mati / IP salah / beda Wi-Fi)
    const err = new Error(`Tidak dapat terhubung ke server (${API_URL}).`);
    err.isNetworkError = true;
    throw err;
  }

  // Handle 401 Unauthorized (Slide 28: Clear session when unauthorized)
  if (response.status === 401) {
    const errorBody = await response.json().catch(() => ({}));
    if (token) {
      await clearSession();
    }
    // Login gagal -> pakai pesan server ("kata sandi salah"); selain itu sesi habis
    throw new Error(
      path.includes("/auth/") && errorBody.error
        ? errorBody.error
        : "Session expired. Please log in again."
    );
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `Request failed with status ${response.status}`);
  }

  return await response.json();
}
