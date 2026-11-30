# -*- coding: utf-8 -*-
import io, os, zipfile, xml.etree.ElementTree as ET

W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"

ET.register_namespace("w", W_NS)
ET.register_namespace("r", R_NS)

def wtag(name):
    return f"{{{W_NS}}}{name}"

def create_run(text, bold=False, italic=False, size_pt=11, font="Times New Roman"):
    r = ET.Element(wtag("r"))
    rPr = ET.SubElement(r, wtag("rPr"))
    rFonts = ET.SubElement(rPr, wtag("rFonts"))
    rFonts.set(wtag("ascii"), font)
    rFonts.set(wtag("hAnsi"), font)
    rFonts.set(wtag("cs"), font)
    
    sz = ET.SubElement(rPr, wtag("sz"))
    sz.set(wtag("val"), str(int(size_pt * 2)))
    szCs = ET.SubElement(rPr, wtag("szCs"))
    szCs.set(wtag("val"), str(int(size_pt * 2)))
    
    if bold:
        ET.SubElement(rPr, wtag("b"))
        ET.SubElement(rPr, wtag("bCs"))
    if italic:
        ET.SubElement(rPr, wtag("i"))
        ET.SubElement(rPr, wtag("iCs"))
        
    t = ET.SubElement(r, wtag("t"))
    t.text = text
    if text.startswith(" ") or text.endswith(" "):
        t.set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
    return r

def create_p(runs, align="left", space_before=40, space_after=80, line_spacing=276, left_indent=0):
    p = ET.Element(wtag("p"))
    pPr = ET.SubElement(p, wtag("pPr"))
    
    if align != "left":
        jc = ET.SubElement(pPr, wtag("jc"))
        jc.set(wtag("val"), align)
        
    sp = ET.SubElement(pPr, wtag("spacing"))
    sp.set(wtag("before"), str(space_before))
    sp.set(wtag("after"), str(space_after))
    sp.set(wtag("line"), str(line_spacing))
    sp.set(wtag("lineRule"), "auto")
    
    if left_indent > 0:
        ind = ET.SubElement(pPr, wtag("ind"))
        ind.set(wtag("left"), str(left_indent))
        
    for r in runs:
        p.append(r)
    return p

def create_header_table(fields):
    tbl = ET.Element(wtag("tbl"))
    tblPr = ET.SubElement(tbl, wtag("tblPr"))
    tblW = ET.SubElement(tblPr, wtag("tblW"))
    tblW.set(wtag("w"), "9360")
    tblW.set(wtag("type"), "dxa")
    jc = ET.SubElement(tblPr, wtag("jc"))
    jc.set(wtag("val"), "center")
    
    borders = ET.SubElement(tblPr, wtag("tblBorders"))
    for b in ["top", "left", "bottom", "right", "insideH", "insideV"]:
        el = ET.SubElement(borders, wtag(b))
        el.set(wtag("val"), "none")
        el.set(wtag("sz"), "0")
        el.set(wtag("space"), "0")
        el.set(wtag("color"), "auto")
        
    tblGrid = ET.SubElement(tbl, wtag("tblGrid"))
    c1 = ET.SubElement(tblGrid, wtag("gridCol"))
    c1.set(wtag("w"), "2800")
    c2 = ET.SubElement(tblGrid, wtag("gridCol"))
    c2.set(wtag("w"), "6560")
    
    for label, val in fields:
        tr = ET.SubElement(tbl, wtag("tr"))
        trPr = ET.SubElement(tr, wtag("trPr"))
        trHeight = ET.SubElement(trPr, wtag("trHeight"))
        trHeight.set(wtag("val"), "340")
        
        tc1 = ET.SubElement(tr, wtag("tc"))
        tcPr1 = ET.SubElement(tc1, wtag("tcPr"))
        tcW1 = ET.SubElement(tcPr1, wtag("tcW"))
        tcW1.set(wtag("w"), "2800")
        tcW1.set(wtag("type"), "dxa")
        vAlign1 = ET.SubElement(tcPr1, wtag("vAlign"))
        vAlign1.set(wtag("val"), "top")
        
        p1 = ET.SubElement(tc1, wtag("p"))
        pPr1 = ET.SubElement(p1, wtag("pPr"))
        sp1 = ET.SubElement(pPr1, wtag("spacing"))
        sp1.set(wtag("before"), "40")
        sp1.set(wtag("after"), "40")
        sp1.set(wtag("line"), "240")
        sp1.set(wtag("lineRule"), "auto")
        p1.append(create_run(label, bold=True, size_pt=10.5))
        
        tc2 = ET.SubElement(tr, wtag("tc"))
        tcPr2 = ET.SubElement(tc2, wtag("tcPr"))
        tcW2 = ET.SubElement(tcPr2, wtag("tcW"))
        tcW2.set(wtag("w"), "6560")
        tcW2.set(wtag("type"), "dxa")
        
        tcBorders2 = ET.SubElement(tcPr2, wtag("tcBorders"))
        for b in ["top", "left", "right"]:
            el = ET.SubElement(tcBorders2, wtag(b))
            el.set(wtag("val"), "none")
            el.set(wtag("sz"), "0")
            el.set(wtag("space"), "0")
            el.set(wtag("color"), "auto")
        bot = ET.SubElement(tcBorders2, wtag("bottom"))
        bot.set(wtag("val"), "single")
        bot.set(wtag("sz"), "4")
        bot.set(wtag("space"), "0")
        bot.set(wtag("color"), "000000")
        
        vAlign2 = ET.SubElement(tcPr2, wtag("vAlign"))
        vAlign2.set(wtag("val"), "top")
        
        val_lines = val.split("\n")
        for idx, vl in enumerate(val_lines):
            p2 = ET.SubElement(tc2, wtag("p"))
            pPr2 = ET.SubElement(p2, wtag("pPr"))
            sp2 = ET.SubElement(pPr2, wtag("spacing"))
            sp2.set(wtag("before"), "30" if idx > 0 else "40")
            sp2.set(wtag("after"), "40" if idx == len(val_lines)-1 else "20")
            sp2.set(wtag("line"), "240")
            sp2.set(wtag("lineRule"), "auto")
            p2.append(create_run(vl, bold=False, size_pt=10.5))
            
    return tbl

