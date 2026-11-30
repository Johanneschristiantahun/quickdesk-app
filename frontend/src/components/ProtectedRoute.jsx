// frontend/src/components/ProtectedRoute.jsx
// Komponen pembungkus rute untuk membatasi akses halaman berdasarkan status login dan role.

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// [Penjaga Rute Terproteksi]
// Mengarahkan pengguna ke halaman login jika belum terautentikasi atau ke dashboard jika role tidak sesuai.
export default function ProtectedRoute({ children, adminOnly = false, userOnly = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  if (userOnly && isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
