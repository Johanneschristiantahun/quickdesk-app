import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, SLA_MATRIX } from '../data/mockData';
import { 
  FilePlus, 
  AlertCircle, 
  ChevronRight, 
  Check, 
  Sparkles, 
  Lightbulb, 
  RotateCcw,
  Clock,
  HelpCircle,
  BookOpen
} from 'lucide-react';
import '../styles/Form.css';

/**
 * ============================================================================
 * Komponen: CreateTicketPage (Formulir Pengajuan Tiket Kendala IT)
 * ----------------------------------------------------------------------------
 * Mahasiswa: Johannes Christian Tahun (01881250050) — Frontend UI & QA
 * Capstone Project: QuickDesk (Kelompok 12)
 *
 * Pembaruan Directive 4.0:
 * 1. Deep Multi-Signal Intent & Translation Engine (analyzeTicketWithAI)
 * 2. Unified Smart AI Triage Panel (menggabungkan checkbox awam & kartu AI)
 * 3. Ringkasan Interpretasi Bahasa Teknis & Alokasi Spesialis Otomatis
 * 4. Perbaikan icon Reset & Desain Netral Card SLA
 * ============================================================================
 */

const PRIORITY_LABELS = {
  URGENT: 'Urgent',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low'
};

/**
 * Engine Analisis Semantik & Terjemahan Teknis Tiket (Multi-Signal NLP Classifier)
 * @param {string} title
 * @param {string} description
 * @returns {Object} Hasil interpretasi, kategori, urgensi, spesialis, dan SLA
 */
