import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_TICKETS, SLA_MATRIX, IT_SPECIALISTS } from '../data/mockData';

/**
 * ============================================================================
 * Context: TicketContext (Manajemen State Tiket IT Helpdesk Secara Global)
 * ----------------------------------------------------------------------------
 * Capstone Project: QuickDesk (Kelompok 12)
 *
 * Fitur Tambahan Sesuai Feedback Dosen:
 * 1. Role-based IT Support Assignment (Otomatis & Manual oleh Admin)
 * 2. SLA Matrix (Estimasi Waktu Selesai berdasarkan Urgency)
 * 3. Feedback Kepuasan & Rating Bintang (⭐⭐⭐⭐⭐) untuk tiket yang Resolved
 * 4. Auto-Sanitization Data Fisik/Fasilitas (Hardware & Lab Support)
 * ============================================================================
 */

const TicketContext = createContext();

/**
 * Helper: Sanitasi & Normalisasi data tiket lama jika terdapat keluhan fisik
 * (meja, kursi, stopkontak, kabel, proyektor) yang sempat keliru terkategori Software
 */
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

    // Normalisasi Ulasan & Rating: sinkronkan jika ada rating tinggi (>= 4) dengan teks "Tidak puas"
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

  // 3. PERSISTENSI OTOMATIS: Sinkronisasi setiap ada mutasi pada array tiket
  useEffect(() => {
    localStorage.setItem('quickdesk_tickets_db', JSON.stringify(tickets));
  }, [tickets]);

  /**
   * Helper: Menentukan teknisi spesialis berdasarkan kategori kendala
   */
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

  /**
   * Fungsi Menambahkan Tiket Baru
   * @param {Object} formData - Objek isian form (title, category, priority, description)
   * @param {Object} currentUser - Objek data akun pelapor yang sedang login
   * @returns {Object} Tiket baru yang berhasil dibuat
   */
  const addTicket = (formData, currentUser) => {
    // Generate ID tiket berurutan (Contoh: TCK-107)
    const nextNum = 100 + tickets.length + 1;
    const newId = `TCK-${nextNum}`;

    // Format waktu pembuatan tiket (YYYY-MM-DD HH:mm)
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    // Tentukan estimasi SLA berdasarkan Urgency / Priority
    const priorityKey = (formData.priority || 'MEDIUM').toUpperCase();
    const slaInfo = SLA_MATRIX[priorityKey] || SLA_MATRIX.MEDIUM;

    // Alokasi awal teknisi spesialis berdasarkan kategori
    const assignedSpec = getSpecialistByCategory(formData.category);

    // Objek tiket lengkap
    const newTicket = {
      id: newId,
      title: formData.title.trim(),
      category: formData.category,
      priority: priorityKey,
      status: 'OPEN', // Tiket baru selalu berstatus OPEN secara default
      description: formData.description.trim(),
      authorUsername: currentUser?.username || 'user',
      authorName: currentUser?.name || 'Mahasiswa Kampus',
      createdAt: dateStr,
      estimatedSla: slaInfo.targetHours,
      assignedTo: assignedSpec.name,
      assignedRole: assignedSpec.role,
      rating: null,
      satisfaction: null,
      feedbackText: null
    };

    // Immutability: letakkan tiket baru di urutan paling atas array
    setTickets((prev) => [newTicket, ...prev]);
    setLatestSubmittedTicket(newTicket);
    return newTicket;
  };

  /**
   * Fungsi Memperbarui Status Tiket (Khusus IT Admin)
   * @param {string} ticketId - ID tiket (misal: TCK-101)
   * @param {string} newStatus - Status baru (OPEN / IN_PROGRESS / RESOLVED)
   */
  const updateTicketStatus = (ticketId, newStatus) => {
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
  };

  /**
   * Fungsi Menugaskan / Mengubah Teknisi IT Support (Role-based Assignment)
   * @param {string} ticketId
   * @param {string} technicianName
   * @param {string} technicianRole
   */
  const assignTechnician = (ticketId, technicianName, technicianRole) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, assignedTo: technicianName, assignedRole: technicianRole }
          : t
      )
    );
  };

  /**
   * Fungsi Submit Rating Bintang & Review Kepuasan Pengguna
   * @param {string} ticketId - ID tiket
   * @param {Object} reviewData - { rating: 1-5, satisfaction: string, feedbackText: string }
   */
  const submitFeedback = (ticketId, reviewData) => {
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
  };

  return (
    <TicketContext.Provider
      value={{
        tickets,
        latestSubmittedTicket,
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
