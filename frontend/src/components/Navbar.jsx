import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Server, 
  LayoutDashboard, 
  PlusCircle, 
  ListFilter, 
  ShieldCheck, 
  User, 
  LogOut,
  BookOpen,
  Sun,
  Moon
} from 'lucide-react';
import '../styles/Navbar.css';

/**
 * ============================================================================
 * Komponen: Navbar (Bilah Navigasi Utama Sistem QuickDesk)
 * ----------------------------------------------------------------------------
 * Capstone Project: QuickDesk (Kelompok 12)
 *
 * Pembaruan:
 * - Menambahkan tombol toggle Mode Gelap / Mode Terang (Dark/Light Mode)
 * - Persistensi tema ke localStorage dan class .dark-mode pada <html>
 * - Menampilkan profil pengguna & role pill
 * ============================================================================
 */

export default function Navbar() {
  const { currentUser, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  // State untuk Mode Gelap (Dark Mode)
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return (
      localStorage.getItem('quickdesk_theme') === 'dark' ||
      document.documentElement.classList.contains('dark-mode')
    );
  });

  // Sinkronisasi class .dark-mode pada documentElement & localStorage
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark-mode');
      localStorage.setItem('quickdesk_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark-mode');
      localStorage.setItem('quickdesk_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="site-header">
      <div className="header-container">
        {/* Brand Logo & Identitas Sistem */}
        <Link to="/dashboard" className="brand-logo" aria-label="QuickDesk Home">
          <span className="brand-icon">
            <Server size={18} strokeWidth={2.2} />
          </span>
          <div className="brand-text-block">
            <span className="brand-name">QuickDesk</span>
            <span className="brand-sub">IT Helpdesk Portal</span>
          </div>
        </Link>

        {/* Menu Navigasi Utama */}
        <nav className="main-nav" aria-label="Navigasi Utama">
          <ul className="nav-list">
            <li>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <LayoutDashboard size={15} strokeWidth={2} />
                <span>Dashboard</span>
              </NavLink>
            </li>

            {/* Menu Khusus Pengguna / Mahasiswa */}
            {!isAdmin && (
              <li>
                <NavLink
                  to="/create-ticket"
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                >
                  <PlusCircle size={15} strokeWidth={2} />
                  <span>Buat Tiket</span>
                </NavLink>
              </li>
            )}

            <li>
              <NavLink
                to="/my-tickets"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <ListFilter size={15} strokeWidth={2} />
                <span>{isAdmin ? 'Semua Tiket' : 'Tiket Saya'}</span>
              </NavLink>
            </li>

            {/* Menu Pusat Bantuan FAQ (Feedback Dosen Poin 6) */}
            <li>
              <NavLink
                to="/faq"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <BookOpen size={15} strokeWidth={2} />
                <span>Pusat Bantuan</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* Profil Pengguna Aktif & Tombol Logout */}
        <div className="user-profile-section">
          {/* Tombol Toggle Tema (Dark / Light Mode) */}
          <button
            type="button"
            onClick={toggleTheme}
            className="btn-theme-toggle"
            title={isDarkMode ? 'Ganti ke Mode Terang (Light Mode)' : 'Ganti ke Mode Gelap (Dark Mode)'}
            aria-label={isDarkMode ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
          >
            {isDarkMode ? (
              <Sun size={15} color="#eab308" />
            ) : (
              <Moon size={15} color="#475569" />
            )}
          </button>

          <div className="user-info">
            <span className="user-name">{currentUser?.name || currentUser?.username}</span>
            <div className={`role-pill ${isAdmin ? 'role-admin' : 'role-user'}`}>
              {isAdmin ? (
                <>
                  <ShieldCheck size={12} strokeWidth={2.2} />
                  <span>IT ADMIN</span>
                </>
              ) : (
                <>
                  <User size={12} strokeWidth={2.2} />
                  <span>MAHASISWA</span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="btn-logout"
            title="Keluar dari sesi akun"
          >
            <LogOut size={14} strokeWidth={2} />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