def create_screenshot_box(code, guide_text):
    tbl = ET.Element(wtag("tbl"))
    tblPr = ET.SubElement(tbl, wtag("tblPr"))
    tblW = ET.SubElement(tblPr, wtag("tblW"))
    tblW.set(wtag("w"), "9360")
    tblW.set(wtag("type"), "dxa")
    jc = ET.SubElement(tblPr, wtag("jc"))
    jc.set(wtag("val"), "center")
    
    borders = ET.SubElement(tblPr, wtag("tblBorders"))
    for b in ["top", "left", "bottom", "right"]:
        el = ET.SubElement(borders, wtag(b))
        el.set(wtag("val"), "single")
        el.set(wtag("sz"), "4")
        el.set(wtag("space"), "0")
        el.set(wtag("color"), "000000")
    for b in ["insideH", "insideV"]:
        el = ET.SubElement(borders, wtag(b))
        el.set(wtag("val"), "none")
        el.set(wtag("sz"), "0")
        el.set(wtag("space"), "0")
        el.set(wtag("color"), "auto")
        
    tblGrid = ET.SubElement(tbl, wtag("tblGrid"))
    c = ET.SubElement(tblGrid, wtag("gridCol"))
    c.set(wtag("w"), "9360")
    
    tr = ET.SubElement(tbl, wtag("tr"))
    trPr = ET.SubElement(tr, wtag("trPr"))
    trHeight = ET.SubElement(trPr, wtag("trHeight"))
    trHeight.set(wtag("val"), "1600")
    
    tc = ET.SubElement(tr, wtag("tc"))
    tcPr = ET.SubElement(tc, wtag("tcPr"))
    tcW = ET.SubElement(tcPr, wtag("tcW"))
    tcW.set(wtag("w"), "9360")
    tcW.set(wtag("type"), "dxa")
    vAlign = ET.SubElement(tcPr, wtag("vAlign"))
    vAlign.set(wtag("val"), "center")
    
    p1 = ET.SubElement(tc, wtag("p"))
    pPr1 = ET.SubElement(p1, wtag("pPr"))
    jc1 = ET.SubElement(pPr1, wtag("jc"))
    jc1.set(wtag("val"), "center")
    sp1 = ET.SubElement(pPr1, wtag("spacing"))
    sp1.set(wtag("before"), "60")
    sp1.set(wtag("after"), "40")
    p1.append(create_run(f"[ Tempatkan Tangkapan Layar Bukti {code} di Sini ]", bold=True, size_pt=10.5))
    
    p2 = ET.SubElement(tc, wtag("p"))
    pPr2 = ET.SubElement(p2, wtag("pPr"))
    jc2 = ET.SubElement(pPr2, wtag("jc"))
    jc2.set(wtag("val"), "center")
    sp2 = ET.SubElement(pPr2, wtag("spacing"))
    sp2.set(wtag("before"), "20")
    sp2.set(wtag("after"), "60")
    p2.append(create_run(f"(Panduan: {guide_text})", italic=True, size_pt=9.5))
    
    return tbl

