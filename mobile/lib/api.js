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

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  // Handle 401 Unauthorized (Slide 28: Clear session when unauthorized)
  if (response.status === 401) {
    await clearSession();
    throw new Error("Session expired. Please log in again.");
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `Request failed with status ${response.status}`);
  }

  return await response.json();
}
