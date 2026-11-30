import React from 'react';

/**
 * ============================================================================
 * Komponen: Footer (Catatan Kaki Hak Cipta & Informasi Kelompok 12)
 * ----------------------------------------------------------------------------
 * Mahasiswa: Johannes Christian Tahun (01881250050) — Frontend UI & QA
 * Course: Web & Mobile Application Development (Semester 4, 2026)
 * ============================================================================
 */

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-left">
          <p className="footer-brand">
            <strong>QuickDesk</strong> — Internal IT Helpdesk &amp; Support Portal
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