CRITERIA_DATA = [
    # Section A
    {
        "section": "Bagian I: Core Flow & Interoperabilitas Sistem (Bobot: 25%)",
        "code": "A1",
        "title": "Kriteria A1. Web, Mobile & API Integration (Bobot: 10%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Aplikasi QuickDesk mengimplementasikan arsitektur multi-klien (Dual-Client) terintegrasi yang menghubungkan dua aplikasi front-end independen: aplikasi Web berbasis React 19 (Vite) dan aplikasi Mobile berbasis React Native (Expo SDK 54). Kedua klien berkomunikasi secara langsung ke server REST API Express 5 yang sama pada port 3000.",
            "Data tiket pada database relasional SQLite (backend/quickdesk.db) dimuat dan dirender secara konsisten pada seluruh layar aktif aplikasi, meliputi Dashboard Antrean, Formulir Pengajuan Tiket, Detail & Status Tiket, Knowledge Base FAQ, dan Riwayat Tiket Pelapor. Sinkronisasi antar-klien berjalan secara andal melalui endpoint RESTful. Ketika seorang mahasiswa atau staf mengajukan tiket baru melalui antarmuka Web, tiket tersebut beserta atributnya (kategori, urgensi, estimasi SLA, dan alokasi teknisi spesialis) langsung muncul pada antrean tiket di layar perangkat Mobile tanpa ketidakkonsistenan data."
        ],
        "box_guide": "Tangkapan layar Web Browser (Desktop) dan Mobile App di HP fisik via Expo Go membuka antrean tiket yang sama secara berdampingan.",
        "caption": "Gambar A1. Tampilan antrean tiket yang sinkron antara Web Browser dan Mobile App (Expo Go di HP Fisik) yang terhubung ke REST API Express yang sama.",
        "ref": "Berkas rujukan: backend/server.js (endpoint GET /api/tickets), frontend/src/pages/Dashboard.jsx, dan mobile/screens/TicketFeedScreen.js."
    },
    {
        "section": None,
        "code": "A2",
        "title": "Kriteria A2. CRUD Operations with SQLite (Bobot: 8%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Sistem QuickDesk mengimplementasikan siklus Create, Read, Update, dan Delete (CRUD) secara menyeluruh terhadap entitas tiket pada database SQLite.",
            "Operasi Create memvalidasi input pelapor sebelum menyimpan record tiket baru dengan timestamp pengiriman otomatis dan alokasi teknisi spesialis. Operasi Read menyajikan antrean tiket dengan penyaringan kategori, urgensi, dan pencarian instan. Operasi Update memungkinkan IT Support memperbarui status penanganan (Open, In Progress, Resolved) serta memungkinkan pelapor mengirimkan rating kepuasan CSAT (1-5 bintang) dan ulasan teks. Operasi Delete memungkinkan IT Admin menghapus tiket duplikat atau tidak valid via endpoint DELETE /api/tickets/:id.",
            "Seluruh transaksi data tersimpan secara persisten pada berkas quickdesk.db. Ketika server backend dimatikan dan dinyalakan kembali, seluruh tiket, status pengerjaan, dan review kepuasan tetap utuh tanpa kehilangan data."
        ],
        "box_guide": "Tangkapan layar formulir Create Tiket, antrean Read tiket, modal Update status/CSAT, dan konfirmasi Delete tiket.",
        "caption": "Gambar A2. Operasi CRUD lengkap (Create tiket, Read antrean, Update status/CSAT, dan Delete) yang tersimpan persisten pada database SQLite.",
        "ref": "Berkas rujukan: backend/server.js (rute /api/tickets POST, GET, PATCH, DELETE) dan skema database backend/quickdesk.db."
    },
    {
        "section": None,
        "code": "A3",
        "title": "Kriteria A3. Main Flow Stability & Graceful Error Handling (Bobot: 7%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Alur kerja utama aplikasi dirancang dengan ketahanan sistem yang tinggi dan penanganan kondisi batas yang elegan tanpa memicu crash atau unhandled rejection.",
            "Validasi input dilakukan secara ketat pada sisi klien dan server: pengiriman formulir dengan judul kosong atau deskripsi di bawah batas minimum langsung ditolak dengan pesan peringatan yang ramah pengguna. Ketika filter pencarian menghasilkan nol data, antarmuka menyajikan komponen Empty State informatif ('Tidak ada tiket yang cocok') alih-alih menampilkan layar kosong atau error tabel.",
            "Aplikasi juga dilengkapi mekanisme penanganan kegagalan jaringan dan fallback offline terstruktur, memastikan klien web maupun mobile tetap responsif dalam segala kondisi operasional."
        ],
        "box_guide": "Tangkapan layar pesan error validasi input pada formulir tiket dan tampilan Empty State saat hasil filter pencarian kosong.",
        "caption": "Gambar A3. Penanganan kondisi batas berupa validasi error form yang ramah pengguna dan komponen Empty State saat data pencarian kosong.",
        "ref": "Berkas rujukan: frontend/src/components/CreateTicketModal.jsx dan frontend/src/components/EmptyState.jsx."
    },

    # Section B
    {
        "section": "Bagian II: Kualitas Kode & Arsitektur Komponen (Bobot: 25%)",
        "code": "B1",
        "title": "Kriteria B1. React & Modular Component Structure (Bobot: 8%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Arsitektur antarmuka Web dibangun menggunakan React 19 dan Vite dengan pemisahan tanggung jawab berbasis komponen modular dan reusable.",
            "Komponen antarmuka didekomposisi secara bersih menjadi unit independen: WebNavbar (navigasi dan pemilih tema), StatCard (kartu ringkasan metrik statistik tiket), TicketRow (baris data tiket pada tabel antrean), dan FilterBar (panel kendali filter status dan kategori).",
            "State global sesi pengguna dan antrean tiket diangkat (lifted state) ke level halaman induk untuk disalurkan ke komponen anak secara terstruktur tanpa prop drilling yang berlebihan. Penggunaan custom hooks memastikan logika pemanggilan API dan pengelolaan state asinkron terisolasi rapi dari komponen presentasi visual."
        ],
        "box_guide": "Cuplikan kode VS Code memperlihatkan struktur komponen modular Web (React 19) dan komponen Mobile (Expo React Native).",
        "caption": "Gambar B1. Struktur komponen modular dan reusable pada React 19 dan React Native dengan pemisahan logika state dan presentasi UI.",
        "ref": "Berkas rujukan: frontend/src/components/ (WebNavbar.jsx, StatCard.jsx, TicketRow.jsx) dan mobile/components/."
    },
    {
        "section": None,
        "code": "B2",
        "title": "Kriteria B2. REST API & Backend Design (Bobot: 9%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Backend dirancang mengikuti konvensi RESTful API terstandar menggunakan Node.js dan Express 5.",
            "Struktur endpoint dimodelkan secara semantik (/api/auth untuk sesi otentikasi, /api/tickets untuk siklus hidup tiket, dan /api/ai/triage untuk inferensi triase cerdas). Setiap endpoint menggunakan kata kerja HTTP yang tepat (GET, POST, PATCH, DELETE) dan menghasilkan response JSON terstruktur.",
            "Setiap respons dilengkapi dengan status code HTTP yang konsisten: 200 OK untuk transaksi sukses, 201 Created untuk record baru, 400 Bad Request untuk kesalahan parameter input, 401 Unauthorized untuk ketiadaan/ketidaksahan token JWT, 404 Not Found untuk entitas yang tidak ditemukan, dan 500 Internal Server Error untuk galat server yang tertangani.",
            "Validasi parameter rute dan request body dilakukan pada middleware server sebelum query database dieksekusi, memastikan keamanan dan kebersihan data yang masuk."
        ],
        "box_guide": "Cuplikan kode backend/server.js memperlihatkan route handler /api/tickets, validasi parameter, dan return response JSON terstruktur.",
        "caption": "Gambar B2. Implementasi route handler RESTful Express 5 dengan validasi parameter server-side dan penanganan status code HTTP terstandar.",
        "ref": "Berkas rujukan: backend/server.js (bagian rute API Tiket dan middleware error handling)."
    },
    {
        "section": None,
        "code": "B3",
        "title": "Kriteria B3. Code Style, Monorepo Hygiene & Readability (Bobot: 8%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Seluruh basis kode QuickDesk mematuhi standar kerapihan kode dan struktur monorepo yang profesional.",
            "Konvensi penamaan diterapkan secara konsisten menggunakan camelCase untuk fungsi dan variabel, PascalCase untuk komponen React, dan UPPER_CASE untuk konstanta lingkungan. Struktur direktori monorepo terorganisasi secara rapi ke dalam folder fungsional: backend/ (API dan database), frontend/ (klien web React), mobile/ (klien Expo React Native), docs/ (dokumentasi desain, panduan presentasi, dan rubrik), serta scripts/ (skrip otomasi eksekusi dan verifikasi).",
            "Setiap fungsi penting dan alur logika dilengkapi judul dan penjelasan teknis dalam Bahasa Indonesia yang lugas dan informatif. Seluruh kode mati (dead code) dan aset usang telah dibersihkan, diverifikasi melalui pengujian linter Oxlint dengan hasil 0 errors."
        ],
        "box_guide": "Cuplikan struktur folder monorepo di sidebar VS Code dan contoh komentar dokumentasi fungsi Bahasa Indonesia pada server.js.",
        "caption": "Gambar B3. Kebersihan struktur folder monorepo (backend, frontend, mobile, docs, scripts) dan dokumentasi fungsi dwibahasa yang rapi.",
        "ref": "Berkas rujukan: package.json, backend/server.js, frontend/src/App.jsx, dan audit linter oxlint."
    },

    # Section C
    {
        "section": "Bagian III: Rekayasa Backend & Integrasi AI (Bobot: 20%)",
        "code": "C1",
        "title": "Kriteria C1. API Backend (Express 5 + SQLite Database) (Bobot: 7%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Lapisan persistensi data QuickDesk dirancang dengan fokus pada efisiensi tinggi, keandalan relasional, dan proteksi keamanan.",
            "Koneksi database menggunakan driver performa tinggi better-sqlite3 yang berjalan secara sinkronus-teroptimasi di dalam proses Node.js dengan latensi eksekusi di bawah 2 milidetik. Database secara ketat menegakkan integritas foreign key (PRAGMA foreign_keys = ON) untuk memastikan relasi antara tabel users dan tickets tetap terjaga.",
            "Seluruh query SQL dieksekusi menggunakan parameterized statements dengan placeholder tanda tanya (?), menutup celah serangan SQL Injection secara absolut.",
            "Kehandalan backend dibuktikan melalui automated test suite pada backend/test.js yang menguji 10 skenario teknis secara menyeluruh dengan hasil kelulusan 10/10 (100% passed)."
        ],
        "box_guide": "Cuplikan kode backend/server.js memperlihatkan inisialisasi SQLite dengan parameterized statement dan hasil eksekusi node test.js (10/10 passed).",
        "caption": "Gambar C1. Implementasi parameterized statements SQLite pada backend dan hasil eksekusi automated test suite 10/10 lulus verifikasi.",
        "ref": "Berkas rujukan: backend/server.js, backend/quickdesk.db, dan berkas pengujian otomatis backend/test.js."
    },
    {
        "section": None,
        "code": "C2",
        "title": "Kriteria C2. User Authentication (Stateless JWT + RBAC) (Bobot: 6%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Otentikasi dan otorisasi pengguna QuickDesk dirancang menggunakan arsitektur stateless berbasis JSON Web Token (JWT) yang aman.",
            "Kata sandi pengguna dienkripsi secara satu arah menggunakan algoritma bcrypt dengan 10 salt rounds (bcrypt.hashSync), memastikan kata sandi teks mentah (plaintext) tidak pernah tersimpan di sistem. Saat login berhasil, server menandatangani token JWT berumur 24 jam yang memuat klaim identitas dan peran pengguna.",
            "Middleware authenticateToken memverifikasi token pada header Authorization: Bearer <token> pada setiap rute terlindungi.",
            "Role-Based Access Control (RBAC) diterapkan secara konsisten untuk membedakan hak akses: peran Pelapor/User ('employee', 'user') hanya dapat membuat tiket, melihat tiket milik sendiri, dan mengirim ulasan kepuasan, sedangkan peran IT Support ('admin') memiliki akses penuh untuk memantau seluruh antrean unit, menyaring tiket per divisi spesialisasi, memperbarui status tiket, dan menghapus tiket tidak valid."
        ],
        "box_guide": "Cuplikan kode middleware jwt.verify pada server.js dan perbandingan antarmuka Dashboard Mahasiswa (User) vs Dashboard Admin IT Support.",
        "caption": "Gambar C2. Verifikasi otentikasi stateless berbasis JSON Web Token (JWT) dan pemisahan hak akses antarmuka Mahasiswa vs Admin IT.",
        "ref": "Berkas rujukan: backend/server.js (fungsi authenticateToken) dan frontend/src/context/AuthContext.jsx."
    },
    {
        "section": None,
        "code": "C3",
        "title": "Kriteria C3. AI Feature (Google Gemini LLM & Heuristic Triage) (Bobot: 7%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Fitur AI Ticket Triage Assistant diintegrasikan untuk menyelesaikan permasalahan nyata di lingkungan kampus, di mana mahasiswa awam sering bingung menentukan divisi teknis mana yang bertanggung jawab atas kendala yang dialami.",
            "Melalui opsi 'Saya tidak tahu kategori teknisnya', pengguna cukup memasukkan judul dan deskripsi kendala dalam bahasa sehari-hari. Asisten AI secara otomatis menganalisis teks tersebut untuk mengklasifikasikan Kategori (Hardware, Network, Software, Database), Tingkat Urgensi (Urgent, High, Medium, Low), Estimasi Target SLA (2-4 jam hingga 3 hari), Alokasi Teknisi Spesialis, serta Rekomendasi Solusi Teknis Awal yang ditampilkan seketika pada form pelapor.",
            "Backend mengintegrasikan model Google Gemini 1.5 Flash via REST API dengan validasi format JSON yang ketat. Untuk menjamin keandalan 100% saat demonstrasi di lingkungan tanpa koneksi internet atau kuota API terbatas, sistem dilengkapi Autonomous Local Heuristic NLP Engine berbasis aturan regex kata kunci teknis sebagai fallback transparan tanpa gagal (zero-fail fallback)."
        ],
        "box_guide": "Tangkapan layar form pengajuan tiket saat opsi 'Saya tidak tahu' dicentang dan kartu hasil analisis AI Ticket Triage Assistant muncul otomatis.",
        "caption": "Gambar C3. Kartu hasil analisis AI Ticket Triage Assistant yang otomatis mengklasifikasikan kategori, urgensi, SLA, dan saran solusi teknis.",
        "ref": "Berkas rujukan: backend/server.js (endpoint POST /api/ai/triage, fungsi callGeminiAPI, dan fallback localHeuristicTriage)."
    },

    # Section D
    {
        "section": "Bagian IV: Deployment, Pengujian Mobile & Version Control (Bobot: 15%)",
        "code": "D1",
        "title": "Kriteria D1. Deployed & Live Application (Bobot: 8%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Aplikasi QuickDesk memenuhi persyaratan operasional penuh pada lingkungan ter-deploy aktif.",
            "Server backend Express dan aplikasi web React 19 terkonfigurasi untuk deployment produksi dan dapat diakses secara lancar oleh pengguna eksternal. Aplikasi mobile React Native berjalan secara langsung pada perangkat telepon pintar fisik (iOS dan Android) menggunakan aplikasi Expo Go.",
            "Berkas konfigurasi mobile/config.js mengimplementasikan mekanisme Dynamic Auto-Detect IP yang secara otomatis mengekstrak alamat IP host laptop dari manifest Expo (hostUri / debuggerHost). Mekanisme ini memastikan aplikasi mobile di HP fisik langsung terhubung ke backend laptop secara dinamis pada jaringan Wi-Fi bersama tanpa perlu pengubahan kode alamat IP secara manual.",
            "Seluruh empat anggota tim telah memverifikasi kelancaran akses sistem baik melalui peramban web desktop maupun perangkat telepon pintar masing-masing."
        ],
        "box_guide": "Tangkapan layar terminal server Express berjalan aktif di port 3000 berdampingan dengan foto HP fisik yang sedang menjalankan Expo Go terhubung ke server.",
        "caption": "Gambar D1. Status aktif server backend REST API dan aplikasi mobile QuickDesk yang berjalan langsung pada perangkat telepon pintar fisik via Expo Go.",
        "ref": "Berkas konfigurasi: mobile/config.js, scripts/JALANKAN_QUICKDESK.bat, dan scripts/JALANKAN_QUICKDESK_MOBILE.bat."
    },
    {
        "section": None,
        "code": "D2",
        "title": "Kriteria D2. Git History & Balanced Team Contribution (Bobot: 7%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Pengembangan sistem QuickDesk dikelola secara kolaboratif menggunakan version control Git dengan repositori publik di GitHub (https://github.com/Johanneschristiantahun/quickdesk-app).",
            "Riwayat commit mencerminkan kontribusi aktif, seimbang, dan berkesinambungan dari seluruh empat anggota tim pengembang sesuai bidang tanggung jawabnya:",
            "- Johannes Christian Tahun (01881250050): Arsitektur backend Express, otentikasi JWT, test suite otomatis, dan integrasi sistem.",
            "- Aldrich Taqi Marvel (01881250022): Desain UI web React 19, komponen modular, dual-theme engine, dan form interaktif.",
            "- Ivan Pratama (01881250004): Klien mobile React Native Expo, mekanisme Auto-Detect IP, dan sinkronisasi cross-platform.",
            "- Darren Christian Rapang (01881250021): Skema relasional SQLite, SLA tracking, modul CSAT review, dan integrasi AI Triage.",
            "Setiap commit menggunakan pesan commit yang deskriptif dan terstandardisasi (mengikuti konvensi conventional commits), mendokumentasikan evolusi proyek secara transparan."
        ],
        "box_guide": "Tangkapan layar grafik kontribusi GitHub Insights -> Contributors dan cuplikan log terminal git log --graph --oneline.",
        "caption": "Gambar D2. Riwayat commit aktif dan grafik kontributor GitHub yang membuktikan kolaborasi seimbang seluruh anggota Kelompok 12.",
        "ref": "Tautan repositori: https://github.com/Johanneschristiantahun/quickdesk-app dan riwayat git log."
    },

    # Section E
    {
        "section": "Bagian V: Presentasi Demo & Kesiapan Tanya Jawab (Bobot: 15%)",
        "code": "E1",
        "title": "Kriteria E1. Demo Flow, Scenario & Timing (Bobot: 7%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Kelompok 12 telah menyusun dan merekayasa skenario alur live demo yang terencana rapi dengan alokasi waktu maksimal 5 menit untuk demonstrasi tatap muka (serta 30 menit untuk video rekaman menyeluruh).",
            "Urutan skenario demo mencakup:",
            "1. Menit 0.00-0.45: Pembukaan dan login fleksibel menggunakan tombol quick-switch akun demo (Mahasiswa & Admin IT).",
            "2. Menit 0.45-1.30: Demonstrasi Pusat Bantuan FAQ mandiri dengan fitur live search untuk penanganan kendala ringan secara mandiri.",
            "3. Menit 1.30-2.45: Pengajuan tiket baru dengan opsi 'Tidak tahu kategori' yang memicu AI Ticket Triage untuk mendeteksi kategori, urgensi, SLA, dan teknisi spesialis.",
            "4. Menit 2.45-3.45: Sinkronisasi interoperabilitas mobile di HP fisik via Expo Go yang langsung menampilkan tiket baru dari web secara real-time.",
            "5. Menit 3.45-5.00: Login sebagai IT Support untuk memperbarui status pengerjaan tiket, dilanjutkan pemberian rating ulasan kepuasan bintang 5 (CSAT) oleh pelapor yang langsung terakumulasi pada skor dashboard.",
            "Seluruh empat anggota tim memiliki porsi giliran berbicara yang seimbang (masing-masing ± 1.25 menit pada live demo), menjamin koordinasi tim yang solid."
        ],
        "box_guide": "Tabel rundown alur live demo 5 menit beserta pembagian giliran berbicara dan durasi waktu tiap pembicara.",
        "caption": "Gambar E1. Tabel skenario alur live demo 5 menit dan matriks pembagian waktu presentasi Kelompok 12.",
        "ref": "Dokumen panduan: docs/PANDUAN_PRESENTASI_DAN_BEDAH_KODE.md bagian Skenario Live Demo."
    },
    {
        "section": None,
        "code": "E2",
        "title": "Kriteria E2. Architecture Explanation & Technical Rationale (Bobot: 5%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Arsitektur sistem QuickDesk dirancang dengan pendekatan arsitektur berlapis (n-tier architecture) yang memisahkan lapisan presentasi, logika bisnis, dan persistensi data.",
            "Diagram arsitektur sistem memetakan hubungan antara Klien Antarmuka (Web React 19 dan Mobile Expo React Native) yang berkomunikasi melalui protokol HTTP/JSON REST API ke Express 5 API Gateway. Gateway ini mengelola transaksi CRUD ke database relasional SQLite via driver better-sqlite3 serta mengorkestrasi inferensi ke Google Gemini LLM API (dengan fallback mesin heuristik lokal).",
            "Keputusan teknologi didasari pertimbangan rekayasa yang matang: arsitektur monorepo untuk kecepatan pengembangan dan konsistensi tipe data, SQLite berbasis better-sqlite3 untuk portabilitas tanpa dependensi server database eksternal, React 19 dan React Native untuk unifikasi paradigma komponen JavaScript, serta Dual AI Engine untuk menjamin keandalan layanan dalam segala kondisi."
        ],
        "box_guide": "Bagan diagram arsitektur sistem QuickDesk beresolusi tinggi (quickdesk_architecture.png) yang memetakan klien web, mobile, Express API, SQLite, dan AI.",
        "caption": "Gambar E2. Diagram arsitektur sistem QuickDesk yang menggambarkan integrasi Web, Mobile, REST API, SQLite, dan Layanan AI.",
        "ref": "Berkas diagram: docs/design/assets/quickdesk_architecture.png dan dokumen docs/design/Kelompok12_DesignDocument.md."
    },
    {
        "section": None,
        "code": "E3",
        "title": "Kriteria E3. Technical Q&A Preparation & Code Defense (Bobot: 3%)",
        "self_assessed": "Level 4 (Excellent) - 100% Pemenuhan Kriteria",
        "desc": [
            "Seluruh anggota Kelompok 12 memiliki penguasaan menyeluruh terhadap basis kode dan keputusan desain sistem, siap menjawab dan mempertahankan solusi teknis dalam sesi tanya jawab (Q&A) dengan dosen penguji.",
            "Pembagian penguasaan modul teknis tim:",
            "- Johannes Christian Tahun (Backend & Full-Stack Lead): Menguasai arsitektur backend Express 5, autentikasi stateless JWT, enkripsi bcrypt, parameterized query safety, dan automated test suite.",
            "- Aldrich Taqi Marvel (Frontend Web Lead): Menguasai arsitektur komponen React 19, lifting state, form validation, dan dual-theme engine.",
            "- Ivan Pratama (Mobile Client Lead): Menguasai arsitektur klien Expo React Native, mekanisme Auto-Detect IP networking, dan sinkronisasi data cross-platform.",
            "- Darren Christian Rapang (Database & AI Lead): Menguasai skema database relasional SQLite, integritas foreign key, kalkulasi matriks SLA, skor CSAT, dan penanganan fallback AI Triage.",
            "Tim telah menyusun panduan bedah kode dan antisipasi pertanyaan kritis penguji secara terstruktur pada dokumen panduan presentasi."
        ],
        "box_guide": "Tabel pembagian penguasaan modul teknis tim dan ringkasan konsep tanya-jawab utama (Q&A preparation) dari dokumen panduan.",
        "caption": "Gambar E3. Matriks penguasaan modul teknis anggota tim dan ringkasan kesiapan menjawab pertanyaan dosen penguji.",
        "ref": "Dokumen persiapan: docs/PANDUAN_PRESENTASI_DAN_BEDAH_KODE.md dan docs/PANDUAN_JAWABAN_DOSEN_WEEK13.md."
    }
]

