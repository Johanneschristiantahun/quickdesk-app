// frontend/src/context/AuthContext.jsx
// Provider Context untuk mengelola status sesi autentikasi pengguna dan token lokal secara global.

import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_USERS } from '../data/mockData';
import { apiLogin } from '../services/api';

const AuthContext = createContext();

// [Provider Sesi Autentikasi]
// Menyimpan data pengguna aktif di localStorage dan menyediakan fungsi login/logout ke seluruh komponen.
export function AuthProvider({ children }) {
  // 1. STATE USER AKTIF: Mengambil data pengguna dari localStorage jika ada sesi sebelumnya
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('quickdesk_auth_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // 2. STATE ERROR: Menyimpan pesan kegagalan autentikasi untuk ditampilkan di UI
  const [loginError, setLoginError] = useState('');

  // 3. EFEK SINKRONISASI: Menjaga persistensi login pengguna di browser
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('quickdesk_auth_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('quickdesk_auth_user');
      localStorage.removeItem('quickdesk_token');
    }
  }, [currentUser]);

  // [Fungsi Login Dual-Mode]
  // Mencoba autentikasi ke server REST API terlebih dahulu, lalu fallback ke mockData lokal bila server tidak aktif.
  const login = async (username, password) => {
    setLoginError('');
    const trimmedUser = username.trim().toLowerCase();

    // 1. Coba verifikasi dengan Backend REST API (Online Mode)
    try {
      const apiRes = await apiLogin(trimmedUser, password);
      if (apiRes.success && apiRes.user) {
        setCurrentUser(apiRes.user);
        setLoginError('');
        return true;
      }
      if (!apiRes.offline && apiRes.error) {
        setLoginError(apiRes.error);
        return false;
      }
    } catch {
      // Backend offline, lanjutkan ke fallback lokal
    }

    // 2. Fallback Offline: Verifikasi dengan Mock Data lokal
    const matched = MOCK_USERS.find(
      (u) => u.username.toLowerCase() === trimmedUser && u.password === password
    );

    if (matched) {
      setCurrentUser(matched);
      localStorage.setItem('quickdesk_jwt_token', `demo-token-${matched.username}`);
      setLoginError('');
      return true;
    } else {
      setLoginError('Kredensial tidak valid. Silakan periksa kembali username dan kata sandi Anda.');
      return false;
    }
  };

  // [Fungsi Logout Pengguna]
  // Menghapus sesi login aktif dan token JWT dari memori browser.
  const logout = () => {
    setCurrentUser(null);
    setLoginError('');
    localStorage.removeItem('quickdesk_auth_user');
    localStorage.removeItem('quickdesk_token');
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        logout,
        loginError,
        setLoginError,
        isAuthenticated: !!currentUser, // Boolean: true jika ada user login
        isAdmin: currentUser?.role === 'admin' // Boolean: true jika perannya admin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom Hook: useAuth
 * Mempermudah komponen lain mengakses AuthContext secara bersih dan aman
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
}
