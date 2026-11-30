import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ============================================================================
 * Komponen: ProtectedRoute (Route Guard & Role-Based Access Control)
 * ----------------------------------------------------------------------------
 * Mahasiswa: Johannes Christian Tahun (01881250050) — Frontend UI & QA
 * Capstone Project: QuickDesk (Kelompok 12)
 *
 * Penjelasan Mekanika React & Konsep untuk Presentasi:
 * 1. Higher-Order Component / Wrapper Pattern:
 *    - Komponen ini membungkus halaman internal (seperti Dashboard, CreateTicket, MyTickets)
 *      untuk memvalidasi hak akses sebelum halaman tersebut diizinkan me-render.
 * 2. Autentikasi Check:
 *    - Jika pengguna belum login (isAuthenticated === false), komponen mengembalikan
 *      komponen <Navigate to="/login" replace /> sambil menyisipkan objek 'from: location'
 *      agar setelah login, pengguna otomatis dikembalikan ke halaman yang semula ingin dibuka.
 * 3. Otorisasi Berbasis Peran (RBAC - Role-Based Access Control):
 *    - Properti 'adminOnly': Memastikan rute hanya dapat dibuka oleh akun bertipe admin.
 *    - Properti 'userOnly': Memastikan rute tertentu (seperti buat tiket) hanya untuk user biasa.
 * ============================================================================
 */

export default function ProtectedRoute({ children, adminOnly = false, userOnly = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  // 1. Cek Autentikasi: Jika belum login, tendang ke layar login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Cek Role Admin: Jika rute butuh akses admin tapi user bukan admin
  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  // 3. Cek Role Pelapor/User: Jika rute khusus pelapor tapi yang akses adalah admin
  if (userOnly && isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  // 4. Jika lolos seluruh aturan proteksi, izinkan render komponen anak (children)
  return children;
}
