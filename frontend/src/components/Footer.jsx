// frontend/src/components/Footer.jsx
// Komponen footer informasi aplikasi dan daftar anggota Kelompok 12.

import React from 'react';

// [Komponen Footer Halaman]
// Menampilkan identitas portal QuickDesk beserta nama seluruh pengembang Kelompok 12.
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-left">
          <p className="footer-brand">
            <strong>QuickDesk</strong> - Internal IT Helpdesk &amp; Support Portal
          </p>
          <p className="footer-course">
            Web &amp; Mobile Application Development · Kelompok 12 (Capstone Project 2026)
          </p>
        </div>
        <div className="footer-right">
          <p className="footer-team">
            Johannes Christian Tahun · Aldrich Taqi Marvel · Darren Christian Rapang · Ivan Pratama
          </p>
        </div>
      </div>
    </footer>
  );
}