def build_document():
    root = ET.Element(wtag("document"))
    body = ET.SubElement(root, wtag("body"))
    
    # 1. Document Title
    body.append(create_p([create_run("Undergraduate Final Project Report", bold=True, size_pt=14)], align="center", space_before=100, space_after=40))
    body.append(create_p([create_run("Web and Mobile Application Development (Semester 4, 2026, UPH)", bold=False, size_pt=11.5)], align="center", space_before=0, space_after=120))
    body.append(create_p([create_run("DOKUMEN BUKTI RUBRIK PENILAIAN CAPSTONE PROJECT (UAS)", bold=True, size_pt=15)], align="center", space_before=40, space_after=160))
    
    # 2. Header Table (identical to Lab 4)
    fields = [
        ("Mata Kuliah:", "Web and Mobile Application Development (Semester 4, 2026, UPH)"),
        ("Judul Proyek:", "QuickDesk - Internal IT Helpdesk & Support Portal"),
        ("Kelompok:", "Kelompok 12"),
        ("Anggota Tim & NIM:", "1. Johannes Christian Tahun (01881250050) - Backend & Full-Stack Lead\n2. Aldrich Taqi Marvel (01881250022) - Frontend Web Lead\n3. Ivan Pratama (01881250004) - Mobile Client Lead\n4. Darren Christian Rapang (01881250021) - Database & AI Lead"),
        ("Dosen Pengampu:", "David Habsara Hareva, S.Si., MHS"),
        ("Asisten Dosen:", "Li Zhenping, Dave Jovan Tandiono"),
        ("Tanggal Penyerahan:", "Selasa, 1 Desember 2026"),
        ("Repositori GitHub:", "https://github.com/Johanneschristiantahun/quickdesk-app"),
        ("Evaluasi Mandiri:", "Level 4 (Excellent) - 100% Pemenuhan Kriteria Rubrik (Grade A)")
    ]
    body.append(create_header_table(fields))
    body.append(create_p([create_run("")], space_before=80, space_after=120))
    
    # 3. Add Criteria Sections
    for item in CRITERIA_DATA:
        if item["section"]:
            body.append(create_p([create_run(item["section"], bold=True, size_pt=13)], space_before=200, space_after=80))
            
        body.append(create_p([create_run(item["title"], bold=True, size_pt=12)], space_before=140, space_after=40))
        
        body.append(create_p([
            create_run("Evaluasi Mandiri: ", bold=True, size_pt=11),
            create_run(item["self_assessed"], bold=False, size_pt=11)
        ], space_before=20, space_after=60))
        
        body.append(create_p([create_run("Deskripsi & Justifikasi Pemenuhan Teknis:", bold=True, size_pt=11)], space_before=40, space_after=40))
        for para_text in item["desc"]:
            body.append(create_p([create_run(para_text, size_pt=11)], space_before=20, space_after=60, line_spacing=276))
            
        body.append(create_screenshot_box(item["code"], item["box_guide"]))
        
        body.append(create_p([create_run(item["caption"], italic=True, size_pt=10)], align="center", space_before=60, space_after=40))
        
        body.append(create_p([create_run(item["ref"], bold=False, italic=True, size_pt=9.5)], space_before=20, space_after=140))
        
    # Section Setup (Letter, 1-inch margins)
    sectPr = ET.SubElement(body, wtag("sectPr"))
    pgSz = ET.SubElement(sectPr, wtag("pgSz"))
    pgSz.set(wtag("w"), "12240")
    pgSz.set(wtag("h"), "15840")
    
    pgMar = ET.SubElement(sectPr, wtag("pgMar"))
    pgMar.set(wtag("top"), "1440")
    pgMar.set(wtag("right"), "1440")
    pgMar.set(wtag("bottom"), "1440")
    pgMar.set(wtag("left"), "1440")
    pgMar.set(wtag("header"), "708")
    pgMar.set(wtag("footer"), "708")
    pgMar.set(wtag("gutter"), "0")
    
    return root

