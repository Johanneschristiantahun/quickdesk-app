/**
 * ============================================================================
 * src/data/mockData.js — Dataset Mock QuickDesk IT Helpdesk Portal
 * ----------------------------------------------------------------------------
 * Capstone Project: Kelompok 12
 * - Johannes Christian Tahun (01881250050) — User / Frontend UI & QA
 * - Aldrich Taqi Marvel (01881250005)      — User / Backend Engineer
 * - Ivan Pratama (01881250021)             — User / Database Specialist
 * - Darren Christian Rapang (01881250011)  — User / System Analyst
 * ============================================================================
 */

// 1. DATA PENGGUNA (Semua anggota tim adalah USER / Mahasiswa, plus akun IT Support)
export const MOCK_USERS = [
  {
    id: 'usr_johannes',
    username: 'johannes',
    password: 'user123',
    name: 'Johannes Christian Tahun',
    role: 'user',
    department: 'Teknik Informatika (Computer Science)',
    email: 'johannes.tahun@student.campus.ac.id'
  },
  {
    id: 'usr_aldrich',
    username: 'aldrich',
    password: 'user123',
    name: 'Aldrich Taqi Marvel',
    role: 'user',
    department: 'Teknik Informatika (Computer Science)',
    email: 'aldrich.marvel@student.campus.ac.id'
  },
  {
    id: 'usr_ivan',
    username: 'ivan',
    password: 'user123',
    name: 'Ivan Pratama',
    role: 'user',
    department: 'Teknik Informatika (Computer Science)',
    email: 'ivan.pratama@student.campus.ac.id'
  },
  {
    id: 'usr_darren',
    username: 'darren',
    password: 'user123',
    name: 'Darren Christian Rapang',
    role: 'user',
    department: 'Teknik Informatika (Computer Science)',
    email: 'darren.rapang@student.campus.ac.id'
  },
  {
    id: 'usr_demo_user',
    username: 'user',
    password: 'user123',
    name: 'Johannes Christian Tahun (Demo)',
    role: 'user',
    department: 'Teknik Informatika (Computer Science)',
    email: 'user@student.campus.ac.id'
  },
  {
    id: 'usr_admin',
    username: 'admin',
    password: 'admin123',
    name: 'Budi Santoso (Lead IT Helpdesk)',
    role: 'admin',
    department: 'IT Infrastructure & Operations',
    email: 'admin.it@campus.ac.id'
  }
];

// 2. TIM IT SUPPORT & SPESIALISASI PERAN (Role-based IT Support Assignment)
export const IT_SPECIALISTS = [
  {
    id: 'tech_1',
    name: 'Hendra Wijaya',
    role: 'Hardware Specialist',
    expertise: 'Perbaikan Komputer, Proyektor, Printer & Kabel Fisik',
    avatar: 'HW'
  },
  {
    id: 'tech_2',
    name: 'Rian Pratama',
    role: 'Network Engineer',
    expertise: 'Konfigurasi Switch, Access Point, VLAN, & DHCP Server',
    avatar: 'NE'
  },
  {
    id: 'tech_3',
    name: 'Siti Rahma',
    role: 'Software & Account Support',
    expertise: 'Reset Password SSO, Lisensi Software, OS & Portal Kampus',
    avatar: 'SW'
  },
  {
    id: 'tech_4',
    name: 'Agus Setiawan',
    role: 'Database Administrator',
    expertise: 'PostgreSQL, SQLite, Cloud SQL, Deadlock & Connection Pool',
    avatar: 'DB'
  }
];

// 3. DAFTAR KATEGORI KENDALA IT
export const TICKET_CATEGORIES = [
  'Hardware',
  'Network',
  'Software',
  'Database',
  'Access & Account'
];

// 4. TINGKAT URGENSI (URGENCY) & MATRIKS SLA (Estimasi Waktu Penyelesaian)
export const TICKET_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export const SLA_MATRIX = {
  URGENT: {
    label: 'Kritis / Menghentikan Operasional',
    targetHours: '2 – 4 Jam',
    description: 'Respon darurat untuk ruang kelas aktif, server down, atau ujian'
  },
  HIGH: {
    label: 'Tinggi / Hambatan Besar',
    targetHours: '8 Jam Kerja (1 Hari)',
    description: 'Penanganan prioritas untuk praktikum atau koneksi laboratorium'
  },
  MEDIUM: {
    label: 'Sedang / Standar Operasional',
    targetHours: '24 Jam Kerja (1–2 Hari)',
    description: 'Perbaikan perangkat pendukung non-kritis atau permintaan lisensi'
  },
  LOW: {
    label: 'Rendah / Bisa Dijadwalkan',
    targetHours: '2 – 3 Hari Kerja',
    description: 'Pembersihan perangkat, upgrade berkala, atau konsultasi umum'
  }
};

// 5. STATUS TIKET IT
export const TICKET_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

