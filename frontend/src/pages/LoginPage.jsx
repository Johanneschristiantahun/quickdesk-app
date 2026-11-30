import React, { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Server, AlertCircle, ArrowRight, Lock, User as UserIcon, Users, Sun, Moon } from 'lucide-react';
import '../styles/Form.css';

/**
 * ============================================================================
 * Komponen: LoginPage (Autentikasi Pengguna & Portal Masuk Sistem)
 * ----------------------------------------------------------------------------
 * Capstone Project: QuickDesk (Kelompok 12)
 *
 * Pembaruan:
 * - Menyediakan tombol demo cepat untuk seluruh anggota tim:
 *   Johannes, Aldrich, Ivan, Darren (semuanya sebagai USER / Mahasiswa)
 *   serta akun IT Support Admin.
 * ============================================================================
 */

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State untuk Mode Gelap (Dark Mode)
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return (
      localStorage.getItem('quickdesk_theme') === 'dark' ||
      document.documentElement.classList.contains('dark-mode')
    );
  });

  const toggleTheme = () => {
    const nextVal = !isDarkMode;
    setIsDarkMode(nextVal);
    if (nextVal) {
      document.documentElement.classList.add('dark-mode');
      localStorage.setItem('quickdesk_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark-mode');
      localStorage.setItem('quickdesk_theme', 'light');
    }
  };

  const { login, loginError, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTarget = location.state?.from?.pathname || '/dashboard';

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const success = await login(username, password);
    setIsSubmitting(false);

    if (success) {
      navigate(redirectTarget, { replace: true });
    }
  };

  /**
   * Helper Pengisian Cepat untuk Demo Presentasi
   */
  const fillDemoAccount = (demoUser, demoPass) => {
    setUsername(demoUser);
    setPassword(demoPass);
  };

  return (
    <main className="auth-page-container">
      <div className="auth-card">
        {/* Tombol Toggle Tema Cepat di Halaman Login */}
        <div className="auth-card-top-bar">
          <button
            type="button"
            onClick={toggleTheme}
            className="btn-theme-toggle"
            title={isDarkMode ? 'Ganti ke Mode Terang (Light Mode)' : 'Ganti ke Mode Gelap (Dark Mode)'}
            aria-label={isDarkMode ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
          >
            {isDarkMode ? <Sun size={15} color="#eab308" /> : <Moon size={15} color="#64748b" />}
          </button>
        </div>

        {/* Brand Header */}
        <div className="auth-header">
          <div className="auth-logo-badge">
            <Server size={22} strokeWidth={2.2} />
          </div>
          <h1 className="auth-title">QuickDesk Portal</h1>
          <p className="auth-subtitle">Sistem Manajemen Layanan &amp; Antrean Tiket IT</p>
        </div>

        {/* Notifikasi Jika Terjadi Kesalahan Kredensial */}
        {loginError && (
          <div className="alert-error" role="alert">
            <AlertCircle size={15} strokeWidth={2.2} className="alert-icon-svg" />
            <span>{loginError}</span>
          </div>
        )}

        {/* Form Input Login */}
        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label htmlFor="login-username" className="form-label">
              Username Pengguna
            </label>
            <div className="input-with-icon">
              <UserIcon size={15} className="input-leading-icon" />
              <input
                id="login-username"
                type="text"
                className="form-input has-leading-icon"
                placeholder="Masukkan ID / username akun"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Kata Sandi
            </label>
            <div className="input-with-icon">
              <Lock size={15} className="input-leading-icon" />
              <input
                id="login-password"
                type="password"
                className="form-input has-leading-icon"
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary-block">
            <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk ke Sistem'}</span>
            <ArrowRight size={15} strokeWidth={2} />
          </button>
        </form>

        {/* Informasi Akun Demo Tim (Semua Anggota sebagai USER) */}
        <div className="auth-footnote">
          <div className="footnote-header-row">
            <Users size={13} color="#475569" />
            <p className="footnote-title">Pilih Akun Tim untuk Demo Testing:</p>
          </div>

          <div className="demo-accounts-grid">
            <button
              type="button"
              onClick={() => fillDemoAccount('johannes', 'user123')}
              className="demo-btn"
            >
              Johannes (User)
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('aldrich', 'user123')}
              className="demo-btn"
            >
              Aldrich (User)
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('ivan', 'user123')}
              className="demo-btn"
            >
              Ivan (User)
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('darren', 'user123')}
              className="demo-btn"
            >
              Darren (User)
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('admin', 'admin123')}
              className="demo-btn admin-demo"
            >
              Admin IT Support
            </button>
          </div>
          <p className="demo-note">Kata sandi seluruh akun demo: <code>user123</code> (Admin: <code>admin123</code>)</p>
        </div>
      </div>
    </main>
  );
}