def main():
    import shutil
    repo_docx = r"C:\Users\joech\Downloads\University\01_Courses_and_Academics\Web and Mobile Application Development\00_PROYEK_CAPSTONE_QUICKDESK\docs\Bukti_Rubrik_UAS_Kelompok12.docx"
    dl_docx = r"C:\Users\joech\Downloads\Bukti_Rubrik_UAS_Kelompok12.docx"
    
    print("Building clean academic document XML...")
    doc_root = build_document()
    new_doc_xml = ET.tostring(doc_root, encoding="utf-8", xml_declaration=True)
    
    with open(repo_docx, "rb") as f:
        src_bytes = f.read()
    zin = zipfile.ZipFile(io.BytesIO(src_bytes), "r")
    
    styles_xml = zin.read("word/styles.xml").decode("utf-8")
    styles_xml = styles_xml.replace('w:ascii="Calibri"', 'w:ascii="Times New Roman"')
    styles_xml = styles_xml.replace('w:hAnsi="Calibri"', 'w:hAnsi="Times New Roman"')
    styles_xml = styles_xml.replace('w:cs="Calibri"', 'w:cs="Times New Roman"')
    styles_xml = styles_xml.replace('w:val="Calibri"', 'w:val="Times New Roman"')
    
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            if item.filename == "word/document.xml":
                zout.writestr(item, new_doc_xml)
            elif item.filename == "word/styles.xml":
                zout.writestr(item, styles_xml.encode("utf-8"))
            else:
                zout.writestr(item, zin.read(item.filename))
                
    zin.close()
    
    with open(repo_docx, "wb") as f:
        f.write(buf.getvalue())
    print("Successfully generated clean academic docx:", repo_docx)
    
    shutil.copy2(repo_docx, dl_docx)
    print("Successfully copied to:", dl_docx)

if __name__ == "__main__":
    main()
