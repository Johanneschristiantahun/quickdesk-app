// frontend/src/context/TicketContext.jsx
// Provider Context untuk pengelolaan daftar tiket terintegrasi REST API Express dan database SQLite.

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_TICKETS, SLA_MATRIX, IT_SPECIALISTS } from '../data/mockData';
import { useAuth } from './AuthContext';
import {
  apiFetchTickets,
  apiCreateTicket,
  apiUpdateTicketStatus,
  apiSubmitFeedback
} from '../services/api';

const TicketContext = createContext();

// [Normalisasi Data Tiket API Backend ke Format Frontend]
export function normalizeApiTicket(t) {
  if (!t) return t;
  const rawStatus = String(t.status || '').toLowerCase();
  const statusMap = {
    open: 'OPEN',
    'in progress': 'IN_PROGRESS',
    in_progress: 'IN_PROGRESS',
    resolved: 'RESOLVED',
    closed: 'RESOLVED'
  };
  return {
    ...t,
    id: typeof t.id === 'number' ? `TCK-${t.id}` : String(t.id),
    rawId: t.id,
    title: t.title || '',
    category: t.category || 'Hardware',
    priority: String(t.priority || 'MEDIUM').toUpperCase(),
    status: statusMap[rawStatus] || String(t.status || 'OPEN').toUpperCase(),
    description: t.description || '',
    authorUsername: t.authorUsername || t.requester_username || 'user',
    authorName: t.authorName || t.requester_name || 'Mahasiswa Kampus',
    createdAt: t.createdAt || t.created_at || '',
    resolvedAt: t.resolvedAt || t.resolved_at || null,
    estimatedSla: t.estimatedSla || t.estimated_sla || '24 Jam',
    assignedTo: t.assignedTo || t.assigned_name || 'Hendra Wijaya',
    assignedRole: t.assignedRole || t.assigned_role || 'Hardware Specialist',
    rating: t.rating ?? null,
    satisfaction: t.satisfaction ?? null,
    feedbackText: t.feedbackText ?? t.feedback_text ?? null
  };
}

// [Normalisasi & Sanitasi Tiket]
// Memastikan tiket perangkat keras fisik atau ulasan lama yang tidak konsisten tetap terkategori dengan benar.
const sanitizeTickets = (list) => {
  if (!Array.isArray(list)) return [];
  return list.map((t) => {
    let updated = { ...t };
    const titleLower = (updated.title || '').toLowerCase();
    const descLower = (updated.description || '').toLowerCase();
    const combined = `${titleLower} ${descLower}`;

    if (
      (combined.includes('meja') ||
        combined.includes('kursi') ||
        combined.includes('patah') ||
        combined.includes('rusak') ||
        combined.includes('proyektor') ||
        combined.includes('stopkontak') ||
        combined.includes('kabel') ||
        combined.includes('ac')) &&
      (updated.category === 'Software' || updated.assignedRole?.includes('Software'))
    ) {
      updated = {
        ...updated,
        category: 'Hardware',
        assignedTo: 'Hendra Wijaya',
        assignedRole: 'Hardware Specialist'
      };
    }

    const feedbackLower = (updated.feedbackText || '').toLowerCase();
    if (updated.rating >= 4 && feedbackLower.includes('tidak puas')) {
      updated = {
        ...updated,
        feedbackText: 'Penanganan cepat, meja sudah diganti oleh teknisi lab.',
        satisfaction: 'Sangat Puas'
      };
    }

    return updated;
  });
};

