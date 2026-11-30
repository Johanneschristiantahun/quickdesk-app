import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FAQ_ITEMS, TICKET_CATEGORIES } from '../data/mockData';
import { 
  BookOpen, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  ChevronRight, 
  PlusCircle, 
  CheckCircle2, 
  HelpCircle,
  Wifi,
  Monitor,
  KeyRound,
  FileCode,
  Database,
  Inbox
} from 'lucide-react';
import '../styles/Dashboard.css';

/**
 * ============================================================================
 * Komponen: FAQPage (Pusat Bantuan & Solusi Mandiri - Feedback Dosen Poin 6)
 * ----------------------------------------------------------------------------
 * Capstone Project: QuickDesk (Kelompok 12)
 *
 * Fitur:
 * 1. Self-Service Troubleshooting Knowledge Base
 * 2. Live Search & Filter Kategori Kendala
 * 3. Accordion Interaktif Langkah Pemecahan Masalah
 * 4. Tombol Eskalasi Cepat ke Pembuatan Tiket
 * ============================================================================
 */

export default function FAQPage() {
  const { isAdmin } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [expandedFaqId, setExpandedFaqId] = useState('faq_1'); // Default buka FAQ pertama

  // Filter FAQ berdasarkan kata kunci dan kategori
  const filteredFaqs = FAQ_ITEMS.filter((item) => {
    const matchCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchQuery =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.steps.some((step) => step.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchCategory && matchQuery;
  });

  const toggleAccordion = (id) => {
    setExpandedFaqId((prev) => (prev === id ? null : id));
  };

  // Helper Ikon Kategori - Menggunakan currentColor agar bersih dan kohesif dengan tema
  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'Network':
        return <Wifi size={14} color="currentColor" />;
      case 'Hardware':
        return <Monitor size={14} color="currentColor" />;
      case 'Access & Account':
        return <KeyRound size={14} color="currentColor" />;
      case 'Software':
        return <FileCode size={14} color="currentColor" />;
      case 'Database':
        return <Database size={14} color="currentColor" />;
      default:
        return <HelpCircle size={14} color="currentColor" />;
    }
  };

  return (
    <div className="faq-page-container">
      {/* Semantic Breadcrumb */}
      <nav className="breadcrumb-nav" aria-label="Breadcrumb">
        <Link to="/dashboard">Dashboard</Link>
        <ChevronRight size={13} className="breadcrumb-divider" />
        <span className="breadcrumb-current">Pusat Bantuan (FAQ)</span>
      </nav>

      {/* Hero Header FAQ */}
      <div className="faq-hero-block">
        <span className="faq-hero-eyebrow">Knowledge Base IT Kampus</span>
        <h1 className="faq-hero-heading">Pusat Solusi Mandiri &amp; Bantuan Teknis</h1>
        <p className="faq-hero-subheading">
          Temukan panduan penanganan mandiri untuk kendala umum Wi-Fi, proyektor, akun SSO, dan software laboratorium sebelum mengajukan tiket ke teknisi.
        </p>

        {/* Search Bar Input */}
        <div className="faq-search-wrapper">
          <Search size={16} className="faq-search-icon" />
          <input
            type="text"
            className="faq-search-input"
            placeholder="Cari solusi kendala (contoh: Wi-Fi RTO, proyektor no signal, reset password)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Kategori Filter Tabs */}
      <div className="faq-category-tabs">
        <button
          type="button"
          onClick={() => setSelectedCategory('ALL')}
          className={`faq-cat-btn ${selectedCategory === 'ALL' ? 'active' : ''}`}
        >
          Semua Solusi ({FAQ_ITEMS.length})
        </button>
        {TICKET_CATEGORIES.map((cat) => {
          const count = FAQ_ITEMS.filter((f) => f.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`faq-cat-btn ${selectedCategory === cat ? 'active' : ''}`}
            >
              {getCategoryIcon(cat)}
              <span>{cat}</span>
              <span className="cat-count">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Accordion FAQ List */}
      <div className="faq-accordion-list">
        {filteredFaqs.length === 0 ? (
          <div className="empty-state-box">
            <HelpCircle size={32} color="#94a3b8" />
            <h3 className="empty-title">Solusi Tidak Ditemukan</h3>
            <p className="empty-text">
              {isAdmin
                ? `Tidak ada panduan yang cocok dengan kata kunci "${searchQuery}". Silakan periksa kembali kata kunci pencarian.`
                : `Tidak ada panduan yang cocok dengan kata kunci "${searchQuery}". Silakan ajukan tiket langsung ke tim IT Support kami.`}
            </p>
            {isAdmin ? (
              <Link to="/dashboard" className="btn-action-primary" style={{ marginTop: '14px' }}>
                <Inbox size={15} />
                <span>Kembali ke Dashboard Antrean</span>
              </Link>
            ) : (
              <Link to="/create-ticket" className="btn-action-primary" style={{ marginTop: '14px' }}>
                <PlusCircle size={15} />
                <span>Buat Tiket Kendala</span>
              </Link>
            )}
          </div>
        ) : (
          filteredFaqs.map((faq) => {
            const isExpanded = expandedFaqId === faq.id;

            return (
              <div
                key={faq.id}
                className={`faq-card-item ${isExpanded ? 'is-expanded' : ''}`}
              >
                {/* Header Pertanyaan (Clickable) */}
                <button
                  type="button"
                  onClick={() => toggleAccordion(faq.id)}
                  className="faq-question-btn"
                  aria-expanded={isExpanded}
                >
                  <div className="faq-question-left">
                    <span className="faq-cat-pill">
                      {getCategoryIcon(faq.category)}
                      <span>{faq.category}</span>
                    </span>
                    <span className="faq-question-text">{faq.question}</span>
                  </div>
                  <span className="faq-expand-icon">
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </span>
                </button>

                {/* Body Jawaban / Langkah Solusi */}
                {isExpanded && (
                  <div className="faq-answer-body">
                    <p className="faq-summary-note">{faq.summary}</p>
                    <div className="faq-steps-list">
                      <strong className="faq-steps-heading">Langkah-langkah Penanganan Mandiri:</strong>
                      <ol className="faq-ordered-steps">
                        {faq.steps.map((step, idx) => (
                          <li key={idx} className="faq-step-item">
                            <span className="step-num">{idx + 1}</span>
                            <span className="step-desc">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="faq-bottom-hint">
                      <CheckCircle2 size={13} color="#059669" />
                      {isAdmin ? (
                        <span className="faq-admin-hint">
                          Panduan referensi standar operasional untuk civitas akademika.
                        </span>
                      ) : (
                        <>
                          <span>Masih belum berhasil setelah mencoba langkah di atas?</span>
                          <Link to="/create-ticket" className="faq-action-link">
                            Eskalasikan ke Tiket IT
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Bottom CTA Card */}
      <div className="faq-bottom-cta">
        <div className="cta-content">
          <h3 className="cta-title">
            {isAdmin ? 'Kelola Antrean Tiket Masuk' : 'Kendala Anda Masih Belum Teratasi?'}
          </h3>
          <p className="cta-desc">
            {isAdmin
              ? 'Kembali ke daftar antrean untuk menindaklanjuti tiket yang belum terselesaikan melalui panduan mandiri.'
              : 'Tim teknisi IT Helpdesk siap membantu penanganan fisik ke ruangan kelas atau pemeriksaan jaringan laboratorium.'}
          </p>
        </div>
        {isAdmin ? (
          <Link to="/dashboard" className="btn-cta-ticket">
            <Inbox size={15} strokeWidth={2.2} />
            <span>Buka Antrean Tiket</span>
          </Link>
        ) : (
          <Link to="/create-ticket" className="btn-cta-ticket">
            <PlusCircle size={15} strokeWidth={2.2} />
            <span>Ajukan Tiket Penanganan</span>
          </Link>
        )}
      </div>
    </div>
  );
}