export const analyzeTicketWithAI = (title = '', description = '') => {
  const combined = `${title} ${description}`.toLowerCase();

  // 1. Kategori & Basis Pengetahuan Kata Kunci (Keywords Lexicon)
  const categoryRules = [
    {
      category: 'Hardware',
      specialist: 'Hendra Wijaya (Hardware Specialist)',
      keywords: [
        'proyektor', 'projector', 'hdmi', 'vga', 'layar', 'monitor', 'pc', 'komputer',
        'laptop', 'keyboard', 'mouse', 'printer', 'scanner', 'kabel', 'listrik',
        'stopkontak', 'colokan', 'mati total', 'meja', 'kursi', 'patah', 'rusak',
        'pecah', 'ac', 'lampu', 'suara', 'speaker', 'mic', 'audio', 'gedung', 'ruang',
        'lab', 'freeze', 'bluescreen', 'bsod', 'booting', 'bios', 'ram', 'harddisk',
        'ssd', 'overheat', 'panas'
      ],
      defaultAction: 'Periksa kelistrikan/kabel fisik display dan jadwalkan inspeksi teknisi perangkat keras ke ruangan.'
    },
    {
      category: 'Network',
      specialist: 'Rian Pratama (Network Engineer)',
      keywords: [
        'wifi', 'wi-fi', 'internet', 'jaringan', 'rto', 'request timeout', 'lambat',
        'lemot', 'putus', 'disconnect', 'no internet', 'ssid', 'campus_secure', 'lan',
        'ethernet', 'router', 'switch', 'access point', 'ap', 'ip address', 'dhcp',
        'dns', 'vpn', 'ping', 'packet loss', 'sinyal', 'koneksi'
      ],
      defaultAction: 'Coba lakukan Forget Network pada SSID "Campus_Secure" lalu periksa alokasi IP DHCP di pengaturan perangkat.'
    },
    {
      category: 'Access & Account',
      specialist: 'Siti Rahma (Software & Account Support)',
      keywords: [
        'login', 'masuk', 'password', 'kata sandi', 'sandi', 'lupa', 'reset', 'akun',
        'sso', 'portal', 'nim', 'email', 'otp', '2fa', 'terkunci', 'locked', 'akses',
        'izin', 'permission', 'unauthorized', 'forbidden', 'autentikasi', 'krs', 'sia'
      ],
      defaultAction: 'Gunakan fitur pemulihan kata sandi portal SSO atau siapkan KTM/NIM untuk verifikasi akun oleh admin.'
    },
    {
      category: 'Database',
      specialist: 'Agus Setiawan (Database Administrator)',
      keywords: [
        'database', 'db', 'sql', 'mysql', 'postgres', 'postgresql', 'mongodb', 'oracle',
        'query', 'tabel', 'data hilang', 'corrupt', 'backup', 'restore', 'connection pool',
        'deadlock', 'timeout database', 'port 5432', 'port 3306', 'server data', 'sinkronisasi'
      ],
      defaultAction: 'Periksa active connection pool database dan terminasi transaksi query yang mengalami deadlock.'
    },
    {
      category: 'Software',
      specialist: 'Siti Rahma (Software & Account Support)',
      keywords: [
        'software', 'aplikasi', 'app', 'install', 'instalasi', 'lisensi', 'license',
        'matlab', 'spss', 'vscode', 'python', 'java', 'android studio', 'office',
        'word', 'excel', 'windows', 'macos', 'linux', 'update', 'bug', 'error',
        'crash', 'force close', 'tidak bisa dibuka', 'plugin', 'browser', 'chrome',
        'zoom', 'teams'
      ],
      defaultAction: 'Pastikan koneksi VPN lisensi kampus aktif dan jalankan utilitas pembaruan pada aplikasi terkait.'
    }
  ];

  // 2. Evaluasi Skor Kategori Terbaik Berdasarkan Kemunculan Kata Kunci
  let bestCategory = 'Hardware';
  let bestScore = 0;
  let bestMatchedKeywords = [];
  let bestSpecialist = 'Hendra Wijaya (Hardware Specialist)';
  let bestAction = categoryRules[0].defaultAction;

  for (const rule of categoryRules) {
    const matched = rule.keywords.filter((kw) => combined.includes(kw));
    if (matched.length > bestScore) {
      bestScore = matched.length;
      bestCategory = rule.category;
      bestMatchedKeywords = matched;
      bestSpecialist = rule.specialist;
      bestAction = rule.defaultAction;
    }
  }

  // Fallback jika tidak ada kata kunci spesifik
  if (bestScore === 0) {
    bestCategory = 'Hardware';
    bestSpecialist = 'Hendra Wijaya (Hardware Specialist)';
    bestMatchedKeywords = ['perangkat umum'];
  }

  // 3. Deteksi Tingkat Urgensi Berdasarkan Konteks Dampak
  const urgentKeywords = [
    'jatuh', 'terjatuh', 'luka', 'bahaya', 'terbakar', 'asap', 'konslet', 'ujian',
    'uts', 'uas', 'sidang', 'praktikum sedang berlangsung', 'seluruh kampus',
    'semua pc', 'satu gedung', 'server down', 'mati total', 'kernel panic', 'deadlock'
  ];
  const highKeywords = [
    'dosen', 'kelas dimulai', 'presentasi', 'tidak bisa kuliah', 'rto', 'packet loss',
    'tidak bisa login', 'terkunci', 'error 500', 'timeout', 'patah', 'pecah'
  ];
  const lowKeywords = [
    'tanya', 'cara', 'request', 'permintaan', 'besok', 'minggu depan', 'saran',
    'instalasi baru', 'pembaruan'
  ];

  const matchedUrgent = urgentKeywords.filter((kw) => combined.includes(kw));
  const matchedHigh = highKeywords.filter((kw) => combined.includes(kw));
  const matchedLow = lowKeywords.filter((kw) => combined.includes(kw));

  let detectedPriority = 'MEDIUM';
  let urgencyReason = '';

  if (matchedUrgent.length > 0) {
    detectedPriority = 'URGENT';
    urgencyReason = `terdeteksi indikator keselamatan/kegagalan massal atau kegiatan krusial ('${matchedUrgent.slice(0, 3).join("', '")}')`;
  } else if (matchedHigh.length > 0) {
    detectedPriority = 'HIGH';
    urgencyReason = `terdeteksi gangguan pada kegiatan perkuliahan/layanan aktif ('${matchedHigh.slice(0, 3).join("', '")}')`;
  } else if (matchedLow.length > 0) {
    detectedPriority = 'LOW';
    urgencyReason = `permohonan bersifat panduan/terencana ('${matchedLow.slice(0, 3).join("', '")}')`;
  } else {
    urgencyReason = 'insiden operasional reguler tanpa eskalasi kritis langsung';
  }

  const slaInfo = SLA_MATRIX[detectedPriority] || SLA_MATRIX.MEDIUM;
  const slaTarget = slaInfo.targetHours;

  // 4. Bangun Sintesis Interpretasi Keluhan (Bahasa Teknis)
  const kwListStr = bestMatchedKeywords.slice(0, 4).map((k) => `'${k}'`).join(', ');
  const interpretation = `Terdeteksi kata kunci domain ${bestCategory} (${kwListStr}) — ${urgencyReason}. Dialokasikan ke spesialis terkait dengan target penanganan ${slaTarget}.`;

  return {
    category: bestCategory,
    priority: detectedPriority,
    specialist: bestSpecialist,
    slaTarget,
    interpretation,
    suggestedAction: bestAction,
    matchedKeywords: bestMatchedKeywords
  };
};

