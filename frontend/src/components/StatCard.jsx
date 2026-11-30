// frontend/src/components/StatCard.jsx
// Komponen kartu statistik ringkasan metrik operasional di halaman dashboard.

import React from 'react';

// [Komponen Kartu Statistik]
// Merender nilai metrik, label judul, satuan opsional, dan ikon dari Lucide secara seragam.
export default function StatCard({ title, value, unit, icon, subtitle }) {
  return (
    <div className="stat-card">
      <div className="stat-card-inner">
        <div className="stat-card-header">
          <span className="stat-title">{title}</span>
          <div className="stat-icon-wrapper" aria-hidden="true">
            {icon}
          </div>
        </div>

        <div className="stat-value-row">
          <span className="stat-value">
            {value}
            {unit && <span className="stat-unit">{unit}</span>}
          </span>
        </div>

        {subtitle && <span className="stat-subtitle">{subtitle}</span>}
      </div>
    </div>
  );
}
