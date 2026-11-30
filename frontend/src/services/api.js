// frontend/src/services/api.js
// Klien REST API untuk komunikasi frontend web dengan backend Express beserta fallback offline.

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// [Pembuat Header Autentikasi JWT]
// Mengambil token JWT tersimpan di localStorage untuk disisipkan ke header Authorization request.
function getAuthHeader() {
  const token = localStorage.getItem('quickdesk_jwt_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// [Pengecek Kesehatan Server Backend]
// Memastikan API backend aktif sebelum menjalankan permintaan utama.
export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) return { online: false };
    const data = await res.json();
    return { online: true, data };
  } catch (err) {
    return { online: false, error: err.message };
  }
}

// [Autentikasi Login API]
// Mengirim kredensial pengguna ke server backend dan menyimpan token JWT bila login berhasil.
export async function apiLogin(username, password) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (!res.ok) {
      return { success: false, error: data.error || 'Login gagal.' };
    }
    if (data.token) {
      localStorage.setItem('quickdesk_jwt_token', data.token);
    }
    return { success: true, user: data.user, token: data.token };
  } catch (err) {
    return { success: false, offline: true, error: err.message };
  }
}

// [Pengambil Daftar Tiket API]
// Mengambil daftar tiket dari server sesuai hak akses akun yang sedang masuk.
export async function apiFetchTickets() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/tickets`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      signal: AbortSignal.timeout(4000)
    });
    if (!res.ok) return { success: false };
    const data = await res.json();
    return { success: true, tickets: data };
  } catch (err) {
    return { success: false, offline: true, error: err.message };
  }
}

// [Pembuat Tiket Baru API]
// Mengirim data keluhan pengguna ke endpoint backend untuk disimpan di database SQLite.
export async function apiCreateTicket(ticketPayload) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify(ticketPayload)
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    return { success: true, ticket: data.ticket };
  } catch (err) {
    return { success: false, offline: true, error: err.message };
  }
}

// [Pembaru Status Tiket (Admin)]
// Mengubah status pengerjaan tiket di server khusus oleh IT Admin.
export async function apiUpdateTicketStatus(ticketId, status) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/tickets/${ticketId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    return { success: true, ticket: data.ticket };
  } catch (err) {
    return { success: false, offline: true, error: err.message };
  }
}

// [Pengirim Rating dan Ulasan CSAT]
// Menyimpan penilaian kepuasan pelapor setelah tiket berstatus Resolved.
export async function apiSubmitFeedback(ticketId, rating, feedbackText) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/tickets/${ticketId}/feedback`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ rating, feedbackText })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    return { success: true, ticket: data.ticket };
  } catch (err) {
    return { success: false, offline: true, error: err.message };
  }
}

// [Asisten Triase AI]
// Meminta backend mengklasifikasikan kategori, prioritas, dan langkah awal masalah lewat Gemini atau fallback lokal.
export async function apiAITriage(title, description) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/ai/triage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ title, description })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    return { success: true, triage: data };
  } catch (err) {
    return { success: false, offline: true, error: err.message };
  }
}
