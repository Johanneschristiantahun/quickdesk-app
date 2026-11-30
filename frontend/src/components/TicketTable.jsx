import React, { useState } from 'react';
import { 
  Search, 
  Inbox, 
  Calendar, 
  Clock, 
  Wrench, 
  Star
} from 'lucide-react';
import { TICKET_CATEGORIES } from '../data/mockData';

/**
 * ============================================================================
 * Komponen: TicketTable (Tabel Data Interaktif & Filter Multi-Kriteria)
 * ----------------------------------------------------------------------------
 * Capstone Project: QuickDesk (Kelompok 12)
 *
 * Refactoring v3.2:
 * 1. Zero Horizontal Scrollbar Layout (Tepat 8 Kolom, Tanpa Duplikasi Admin)
 * 2. Status Kolom Terpadu (Badge untuk User, Interactive Status Select untuk Admin)
 * 3. Format SLA Ringkas Sebaris dengan Tanggal
 * 4. Input Pencarian Bebas Squiggle (spellCheck={false})
 * ============================================================================
 */

// Pemetaan Label Human-Friendly untuk Enums
const STATUS_LABELS = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved'
};

const PRIORITY_LABELS = {
  URGENT: 'Urgent',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low'
};

/**
 * Helper: Memformat string SLA agar ringkas sebaris di dalam sel tabel
 */
const formatSlaDisplay = (sla) => {
  if (!sla) return '24 Jam';
  return sla.replace(/\s*\([^)]*\)/g, '').trim();
};