// 6. DUMMY DATA TIKET LENGKAP (Termasuk History, SLA, Teknisi Spesialis, & Rating Bintang)
export const INITIAL_TICKETS = [
  {
    id: 'TCK-101',
    title: 'Koneksi Wi-Fi SSID Campus_Secure Sering Request Timeout (RTO)',
    category: 'Network',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    description: 'Koneksi nirkabel pada Access Point lantai 2 Gedung B mengalami packet loss di atas 45% saat sesi perkuliahan berlangsung.',
    authorUsername: 'johannes',
    authorName: 'Johannes Christian Tahun',
    createdAt: '2026-10-27 09:30',
    estimatedSla: '8 Jam Kerja (1 Hari)',
    assignedTo: 'Rian Pratama',
    assignedRole: 'Network Engineer',
    rating: null,
    satisfaction: null,
    feedbackText: null
  },
  {
    id: 'TCK-102',
    title: 'Proyektor Ruang 304 Mengalami Distorsi Warna Lampu Menguning',
    category: 'Hardware',
    priority: 'MEDIUM',
    status: 'RESOLVED',
    description: 'Output proyeksi menghasilkan bias kuning pekat melalui port HDMI maupun VGA. Perlu penggantian unit lampu proyektor.',
    authorUsername: 'aldrich',
    authorName: 'Aldrich Taqi Marvel',
    createdAt: '2026-10-26 11:15',
    resolvedAt: '2026-10-26 15:40',
    estimatedSla: '24 Jam Kerja (1–2 Hari)',
    assignedTo: 'Hendra Wijaya',
    assignedRole: 'Hardware Specialist',
    rating: 5,
    satisfaction: 'Sangat Puas',
    feedbackText: 'Respon cepat sekali! Teknisi langsung datang 30 menit setelah tiket diajukan dan unit proyektor diganti baru.'
  },
  {
    id: 'TCK-103',
    title: 'Kegagalan Sinkronisasi Autentikasi Portal Akademik (HTTP 500)',
    category: 'Access & Account',
    priority: 'HIGH',
    status: 'RESOLVED',
    description: 'Sesi login mahasiswa terputus akibat kendala cache token JWT. Layanan IAM server telah di-restart dan sesi dipulihkan.',
    authorUsername: 'ivan',
    authorName: 'Ivan Pratama',
    createdAt: '2026-10-25 14:00',
    resolvedAt: '2026-10-25 16:30',
    estimatedSla: '8 Jam Kerja (1 Hari)',
    assignedTo: 'Siti Rahma',
    assignedRole: 'Software & Account Support',
    rating: 4,
    satisfaction: 'Puas',
    feedbackText: 'Akun portal sudah bisa diakses kembali untuk input KRS. Terima kasih tim IT!'
  },
  {
    id: 'TCK-104',
    title: 'Aktivasi Lisensi MATLAB R2025b di PC Lab Komputasi Lt. 3',
    category: 'Software',
    priority: 'LOW',
    status: 'RESOLVED',
    description: 'Pembaruan file lisensi jaringan tahunan untuk 30 workstation di Lab Sains Data telah didistribusikan via group policy.',
    authorUsername: 'darren',
    authorName: 'Darren Christian Rapang',
    createdAt: '2026-10-24 16:45',
    resolvedAt: '2026-10-25 10:00',
    estimatedSla: '2 – 3 Hari Kerja',
    assignedTo: 'Siti Rahma',
    assignedRole: 'Software & Account Support',
    rating: 5,
    satisfaction: 'Sangat Puas',
    feedbackText: 'Seluruh PC di lab sudah teraktivasi MATLAB berlisensi penuh, siap untuk praktikum besok.'
  },
  {
    id: 'TCK-105',
    title: 'Workstation PC 08 Lab 1 Freeze saat Booting (Kernel Panic)',
    category: 'Hardware',
    priority: 'URGENT',
    status: 'OPEN',
    description: 'Perangkat PC 08 mengalami freeze saat inisialisasi BIOS di tengah sesi ujian praktikum sistem operasi.',
    authorUsername: 'johannes',
    authorName: 'Johannes Christian Tahun',
    createdAt: '2026-10-28 08:15',
    estimatedSla: '2 – 4 Jam',
    assignedTo: 'Hendra Wijaya',
    assignedRole: 'Hardware Specialist',
    rating: null,
    satisfaction: null,
    feedbackText: null
  },
  {
    id: 'TCK-106',
    title: 'Connection Pool Database Kampus Mengalami Timeout',
    category: 'Database',
    priority: 'URGENT',
    status: 'IN_PROGRESS',
    description: 'Aplikasi absensi mahasiswa menampilkan pesan "Too many connections" saat jam masuk kuliah pagi.',
    authorUsername: 'ivan',
    authorName: 'Ivan Pratama',
    createdAt: '2026-10-28 08:45',
    estimatedSla: '2 – 4 Jam',
    assignedTo: 'Agus Setiawan',
    assignedRole: 'Database Administrator',
    rating: null,
    satisfaction: null,
    feedbackText: null
  },
  {
    id: 'TCK-107',
    title: 'Meja dan Kursi Praktikum di Lab 2 Patah / Rusak',
    category: 'Hardware',
    priority: 'MEDIUM',
    status: 'OPEN',
    description: 'Meja komputer nomor 12 di Lab Komputasi 2 kakinya patah dan kursi tidak stabil sehingga membahayakan saat praktikum.',
    authorUsername: 'johannes',
    authorName: 'Johannes Christian Tahun',
    createdAt: '2026-10-28 09:10',
    estimatedSla: '24 Jam Kerja (1–2 Hari)',
    assignedTo: 'Hendra Wijaya',
    assignedRole: 'Hardware Specialist',
    rating: null,
    satisfaction: null,
    feedbackText: null
  }
];

