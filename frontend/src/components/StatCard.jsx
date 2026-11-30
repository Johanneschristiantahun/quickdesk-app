import React from 'react';

/**
 * ============================================================================
 * Komponen: StatCard (Kartu Metrik Kuantitatif Reusable)
 * ----------------------------------------------------------------------------
 * Mahasiswa: Johannes Christian Tahun (01881250050) — Frontend UI & QA
 * Capstone Project: QuickDesk (Kelompok 12)
 *
 * Penjelasan Mekanika React & Konsep untuk Presentasi:
 * 1. Reusable Component Pattern:
 *    - Komponen murni (pure presentation component) yang menerima data via props
 *      (title, value, unit, icon, subtitle) dan menampilkannya dalam format visual seragam.
 * 2. Accessibility (a11y):
 *    - Ikon grafis diberi atribut aria-hidden="true" agar screen reader
 *      hanya fokus membacakan judul dan angka statistik tanpa terdistraksi ikon.
 * ============================================================================
 */

export default function StatCard({ title, value, unit, icon, subtitle }) {
  return (
    <div className="stat-card">
      <div className="stat-card-inner">
        {/* Header Kartu: Judul Metrik & Ikon */}
        <div className="stat-card-header">
          <span className="stat-title">{title}</span>
          <div className="stat-icon-wrapper" aria-hidden="true">
            {icon}
          </div>
        </div>

        {/* Nilai Kuantitatif Angka Statistik */}
        <div className="stat-value-row">
          <span className="stat-value">
            {value}
            {unit && <span className="stat-unit">{unit}</span>}
          </span>
        </div>

        {/* Keterangan Tambahan / Subtitle */}
        {subtitle && <span className="stat-subtitle">{subtitle}</span>}
      </div>
    </div>
  );
}