export default function CreateTicketPage() {
  const { currentUser } = useAuth();
  const { addTicket } = useTickets();
  const navigate = useNavigate();

  // 1. STATE FORM: Menampung seluruh nilai isian formulir tiket
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    priority: 'MEDIUM',
    description: ''
  });

  // 2. STATE VALIDASI & SUBMISI
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 3. STATE AI TRIAGE LIFECYCLE
  const [aiState, setAiState] = useState('EMPTY'); // 'EMPTY' | 'LOADING' | 'SUCCESS'
  const [aiResult, setAiResult] = useState(null);
  const [aiPromptEmpty, setAiPromptEmpty] = useState(false);

  // 4. STATE OPSIONAL: Opsi "Saya tidak tahu harus minta ke siapa" (Mode Asistensi Penuh)
  const [isUnsureCategory, setIsUnsureCategory] = useState(false);

  /**
   * Handler Perubahan Input Form
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: ''
      }));
    }

    if (aiPromptEmpty && (value.trim().length > 0)) {
      setAiPromptEmpty(false);
    }
  };

  /**
   * Re-analisis Otomatis via useEffect saat mode 'Saya Bingung' aktif
   */
  useEffect(() => {
    if (isUnsureCategory) {
      const hasContent = formData.title.trim().length >= 3 || formData.description.trim().length >= 4;
      if (hasContent) {
        setAiPromptEmpty(false);
        const analysis = analyzeTicketWithAI(formData.title, formData.description);
        setAiResult(analysis);
        setFormData((prev) => ({
          ...prev,
          category: analysis.category,
          priority: analysis.priority
        }));
        setAiState('SUCCESS');
      }
    }
  }, [formData.title, formData.description, isUnsureCategory]);

  /**
   * Handler Toggle Opsi "Saya Bingung / Tidak Tahu Divisi Mana"
   */
  const handleToggleUnsure = () => {
    const nextVal = !isUnsureCategory;
    setIsUnsureCategory(nextVal);

    if (nextVal) {
      const hasContent = formData.title.trim().length >= 3 || formData.description.trim().length >= 4;
      if (hasContent) {
        setAiPromptEmpty(false);
        const analysis = analyzeTicketWithAI(formData.title, formData.description);
        setAiResult(analysis);
        setFormData((prev) => ({
          ...prev,
          category: analysis.category,
          priority: analysis.priority
        }));
        setAiState('SUCCESS');
      } else {
        setAiPromptEmpty(true);
      }
    }
  };

  /**
   * Handler Pemicu Manual Analisis AI
   */
  const handleRunTriageManual = () => {
    const hasContent = formData.title.trim().length >= 3 || formData.description.trim().length >= 4;

    if (!hasContent) {
      setAiPromptEmpty(true);
      return;
    }

    setAiPromptEmpty(false);
    setAiState('LOADING');

    setTimeout(() => {
      const analysis = analyzeTicketWithAI(formData.title, formData.description);
      setAiResult(analysis);
      setFormData((prev) => ({
        ...prev,
        category: analysis.category,
        priority: analysis.priority
      }));
      setAiState('SUCCESS');
    }, 280);
  };

  /**
   * Fungsi Validasi Formulir
   */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Judul kendala wajib diisi.';
    } else if (formData.title.trim().length < 5) {
      newErrors.title = 'Judul terlalu pendek (minimal 5 karakter).';
    }

    if (!formData.category) {
      newErrors.category = 'Silakan tentukan kategori kendala atau gunakan bantuan AI.';
    }

    if (!formData.priority) {
      newErrors.priority = 'Silakan tentukan tingkat urgensi.';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Deskripsi teknis kendala wajib diisi.';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Deskripsi minimal 10 karakter untuk kejelasan teknisi.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handler Submit Formulir
   */
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const createdTicket = addTicket(formData, currentUser);
      setIsSubmitting(false);

      navigate('/my-tickets', {
        state: {
          successMessage: `Tiket ${createdTicket.id} berhasil dicatat. Target penanganan (SLA): ${createdTicket.estimatedSla}.`
        }
      });
    }, 250);
  };

  /**
   * Handler Reset Formulir
   */
  const handleReset = () => {
    setFormData({
      title: '',
      category: '',
      priority: 'MEDIUM',
      description: ''
    });
    setErrors({});
    setAiState('EMPTY');
    setAiResult(null);
    setAiPromptEmpty(false);
    setIsUnsureCategory(false);
  };

  // Ambil data SLA berdasarkan tingkat urgensi yang sedang dipilih
  const currentSla = SLA_MATRIX[formData.priority] || SLA_MATRIX.MEDIUM;

  return (
    <div className="form-page-container">
      {/* Semantic Breadcrumb Navigation */}
      <nav className="breadcrumb-nav" aria-label="Breadcrumb">
        <Link to="/dashboard">Dashboard</Link>
        <ChevronRight size={13} className="breadcrumb-divider" />
        <span className="breadcrumb-current">Pengajuan Tiket</span>
      </nav>

      {/* Banner Rekomendasi Solusi Mandiri (FAQ Knowledge Base) */}
      <div className="faq-suggestion-banner">
        <BookOpen size={16} className="faq-banner-icon" />
        <div className="faq-banner-text">
          <span>Mengalami kendala umum seperti Wi-Fi RTO atau proyektor tidak tampil?</span>
          <Link to="/faq" className="faq-banner-link">
            Buka Panduan Solusi Mandiri (FAQ)
          </Link>
        </div>
      </div>

      <div className="form-card-container">
        {/* Header Formulir */}
        <div className="form-card-header">
          <div className="form-header-title-row">
            <div className="form-icon-badge">
              <FilePlus size={18} strokeWidth={2.2} />
            </div>
            <div>
              <h1 className="form-heading">Formulir Pengajuan Tiket Kendala</h1>
              <p className="form-subheading">
                Lengkapi rincian kendala teknis berikut dengan jelas untuk proses tindak lanjut oleh tim operasional IT.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="ticket-form" noValidate>
          {/* Field 1: Judul Kendala */}
          <div className={`form-field ${errors.title ? 'field-error' : ''}`}>
            <label htmlFor="ticket-title" className="field-label">
              Judul Kendala Masalah <span className="mark-required">*</span>
            </label>
            <input
              id="ticket-title"
              name="title"
              type="text"
              className="field-input"
              placeholder="Contoh: Proyektor Ruang 304 Mati Total atau Wi-Fi Kampus Sering RTO"
              value={formData.title}
              onChange={handleChange}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'error-title' : undefined}
            />
            {errors.title && (
              <span id="error-title" className="error-message">
                <AlertCircle size={13} strokeWidth={2} />
                <span>{errors.title}</span>
              </span>
            )}
          </div>

          {/* Field 2: Deskripsi Teknis */}
          <div className={`form-field ${errors.description ? 'field-error' : ''}`}>
            <label htmlFor="ticket-description" className="field-label">
              Rincian Deskripsi Masalah &amp; Lokasi <span className="mark-required">*</span>
            </label>
            <textarea
              id="ticket-description"
              name="description"
              rows={4}
              className="field-textarea"
              placeholder="Deskripsikan ruangan/gedung, kode perangkat, serta kronologi kendala yang dialami..."
              value={formData.description}
              onChange={handleChange}
              aria-invalid={!!errors.description}
            />
            {errors.description ? (
              <span className="error-message">
                <AlertCircle size={13} strokeWidth={2} />
                <span>{errors.description}</span>
              </span>
            ) : (
              <span className="field-helper">
                Panjang karakter: {formData.description.trim().length} (Minimal 10 karakter)
              </span>
            )}
          </div>

          {/* ================================================================ */}
          {/* UNIFIED SMART AI TICKET TRIAGE & CLASSIFIER PANEL (DIRECTIVE 4.0) */}
          {/* ================================================================ */}
          <div className={`unified-ai-panel ${aiResult ? 'has-result' : ''}`}>
            <div className="ai-panel-header">
              <div className="ai-panel-title-group">
                <span className="ai-sparkle-badge">
                  <Sparkles size={16} strokeWidth={2.2} />
                </span>
                <div>
                  <h3 className="ai-panel-heading">QuickDesk Smart AI Triage &amp; Classifier</h3>
                  <p className="ai-panel-subheading">
                    Asisten AI otomatis menerjemahkan keluhan, menentukan divisi spesialis, dan menetapkan estimasi SLA.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRunTriageManual}
                disabled={aiState === 'LOADING'}
                className={`btn-ai-triage ${aiState === 'LOADING' ? 'is-loading' : ''}`}
                title="Jalankan analisis klasifikasi otomatis AI"
              >
                <Sparkles size={13} strokeWidth={2.2} />
                <span>
                  {aiState === 'LOADING' ? 'Menganalisis...' : 'Analisis & Klasifikasi Otomatis (AI)'}
                </span>
              </button>
            </div>

            {/* Checkbox "Saya Bingung / Tidak Tahu Divisi IT" */}
            <div className="ai-unsure-row">
              <label className="unsure-checkbox-label">
                <input
                  type="checkbox"
                  checked={isUnsureCategory}
                  onChange={handleToggleUnsure}
                  className="unsure-checkbox"
                />
                <span className="unsure-title">
                  <HelpCircle size={14} />
                  <span>Saya bingung / tidak tahu harus minta ke divisi IT mana (Mode Asistensi Penuh)</span>
                </span>
              </label>
              <p className="unsure-desc">
                Saat opsi ini aktif, AI membaca judul dan deskripsi secara real-time untuk merekomendasikan kategori serta urgensi.
              </p>
            </div>

            {/* Prompt Helper jika judul & deskripsi kosong */}
            {aiPromptEmpty && (
              <div className="ai-prompt-banner" role="status">
                <AlertCircle size={14} />
                <span>Harap masukkan judul atau deskripsi kendala terlebih dahulu agar sistem AI dapat menganalisis dan menerjemahkan masalah Anda.</span>
              </div>
            )}

            {/* Hasil Analisis & Terjemahan Teknis AI */}
            {aiResult && (
              <div className="ai-analysis-summary-card">
                <div className="ai-summary-badge-row">
                  <span className="ai-live-badge">
                    <Sparkles size={11} /> Hasil Analisis &amp; Terjemahan AI
                  </span>
                  <span className="ai-applied-tag">Otomatis Diterapkan ke Formulir</span>
                </div>

                <div className="ai-summary-grid">
                  <div className="ai-summary-item full-width">
                    <span className="ai-item-label">Interpretasi Keluhan (Bahasa Teknis):</span>
                    <p className="ai-item-value interpretation-text">{aiResult.interpretation}</p>
                  </div>

                  <div className="ai-summary-item">
                    <span className="ai-item-label">Rekomendasi Divisi &amp; Spesialis:</span>
                    <p className="ai-item-value">
                      <strong>{aiResult.category}</strong> &rarr; {aiResult.specialist}
                    </p>
                  </div>

                  <div className="ai-summary-item">
                    <span className="ai-item-label">Rekomendasi Urgensi &amp; Target SLA:</span>
                    <p className="ai-item-value">
                      <span className={`badge-priority priority-${aiResult.priority.toLowerCase()}`}>
                        {PRIORITY_LABELS[aiResult.priority] || aiResult.priority}
                      </span>
                      <span className="sla-inline-text">Target SLA: <strong>{aiResult.slaTarget}</strong></span>
                    </p>
                  </div>

                  <div className="ai-summary-item full-width">
                    <span className="ai-item-label">Saran Tindakan Awal:</span>
                    <p className="ai-item-value action-tip">
                      <Lightbulb size={13} color="#2563eb" style={{ display: 'inline', marginRight: '6px' }} />
                      {aiResult.suggestedAction}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Form Dua Kolom: Kategori & Tingkat Urgensi */}
          <div className="form-two-columns">
            {/* Field 3: Kategori */}
            <div className={`form-field ${errors.category ? 'field-error' : ''}`}>
              <label htmlFor="ticket-category" className="field-label">
                <span>Kategori Kendala</span>
                <span className="mark-required">*</span>
                {aiResult && (
                  <span className="ai-suggested-pill">
                    <Sparkles size={10} /> Disarankan AI
                  </span>
                )}
              </label>
              <select
                id="ticket-category"
                name="category"
                className="field-select"
                value={formData.category}
                onChange={handleChange}
                aria-invalid={!!errors.category}
              >
                <option value="">-- Pilih Kategori --</option>
                {TICKET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <span className="error-message">
                  <AlertCircle size={13} strokeWidth={2} />
                  <span>{errors.category}</span>
                </span>
              )}
            </div>

            {/* Field 4: Urgensi (Urgency Level) */}
            <div className={`form-field ${errors.priority ? 'field-error' : ''}`}>
              <label htmlFor="ticket-priority" className="field-label">
                <span>Tingkat Urgensi (Urgency)</span>
                <span className="mark-required">*</span>
                {aiResult && (
                  <span className="ai-suggested-pill">
                    <Sparkles size={10} /> Disarankan AI
                  </span>
                )}
              </label>
              <select
                id="ticket-priority"
                name="priority"
                className="field-select"
                value={formData.priority}
                onChange={handleChange}
              >
                {TICKET_PRIORITIES.map((prio) => (
                  <option key={prio} value={prio}>
                    {PRIORITY_LABELS[prio] || prio} — {SLA_MATRIX[prio]?.label || prio}
                  </option>
                ))}
              </select>
              {errors.priority && (
                <span className="error-message">
                  <AlertCircle size={13} strokeWidth={2} />
                  <span>{errors.priority}</span>
                </span>
              )}
            </div>
          </div>

          {/* SLA TARGET ESTIMATE CARD (Feedback Dosen Point 2 & 5) */}
          <div className="sla-preview-card">
            <div className="sla-preview-header">
              <Clock size={15} className="sla-icon" />
              <span className="sla-title">Estimasi Target Penanganan (SLA Operasional IT):</span>
              <strong className="sla-badge">{currentSla.targetHours}</strong>
            </div>
            <p className="sla-desc">
              Tingkat urgensi <strong>{PRIORITY_LABELS[formData.priority] || formData.priority}</strong>: {currentSla.description}.
            </p>
          </div>

          {/* Tombol Aksi Formulir */}
          <div className="form-action-row">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-submit-action"
            >
              <Check size={15} strokeWidth={2.2} />
              <span>{isSubmitting ? 'Merekam Tiket...' : 'Simpan & Ajukan Tiket'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="btn-secondary-action"
            >
              <RotateCcw size={13} />
              <span>Reset Isian</span>
            </button>

            <Link to="/dashboard" className="btn-cancel-action">
              Batal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
