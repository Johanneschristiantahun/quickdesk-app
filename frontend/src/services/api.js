/**
 * ============================================================================
 * QuickDesk — Frontend REST API Service Client (Dual-Mode Architecture)
 * ----------------------------------------------------------------------------
 * Mahasiswa: Johannes Christian Tahun (01881250050)
 * Capstone Project: QuickDesk (Kelompok 12)
 *
 * Fitur:
 * 1. Mendukung VITE_API_URL untuk deployment production di Vercel (Render backend).
 * 2. Menyertakan header Authorization: Bearer <token> secara otomatis.
 * 3. Graceful fallback: Jika backend offline/unreachable, memicu fallback ke mockData.
 * ============================================================================
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getAuthHeader() {
  const token = localStorage.getItem('quickdesk_jwt_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * 1. Cek kesehatan koneksi backend API
 */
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

/**
 * 2. Login pengguna ke Backend API (JWT)
 */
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

/**
 * 3. Mengambil seluruh daftar tiket dari Backend API
 */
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

/**
 * 4. Membuat tiket baru di Backend API
 */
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

/**
 * 5. Update status tiket (Admin)
 */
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

/**
 * 6. Mengirim feedback dan rating bintang untuk tiket yang sudah Resolved
 */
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

/**
 * 7. AI Ticket Triage Assistant
 */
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
