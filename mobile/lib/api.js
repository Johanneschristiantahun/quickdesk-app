// mobile/lib/api.js
// Helper HTTP terpadu untuk komunikasi aplikasi mobile dengan server REST API menggunakan token JWT.

import { API_URL } from "../config";
import { getToken, clearSession } from "./session";

// [Fungsi Permintaan API Terautentikasi]
// Menyisipkan header Bearer JWT secara otomatis, menangani error jaringan, dan membersihkan sesi saat respons 401.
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
    const err = new Error(`Tidak dapat terhubung ke server (${API_URL}).`);
    err.isNetworkError = true;
    throw err;
  }

  if (response.status === 401) {
    const errorBody = await response.json().catch(() => ({}));
    if (token) {
      await clearSession();
    }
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