// 7. DATA FAQ & SELF-SERVICE KNOWLEDGE BASE (Pusat Bantuan Solusi Mandiri)
export const FAQ_ITEMS = [
  {
    id: 'faq_1',
    category: 'Network',
    question: 'Wi-Fi Kampus (SSID Campus_Secure) sering "Request Timeout" atau "No Internet Access"',
    summary: 'Langkah reset cache jaringan nirkabel dan re-autentikasi akun SSO.',
    steps: [
      'Buka Pengaturan Wi-Fi pada laptop / ponsel Anda.',
      'Klik kanan pada jaringan "Campus_Secure" lalu pilih "Forget" (Lupakan Jaringan).',
      'Matikan Wi-Fi selama 5 detik, lalu nyalakan kembali.',
      'Sambungkan kembali ke "Campus_Secure", masukkan username dan password portal kampus Anda.',
      'Jika browser tidak memunculkan portal login otomatis, buka browser dan ketik alamat: http://login.campus.ac.id.'
    ]
  },
  {
    id: 'faq_2',
    category: 'Hardware',
    question: 'Layar Proyektor di ruang kelas tidak menampilkan tampilan laptop (No Signal)',
    summary: 'Pengecekan mode proyeksi display Windows dan sambungan kabel HDMI/VGA.',
    steps: [
      'Pastikan kabel HDMI / konverter Type-C telah tercolok kencang di port laptop.',
      'Tekan kombinasi tombol Windows + P pada keyboard Anda.',
      'Pilih opsi "Duplicate" agar layar laptop terkloning ke proyektor.',
      'Pastikan remote proyektor dalam keadaan menyala (lampu indikator berwarna hijau, bukan merah/orange berkedip).',
      'Gunakan tombol "Source / Input" pada remote proyektor untuk mencocokkan ke HDMI 1 atau HDMI 2.'
    ]
  },
  {
    id: 'faq_3',
    category: 'Access & Account',
    question: 'Lupa kata sandi akun portal akademik kampus / Akun terkunci',
    summary: 'Prosedur pemulihan kata sandi mandiri via email terdaftar.',
    steps: [
      'Buka halaman login portal di https://portal.campus.ac.id.',
      'Klik tautan "Lupa Kata Sandi?" di bawah form login.',
      'Masukkan NIM / Username resmi Anda dan klik "Kirim Link Verifikasi".',
      'Buka kotak masuk email student Anda (cek folder Spam jika tidak muncul dalam 2 menit).',
      'Klik tautan reset password sementara dan buat kombinasi kata sandi baru minimal 8 karakter.'
    ]
  },
  {
    id: 'faq_4',
    category: 'Software',
    question: 'Aplikasi Laboratorium (MATLAB / VS Code / Docker) gagal dibuka atau lisensi expired',
    summary: 'Aktivasi ulang lisensi jaringan lokal kampus melalui VPN/LAN.',
    steps: [
      'Pastikan komputer terhubung dengan jaringan kabel LAN lab atau Wi-Fi resmi kampus.',
      'Jalankan aplikasi "Campus License Activator" yang ada di Desktop atau Start Menu.',
      'Pilih software yang ingin diaktivasi lalu klik "Refresh License Server".',
      'Buka kembali software yang bersangkutan.',
      'Jika error terus berulang, ajukan tiket helpdesk dengan menyertakan screenshot log error.'
    ]
  },
  {
    id: 'faq_5',
    category: 'Database',
    question: 'Koneksi database lokal / cloud lab menampilkan "Connection Refused / Timeout"',
    summary: 'Pemeriksaan port database dan status firewall Windows.',
    steps: [
      'Periksa apakah port default database aktif (PostgreSQL: 5432, MySQL: 3306, MongoDB: 27017).',
      'Buka PowerShell dan uji koneksi menggunakan perintah: Test-NetConnection -ComputerName localhost -Port 5432.',
      'Pastikan firewall Windows tidak memblokir aplikasi runtime database Anda.',
      'Restart service database melalui aplikasi Services.msc di Windows.'
    ]
  }
];
