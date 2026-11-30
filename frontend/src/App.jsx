import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TicketProvider } from './context/TicketContext';

// Import Komponen Navigasi & Proteksi Rute
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Import Halaman (Pages)
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CreateTicketPage from './pages/CreateTicketPage';
import MyTicketsPage from './pages/MyTicketsPage';
import FAQPage from './pages/FAQPage';
import NotFoundPage from './pages/NotFoundPage';

import './styles/App.css';

/**
 * ============================================================================
 * Komponen: AppContent (Struktur Layout & Hirarki Routing SPA)
 * ----------------------------------------------------------------------------
 * Capstone Project: QuickDesk (Kelompok 12)
 * ============================================================================
 */
function AppContent() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="app-wrapper">
      {/* Tampilkan Navbar hanya jika pengguna sudah berhasil login */}
      {isAuthenticated && <Navbar />}

      {/* Konten Utama Aplikasi (Dinamis berdasarkan URL) */}
      <main className="app-main-content">
        <Routes>
          {/* Rute Publik: Login Pengguna */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rute Default: Otomatis alihkan root (/) ke /dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Rute Terproteksi: Dashboard Analitik & Antrean */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Rute Terproteksi: Formulir Buat Tiket (Khusus Mahasiswa/User) */}
          <Route
            path="/create-ticket"
            element={
              <ProtectedRoute userOnly>
                <CreateTicketPage />
              </ProtectedRoute>
            }
          />

          {/* Rute Terproteksi: Direktori Riwayat Tiket */}
          <Route
            path="/my-tickets"
            element={
              <ProtectedRoute>
                <MyTicketsPage />
              </ProtectedRoute>
            }
          />

          {/* Rute Terproteksi: Pusat Bantuan FAQ (Feedback Dosen Poin 6) */}
          <Route
            path="/faq"
            element={
              <ProtectedRoute>
                <FAQPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback Rute 404: Jika URL tidak cocok dengan daftar di atas */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}

/**
 * Entry Point Utama Komponen React
 */
export default function App() {
  return (
    <AuthProvider>
      <TicketProvider>
        <HashRouter>
          <AppContent />
        </HashRouter>
      </TicketProvider>
    </AuthProvider>
  );
}