export default function TicketTable({ tickets, isAdmin = false, onStatusChange, onAssignTechnician }) {
  // State Filter Interaktif
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Logika Pemfilteran Multi-Kriteria
  const filteredTickets = tickets.filter((ticket) => {
    const matchStatus =
      filterStatus === 'ALL' || ticket.status === filterStatus;
    const matchCategory =
      filterCategory === 'ALL' || ticket.category === filterCategory;
    const matchPriority =
      filterPriority === 'ALL' || ticket.priority === filterPriority;
    const matchQuery =
      ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ticket.assignedTo && ticket.assignedTo.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchStatus && matchCategory && matchPriority && matchQuery;
  });

  return (
    <div className="ticket-table-container">
      {/* Toolbar Pencarian & Filter Multi-Kriteria */}
      <div className="table-toolbar">
        <div className="search-field-wrapper">
          <Search size={14} className="search-icon" />
          <input
            type="text"
            placeholder="Cari ID tiket, judul, pelapor, atau teknisi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
            aria-label="Cari tiket"
            spellCheck={false}
            autoComplete="off"
          />
        </div>

        <div className="filter-controls-group">
          {/* Filter Status */}
          <div className="select-wrapper">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
              aria-label="Filter Status"
            >
              <option value="ALL">Status: Semua</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>

          {/* Filter Kategori */}
          <div className="select-wrapper">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="filter-select"
              aria-label="Filter Kategori"
            >
              <option value="ALL">Kategori: Semua</option>
              {TICKET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Urgensi */}
          <div className="select-wrapper">
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="filter-select"
              aria-label="Filter Prioritas"
            >
              <option value="ALL">Urgensi: Semua</option>
              <option value="URGENT">Urgent</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Render Kondisional: Empty State jika data tidak ditemukan */}
      {filteredTickets.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-icon-wrap">
            <Inbox size={28} strokeWidth={1.7} />
          </div>
          <h3 className="empty-title">Tidak Ada Tiket Ditemukan</h3>
          <p className="empty-text">
            {searchQuery || filterStatus !== 'ALL' || filterCategory !== 'ALL' || filterPriority !== 'ALL'
              ? 'Tidak ada tiket yang cocok dengan parameter filter atau pencarian Anda.'
              : 'Belum ada tiket yang terdaftar dalam antrean sistem.'}
          </p>
        </div>
      ) : (
        /* Tabel Data Semantik Terpadu (Tepat 8 Kolom) */
        <div className="table-scroll-container">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col" style={{ width: '82px', paddingLeft: '16px' }}>ID</th>
                <th scope="col" style={{ minWidth: '260px' }}>Rincian Kendala &amp; Target SLA</th>
                <th scope="col" style={{ width: '105px' }}>Kategori</th>
                <th scope="col" style={{ width: '88px' }}>Urgensi</th>
                <th scope="col" style={{ width: '155px' }}>Pelapor</th>
                <th scope="col" style={{ width: '165px' }}>Teknisi Spesialis</th>
                <th scope="col" style={{ width: '95px' }}>Kepuasan</th>
                <th scope="col" style={{ width: '130px', paddingRight: '16px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket) => (
                <tr key={ticket.id} className="data-row">
                  {/* Kolom ID Tiket */}
                  <td className="cell-id" style={{ paddingLeft: '16px' }}>
                    <code className="ticket-id-code">{ticket.id}</code>
                  </td>

                  {/* Kolom Judul, Deskripsi & SLA */}
                  <td className="cell-details">
                    <span className="row-title">{ticket.title}</span>
                    <p className="row-desc">{ticket.description}</p>
                    <div className="row-meta">
                      <span className="meta-item">
                        <Calendar size={11} strokeWidth={2} />
                        <span>{ticket.createdAt}</span>
                      </span>
                      <span className="meta-item meta-sla">
                        <Clock size={11} strokeWidth={2} />
                        <span>SLA: {formatSlaDisplay(ticket.estimatedSla)}</span>
                      </span>
                    </div>
                  </td>

                  {/* Kolom Kategori Kendala */}
                  <td className="cell-category">
                    <span className="category-pill">{ticket.category}</span>
                  </td>

                  {/* Kolom Urgensi */}
                  <td className="cell-priority">
                    <span className={`badge-priority priority-${ticket.priority.toLowerCase()}`}>
                      {PRIORITY_LABELS[ticket.priority] || ticket.priority}
                    </span>
                  </td>

                  {/* Kolom Pelapor */}
                  <td className="cell-reporter">
                    <span className="reporter-name" title={ticket.authorName}>
                      {ticket.authorName}
                    </span>
                    <span className="reporter-dept">@{ticket.authorUsername}</span>
                  </td>

                  {/* Kolom Teknisi Spesialis (Role-based Assignment) */}
                  <td className="cell-technician">
                    <div className="tech-assigned-box">
                      <span className="tech-name" title={ticket.assignedTo || 'Belum Ditugaskan'}>
                        <Wrench size={12} className="tech-wrench-icon" />
                        <span>{ticket.assignedTo || 'Belum Ditugaskan'}</span>
                      </span>
                      {ticket.assignedRole && (
                        <span className="tech-role-pill" title={ticket.assignedRole}>
                          {ticket.assignedRole}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Kolom Kepuasan / Rating Bintang */}
                  <td className="cell-rating">
                    {ticket.rating ? (
                      <div className="table-stars-row" title={`${ticket.rating} Bintang: ${ticket.satisfaction}`}>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={11}
                            fill={s <= ticket.rating ? '#eab308' : 'none'}
                            color={s <= ticket.rating ? '#eab308' : '#cbd5e1'}
                          />
                        ))}
                      </div>
                    ) : (
                      <span className="unrated-text">
                        {ticket.status === 'RESOLVED' ? 'Menunggu Review' : '—'}
                      </span>
                    )}
                  </td>

                  {/* Kolom Status Terpadu (Pill Statis untuk User, Select Interaktif Semantik untuk Admin) */}
                  <td className="cell-status" style={{ paddingRight: '16px' }}>
                    {isAdmin ? (
                      <select
                        value={ticket.status}
                        onChange={(e) => onStatusChange(ticket.id, e.target.value)}
                        className={`status-action-select status-${ticket.status.toLowerCase().replace('_', '-')}`}
                        aria-label={`Ubah status ${ticket.id}`}
                      >
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                      </select>
                    ) : (
                      <span className={`badge-status status-${ticket.status.toLowerCase().replace('_', '-')}`}>
                        {STATUS_LABELS[ticket.status] || ticket.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
