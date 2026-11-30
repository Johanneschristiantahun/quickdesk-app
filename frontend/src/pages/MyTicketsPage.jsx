import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { 
  CheckCircle2, 
  PlusCircle, 
  Calendar, 
  ChevronRight, 
  Inbox, 
  Tag, 
  User as UserIcon,
  Clock,
  Star,
  Wrench,
  Send,
  X
} from 'lucide-react';
import '../styles/Dashboard.css';

/**
 * ============================================================================
 * Komponen: MyTicketsPage (Direktori Riwayat Tiket / Form Output)
 * ----------------------------------------------------------------------------
 * Mahasiswa: Johannes Christian Tahun (01881250050) — Frontend UI & QA
 * Capstone Project: QuickDesk (Kelompok 12)
 *
 * Pembaruan Sesuai Feedback Dosen:
 * 1. Timestamp Pengiriman & Estimasi Target Selesai (SLA)
 * 2. Penugasan IT Support Sesuai Spesialisasi (Role-based Assignment)
 * 3. Formulir Review & Rating Kepuasan Bintang (⭐⭐⭐⭐⭐) untuk tiket RESOLVED
 * ============================================================================
 */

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

export default function MyTicketsPage() {
  const { currentUser, isAdmin } = useAuth();
  const { tickets, latestSubmittedTicket, submitFeedback, updateTicketStatus } = useTickets();
  const location = useLocation();

  const successMessage = location.state?.successMessage;

  // State untuk form review bintang tiket yang sedang dipilih
  const [activeReviewId, setActiveReviewId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewSatisfaction, setReviewSatisfaction] = useState('Sangat Puas');
  const [reviewText, setReviewText] = useState('');

  // Filter tiket: Admin melihat semua riwayat, User melihat riwayat miliknya sendiri
  const visibleTickets = isAdmin
    ? tickets
    : tickets.filter((t) => t.authorUsername === currentUser?.username);

  /**
   * Buka Form Ulasan Tiket
   */
  const handleOpenReview = (ticket) => {
    setActiveReviewId(ticket.id);
    setReviewRating(ticket.rating || 5);
    setReviewSatisfaction(ticket.satisfaction || 'Sangat Puas');
    setReviewText(ticket.feedbackText || '');
  };

  /**
   * Submit Ulasan & Rating Bintang
   */
  const handleSaveReview = (e, ticketId) => {
    e.preventDefault();
    submitFeedback(ticketId, {
      rating: reviewRating,
      satisfaction: reviewSatisfaction,
      feedbackText: reviewText
    });
    setActiveReviewId(null);
  };

  return (
    <div className="output-page-container">
      {/* Semantic Breadcrumb Navigation */}
      <nav className="breadcrumb-nav" aria-label="Breadcrumb">
        <Link to="/dashboard">Dashboard</Link>
        <ChevronRight size={13} className="breadcrumb-divider" />
        <span className="breadcrumb-current">
          {isAdmin ? 'Seluruh Antrean Tiket' : 'Riwayat Tiket Saya'}
        </span>
      </nav>

      {/* Banner Notifikasi Sukses Pembuatan Tiket */}
      {successMessage && (
        <div className="alert-success-banner" role="status">
          <CheckCircle2 size={18} strokeWidth={2.2} className="success-icon-svg" />
          <div className="success-content">
            <strong className="success-title">Tiket Berhasil Diajukan</strong>
            <p className="success-desc">{successMessage}</p>
          </div>
        </div>
      )}

      {/* Header Halaman */}
      <div className="page-header-block">
        <div>
          <h1 className="page-heading">
            {isAdmin ? 'Direktori Seluruh Tiket Layanan' : 'Riwayat Pengajuan Tiket Kendala'}
          </h1>
          <p className="page-subheading">
            {isAdmin
              ? 'Arsip komprehensif seluruh tiket kendala yang diajukan oleh civitas akademika.'
              : 'Daftar tiket kendala yang telah Anda kirimkan ke tim operasional IT.'}
          </p>
        </div>

        {!isAdmin && (
          <Link to="/create-ticket" className="btn-action-primary">
            <PlusCircle size={15} strokeWidth={2} />
            <span>Ajukan Tiket Baru</span>
          </Link>
        )}
      </div>

      {/* Kondisi Jika Belum Ada Tiket (Empty State) */}
      {visibleTickets.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-icon-wrap">
            <Inbox size={28} strokeWidth={1.7} />
          </div>
          <h3 className="empty-title">Belum Ada Tiket Terdaftar</h3>
          <p className="empty-text">
            Anda belum memiliki riwayat pengajuan kendala. Silakan buat laporan kendala pertama Anda.
          </p>
          {!isAdmin && (
            <Link to="/create-ticket" className="btn-action-primary" style={{ marginTop: '16px' }}>
              <PlusCircle size={15} strokeWidth={2} />
              <span>Buka Formulir Tiket</span>
            </Link>
          )}
        </div>
      ) : (
        /* Daftar Kartu Tiket Terstruktur */
        <div className="ticket-cards-list">
          {visibleTickets.map((ticket) => {
            const isNewlyCreated = latestSubmittedTicket && latestSubmittedTicket.id === ticket.id;
            const isResolved = ticket.status === 'RESOLVED';
            const isReviewingThis = activeReviewId === ticket.id;

            return (
              <article
                key={ticket.id}
                className={`ticket-record-card ${isNewlyCreated ? 'record-new-highlight' : ''}`}
                aria-labelledby={`ticket-title-${ticket.id}`}
              >
                {/* Header Metadata Kartu Tiket */}
                <div className="record-header">
                  <div className="record-id-group">
                    <code className="record-id">{ticket.id}</code>
                    {isNewlyCreated && (
                      <span className="tag-new-entry">BARU DITAMBAHKAN</span>
                    )}
                    <span className="record-timestamp">
                      <Calendar size={12} strokeWidth={2} />
                      <span>{ticket.createdAt}</span>
                    </span>
                  </div>

                  <div className="record-badges">
                    <span className={`badge-priority priority-${ticket.priority.toLowerCase()}`}>
                      {PRIORITY_LABELS[ticket.priority] || ticket.priority}
                    </span>
                    {isAdmin ? (
                      <select
                        className={`status-action-select status-${ticket.status.toLowerCase().replace('_', '-')}`}
                        value={ticket.status}
                        onChange={(e) => updateTicketStatus(ticket.id, e.target.value)}
                        aria-label="Ubah Status Tiket"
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
                  </div>
                </div>

                {/* Judul Kendala */}
                <h2 id={`ticket-title-${ticket.id}`} className="record-title">
                  {ticket.title}
                </h2>

                {/* Uraian Deskripsi Teknis - Clean Body Text tanpa gray border nesting */}
                <p className="record-desc-text">{ticket.description}</p>

                {/* Metadata Strip Kategori, Pelapor, Teknisi, & SLA (Bottom Footer Row) */}
                <div className="record-info-grid">
                  <span className="record-info-item">
                    <Tag size={12} strokeWidth={2} />
                    <span>Kategori: <strong>{ticket.category}</strong></span>
                  </span>

                  <span className="record-info-item">
                    <UserIcon size={12} strokeWidth={2} />
                    <span>Pelapor: <strong>{ticket.authorName}</strong></span>
                  </span>

                  {/* Teknisi IT Support Spesialis */}
                  <span className="record-info-item">
                    <Wrench size={12} strokeWidth={2} className="tech-wrench-icon" />
                    <span>Teknisi: <strong>{ticket.assignedTo || 'Menunggu Alokasi'}</strong> {ticket.assignedRole ? `(${ticket.assignedRole})` : ''}</span>
                  </span>

                  {/* Estimasi Waktu Selesai (SLA) */}
                  <span className="record-info-item">
                    <Clock size={12} strokeWidth={2} color="#ea580c" />
                    <span>Target SLA: <strong>{ticket.estimatedSla || '24 Jam'}</strong></span>
                  </span>
                </div>

                {/* ========================================================== */}
                {/* FITUR FEEDBACK KEPUASAN & RATING BINTANG (FEEDBACK DOSEN) */}
                {/* ========================================================== */}
                {isResolved && (
                  <div className="ticket-feedback-container">
                    {/* Jika Sudah Pernah Dinilai */}
                    {ticket.rating && !isReviewingThis ? (
                      <div className="review-display-card">
                        <div className="review-display-header">
                          <div className="stars-row">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={14}
                                className={star <= ticket.rating ? 'star-filled' : 'star-empty'}
                                fill={star <= ticket.rating ? '#eab308' : 'none'}
                                color={star <= ticket.rating ? '#eab308' : '#cbd5e1'}
                              />
                            ))}
                            <span className="satisfaction-badge">{ticket.satisfaction}</span>
                          </div>
                          {!isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleOpenReview(ticket)}
                              className="btn-edit-review"
                            >
                              Ubah Ulasan
                            </button>
                          )}
                        </div>
                        {ticket.feedbackText && (
                          <p className="review-display-comment">
                            "{ticket.feedbackText}"
                          </p>
                        )}
                      </div>
                    ) : isReviewingThis ? (
                      /* Form Input Rating & Review */
                      <form onSubmit={(e) => handleSaveReview(e, ticket.id)} className="review-form-card">
                        <div className="review-form-header">
                          <span className="review-form-title">
                            <Star size={14} color="#eab308" fill="#eab308" />
                            <span>Beri Penilaian Pelayanan IT Helpdesk:</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveReviewId(null)}
                            className="btn-close-review"
                          >
                            <X size={14} />
                          </button>
                        </div>

                        {/* Interactive Star Selector */}
                        <div className="star-rating-selector">
                          <label className="rating-label">Tingkat Bintang:</label>
                          <div className="stars-buttons-group">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewRating(star)}
                                className="star-btn"
                                title={`${star} Bintang`}
                              >
                                <Star
                                  size={18}
                                  fill={star <= reviewRating ? '#eab308' : 'none'}
                                  color={star <= reviewRating ? '#eab308' : '#cbd5e1'}
                                />
                              </button>
                            ))}
                            <span className="rating-num-text">{reviewRating} / 5 Bintang</span>
                          </div>
                        </div>

                        {/* Status Kepuasan Dropdown */}
                        <div className="satisfaction-field">
                          <label htmlFor={`satisfaction-${ticket.id}`} className="rating-label">
                            Status Kepuasan:
                          </label>
                          <select
                            id={`satisfaction-${ticket.id}`}
                            value={reviewSatisfaction}
                            onChange={(e) => setReviewSatisfaction(e.target.value)}
                            className="satisfaction-select"
                          >
                            <option value="Sangat Puas">Sangat Puas (⭐⭐⭐⭐⭐)</option>
                            <option value="Puas">Puas (⭐⭐⭐⭐)</option>
                            <option value="Cukup">Cukup (⭐⭐⭐)</option>
                            <option value="Kurang Puas">Kurang Puas (⭐⭐ / ⭐)</option>
                          </select>
                        </div>

                        {/* Komentar Ulasan */}
                        <div className="satisfaction-field">
                          <label htmlFor={`comment-${ticket.id}`} className="rating-label">
                            Komentar &amp; Ulasan Pelayanan:
                          </label>
                          <textarea
                            id={`comment-${ticket.id}`}
                            rows={2}
                            placeholder="Tuliskan pengalaman atau masukan Anda terhadap respon teknisi..."
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            className="review-textarea"
                          />
                        </div>

                        <div className="review-action-row">
                          <button type="submit" className="btn-submit-review">
                            <Send size={13} />
                            <span>Kirim Ulasan</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveReviewId(null)}
                            className="btn-cancel-review"
                          >
                            Batal
                          </button>
                        </div>
                      </form>
                    ) : (
                      /* Tombol Munculkan Form Review */
                      !isAdmin && (
                        <div className="review-cta-row">
                          <button
                            type="button"
                            onClick={() => handleOpenReview(ticket)}
                            className="btn-open-review"
                          >
                            <Star size={13} color="#eab308" />
                            <span>Beri Ulasan &amp; Rating Pelayanan</span>
                          </button>
                          <span className="review-hint">
                            Kendala telah diselesaikan oleh teknisi pada {ticket.resolvedAt || 'hari ini'}.
                          </span>
                        </div>
                      )
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