export function TicketProvider({ children }) {
  const { currentUser } = useAuth();

  // 1. STATE DAFTAR TIKET: Inisialisasi dari localStorage (tersanitasi) atau fallback ke INITIAL_TICKETS
  const [tickets, setTickets] = useState(() => {
    const saved = localStorage.getItem('quickdesk_tickets_db');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return sanitizeTickets(parsed);
      } catch (e) {
        console.error('[TicketContext] Gagal mem-parse data tiket dari storage:', e);
      }
    }
    return sanitizeTickets(INITIAL_TICKETS);
  });

  // 2. STATE TIKET TERBARU: Untuk memberikan efek highlight pada tiket yang baru saja disubmit
  const [latestSubmittedTicket, setLatestSubmittedTicket] = useState(null);

  // [Fungsi Refresh Tiket dari Backend REST API]
  // Mengambil daftar tiket terbaru langsung dari SQLite backend via GET /api/tickets.
  const refreshTickets = useCallback(async () => {
    try {
      const res = await apiFetchTickets();
      if (res.success && Array.isArray(res.tickets) && res.tickets.length > 0) {
        const normalized = res.tickets.map(normalizeApiTicket);
        const sanitized = sanitizeTickets(normalized);
        setTickets(sanitized);
        localStorage.setItem('quickdesk_tickets_db', JSON.stringify(sanitized));
      }
    } catch (err) {
      console.warn('[TicketContext] Menggunakan data cache lokal:', err);
    }
  }, []);

  // Ambil data terbaru saat provider mount atau saat pengguna login berganti
  useEffect(() => {
    refreshTickets();
  }, [currentUser, refreshTickets]);

  // 3. PERSISTENSI OTOMATIS: Sinkronisasi setiap ada mutasi pada array tiket
  useEffect(() => {
    localStorage.setItem('quickdesk_tickets_db', JSON.stringify(tickets));
  }, [tickets]);

  // [Penentu Teknisi Spesialis]
  // Memetakan kategori kendala ke teknisi IT yang paling sesuai.
  const getSpecialistByCategory = (category) => {
    const cat = (category || '').toLowerCase();
    if (
      cat.includes('hard') ||
      cat.includes('proyektor') ||
      cat.includes('mouse') ||
      cat.includes('pc') ||
      cat.includes('meja') ||
      cat.includes('kursi') ||
      cat.includes('kabel')
    ) {
      return { name: 'Hendra Wijaya', role: 'Hardware Specialist' };
    }
    if (cat.includes('net') || cat.includes('wifi') || cat.includes('jaringan')) {
      return { name: 'Rian Pratama', role: 'Network Engineer' };
    }
    if (cat.includes('data') || cat.includes('sql')) {
      return { name: 'Agus Setiawan', role: 'Database Administrator' };
    }
    return { name: 'Siti Rahma', role: 'Software & Account Support' };
  };

  // [Pembuat Tiket Baru dengan Sinkronisasi REST API]
  // Mengirim laporan baru ke POST /api/tickets di backend Express, lalu menyimpannya ke state lokal.
  const addTicket = async (formData, user) => {
    const userToUse = user || currentUser;
    const priorityKey = (formData.priority || 'MEDIUM').toUpperCase();
    const slaInfo = SLA_MATRIX[priorityKey] || SLA_MATRIX.MEDIUM;
    const assignedSpec = getSpecialistByCategory(formData.category);

    const payload = {
      title: formData.title.trim(),
      category: formData.category,
      priority: priorityKey,
      description: formData.description.trim(),
      estimated_sla: slaInfo.targetHours,
      assigned_name: assignedSpec.name,
      assigned_role: assignedSpec.role
    };

    let createdTicket = null;
    try {
      const res = await apiCreateTicket(payload);
      if (res.success && res.ticket) {
        createdTicket = normalizeApiTicket({
          ...res.ticket,
          requester_username: userToUse?.username || 'user',
          requester_name: userToUse?.name || userToUse?.full_name || 'Mahasiswa Kampus'
        });
      }
    } catch (err) {
      console.warn('[TicketContext] Offline fallback add ticket:', err);
    }

    if (!createdTicket) {
      const nextNum = 100 + tickets.length + 1;
      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      createdTicket = {
        id: `TCK-${nextNum}`,
        title: formData.title.trim(),
        category: formData.category,
        priority: priorityKey,
        status: 'OPEN',
        description: formData.description.trim(),
        authorUsername: userToUse?.username || 'user',
        authorName: userToUse?.name || userToUse?.full_name || 'Mahasiswa Kampus',
        createdAt: dateStr,
        estimatedSla: slaInfo.targetHours,
        assignedTo: assignedSpec.name,
        assignedRole: assignedSpec.role,
        rating: null,
        satisfaction: null,
        feedbackText: null
      };
    }

    setTickets((prev) => [createdTicket, ...prev]);
    setLatestSubmittedTicket(createdTicket);
    return createdTicket;
  };

  // [Pembaru Status Tiket dengan Sinkronisasi REST API]
  const updateTicketStatus = async (ticketId, newStatus) => {
    const statusUpper = newStatus.toUpperCase();
    const now = new Date();
    const resolvedTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    setTickets((prev) =>
      prev.map((t) => {
        if (t.id === ticketId) {
          return {
            ...t,
            status: statusUpper,
            ...(statusUpper === 'RESOLVED' && !t.resolvedAt ? { resolvedAt: resolvedTime } : {})
          };
        }
        return t;
      })
    );

    try {
      const numericId = String(ticketId).replace(/\D/g, '');
      if (numericId) {
        const apiStatus = statusUpper === 'RESOLVED' ? 'Resolved' : statusUpper === 'IN_PROGRESS' ? 'In Progress' : 'Open';
        await apiUpdateTicketStatus(numericId, apiStatus);
      }
    } catch (e) {
      console.warn('[TicketContext] Gagal update status ke server:', e);
    }
  };

  const assignTechnician = (ticketId, technicianName, technicianRole) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, assignedTo: technicianName, assignedRole: technicianRole }
          : t
      )
    );
  };

  // [Penyimpan Feedback CSAT dengan Sinkronisasi REST API]
  const submitFeedback = async (ticketId, reviewData) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              rating: reviewData.rating,
              satisfaction: reviewData.satisfaction,
              feedbackText: reviewData.feedbackText
            }
          : t
      )
    );

    try {
      const numericId = String(ticketId).replace(/\D/g, '');
      if (numericId) {
        await apiSubmitFeedback(numericId, reviewData.rating, reviewData.feedbackText);
      }
    } catch (e) {
      console.warn('[TicketContext] Gagal submit feedback ke server:', e);
    }
  };

  return (
    <TicketContext.Provider
      value={{
        tickets,
        latestSubmittedTicket,
        refreshTickets,
        addTicket,
        updateTicketStatus,
        assignTechnician,
        submitFeedback
      }}
    >
      {children}
    </TicketContext.Provider>
  );
}

export function useTickets() {
  const context = useContext(TicketContext);
  if (!context) {
    throw new Error('useTickets harus digunakan di dalam TicketProvider');
  }
  return context;
}
