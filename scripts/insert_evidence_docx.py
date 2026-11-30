# -*- coding: utf-8 -*-
import io, os, shutil, struct, zipfile, xml.etree.ElementTree as ET

W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
WP_NS = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main"
PIC_NS = "http://schemas.openxmlformats.org/drawingml/2006/picture"
R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"

ET.register_namespace("w", W_NS)
ET.register_namespace("wp", WP_NS)
ET.register_namespace("a", A_NS)
ET.register_namespace("pic", PIC_NS)
ET.register_namespace("r", R_NS)

def wtag(name):
    return f"{{{W_NS}}}{name}"

def get_image_info(path):
    with open(path, "rb") as f:
        data = f.read(1024)
        if data.startswith(b"\x89PNG\r\n\x1a\n"):
            w, h = struct.unpack(">II", data[16:24])
            return "png", w, h
        elif data.startswith(b"\xff\xd8"):
            f.seek(0)
            b = f.read()
            size = len(b)
            idx = 2
            while idx < size - 8:
                if b[idx] == 0xff and b[idx+1] in (0xc0, 0xc2):
                    h, w = struct.unpack(">HH", b[idx+5:idx+9])
                    return "jpeg", w, h
                idx += 1
            return "jpeg", 800, 600
    return "png", 800, 600

def calc_emu(w_px, h_px, max_w_in=5.8, max_h_in=3.6):
    max_cx = int(max_w_in * 914400)
    max_cy = int(max_h_in * 914400)
    cx = max_cx
    cy = int(cx * h_px / w_px)
    if cy > max_cy:
        cy = max_cy
        cx = int(cy * w_px / h_px)
    return cx, cy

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

def create_p(runs, align="left", space_before=40, space_after=80, line_spacing=276, left_indent=0, keep_next=False, page_break_before=False):
    p = ET.Element(wtag("p"))
    pPr = ET.SubElement(p, wtag("pPr"))
    
    if keep_next:
        ET.SubElement(pPr, wtag("keepNext"))
    if page_break_before:
        ET.SubElement(pPr, wtag("pageBreakBefore"))
        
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

def create_page_break_p():
    p = ET.Element(wtag("p"))
    r = ET.SubElement(p, wtag("r"))
    br = ET.SubElement(r, wtag("br"))
    br.set(wtag("type"), "page")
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
        trHeight.set(wtag("val"), "360")
        
        # cell 1 (label) - 11 pt Bold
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
        p1.append(create_run(label, bold=True, size_pt=11))
        
        # cell 2 (value) - 11 pt Regular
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
            p2.append(create_run(vl, bold=False, size_pt=11))
            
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

def create_image_drawing_p(rid, cx, cy, doc_id, name):
    p = ET.Element(wtag("p"))
    pPr = ET.SubElement(p, wtag("pPr"))
    jc = ET.SubElement(pPr, wtag("jc"))
    jc.set(wtag("val"), "center")
    sp = ET.SubElement(pPr, wtag("spacing"))
    sp.set(wtag("before"), "60")
    sp.set(wtag("after"), "40")
    
    r = ET.SubElement(p, wtag("r"))
    drawing = ET.SubElement(r, wtag("drawing"))
    
    inline = ET.SubElement(drawing, f"{{{WP_NS}}}inline")
    inline.set("distT", "0")
    inline.set("distB", "0")
    inline.set("distL", "0")
    inline.set("distR", "0")
    
    extent = ET.SubElement(inline, f"{{{WP_NS}}}extent")
    extent.set("cx", str(cx))
    extent.set("cy", str(cy))
    
    effectExtent = ET.SubElement(inline, f"{{{WP_NS}}}effectExtent")
    effectExtent.set("l", "0")
    effectExtent.set("t", "0")
    effectExtent.set("r", "0")
    effectExtent.set("b", "0")
    
    docPr = ET.SubElement(inline, f"{{{WP_NS}}}docPr")
    docPr.set("id", str(doc_id))
    docPr.set("name", name)
    
    cNvGraphicFramePr = ET.SubElement(inline, f"{{{WP_NS}}}cNvGraphicFramePr")
    graphicFrameLocks = ET.SubElement(cNvGraphicFramePr, f"{{{A_NS}}}graphicFrameLocks")
    graphicFrameLocks.set("noChangeAspect", "1")
    
    graphic = ET.SubElement(inline, f"{{{A_NS}}}graphic")
    graphicData = ET.SubElement(graphic, f"{{{A_NS}}}graphicData")
    graphicData.set("uri", "http://schemas.openxmlformats.org/drawingml/2006/picture")
    
    pic = ET.SubElement(graphicData, f"{{{PIC_NS}}}pic")
    nvPicPr = ET.SubElement(pic, f"{{{PIC_NS}}}nvPicPr")
    cNvPr = ET.SubElement(nvPicPr, f"{{{PIC_NS}}}cNvPr")
    cNvPr.set("id", str(doc_id))
    cNvPr.set("name", name)
    ET.SubElement(nvPicPr, f"{{{PIC_NS}}}cNvPicPr")
    
    blipFill = ET.SubElement(pic, f"{{{PIC_NS}}}blipFill")
    blip = ET.SubElement(blipFill, f"{{{A_NS}}}blip")
    blip.set(f"{{{R_NS}}}embed", rid)
    stretch = ET.SubElement(blipFill, f"{{{A_NS}}}stretch")
    ET.SubElement(stretch, f"{{{A_NS}}}fillRect")
    
    spPr = ET.SubElement(pic, f"{{{PIC_NS}}}spPr")
    xfrm = ET.SubElement(spPr, f"{{{A_NS}}}xfrm")
    off = ET.SubElement(xfrm, f"{{{A_NS}}}off")
    off.set("x", "0")
    off.set("y", "0")
    ext = ET.SubElement(xfrm, f"{{{A_NS}}}ext")
    ext.set("cx", str(cx))
    ext.set("cy", str(cy))
    prstGeom = ET.SubElement(spPr, f"{{{A_NS}}}prstGeom")
    prstGeom.set("prst", "rect")
    ET.SubElement(prstGeom, f"{{{A_NS}}}avLst")
    
    return p

ALL_EVIDENCE_SPECS = {
    "A1": (["Bukti_A1_Web_Mobile_Sync.png", "Bukti_A1_Web_Mobile_Sync_Hp.jpg", "Screenshot A1.png", "Screenshot A1.jpeg"], "media/image_A1.png", "rId113", 113),
    "A2": (["Screenshot 1.jpeg", "Bukti_A2.png"], "media/image_A2.jpeg", "rId101", 101),
    "A3": (["Bukti_A3_Error_Handling.png", "Screenshot A3.png"], "media/image_A3.png", "rId108", 108),
    "B1": (["Bukti_B1_React_Components.png", "Screenshot B1.png"], "media/image_B1.png", "rId109", 109),
    "B2": (["Bukti_B2_REST_API.png", "Screenshot B2.png"], "media/image_B2.png", "rId110", 110),
    "B3": (["Struktur Monorepo Bersih.png", "Bukti_B3.png"], "media/image_B3.png", "rId102", 102),
    "C1": (["Pengujian Otomatis.png", "Bukti_C1.png"], "media/image_C1.png", "rId103", 103),
    "C2": (["Keamanan Auth JWT.png", "Bukti_C2.png"], "media/image_C2.png", "rId104", 104),
    "C3": (["Screenshot 2.jpeg", "Bukti_C3.png"], "media/image_C3.jpeg", "rId105", 105),
    "D1": (["Bukti_D1_Live_App.png", "Bukti_A1_Web_Mobile_Sync_Laptop.png", "Screenshot D1.png", "Screenshot D1.jpeg"], "media/image_D1.png", "rId114", 114),
    "D2": (["Screenshot 3.jpeg", "Bukti_D2.png"], "media/image_D2.jpeg", "rId106", 106),
    "E1": (["Bukti_E1_Demo_Flow.png", "Screenshot E1.png"], "media/image_E1.png", "rId111", 111),
    "E2": (["quickdesk_architecture.png", "Bukti_E2.png"], "media/image_E2.png", "rId107", 107),
    "E3": (["Bukti_E3_QA_Defense.png", "Screenshot E3.png"], "media/image_E3.png", "rId112", 112)
}

def resolve_evidence_map(evid_dir):
    ev_map = {}
    for code, (fnames, zip_target, rid, doc_id) in ALL_EVIDENCE_SPECS.items():
        for fn in fnames:
            if os.path.exists(os.path.join(evid_dir, fn)):
                ev_map[code] = (fn, zip_target, rid, doc_id)
                break
    return ev_map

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
        "caption": "Gambar A2. Skema relasional tabel SQLite dan parameterized seeder pada berkas backend/seed.js yang menjamin persistensi data pengguna dan tiket.",
        "ref": "Berkas rujukan: backend/server.js (rute /api/tickets POST, GET, PATCH, DELETE) dan skema database backend/seed.js."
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
        "caption": "Gambar B3. Struktur monorepo QuickDesk di VS Code yang terorganisasi rapi (backend, frontend, mobile, docs, scripts).",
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
        "caption": "Gambar C1. Eksekusi pengujian otomatis API QuickDesk pada terminal Windows PowerShell dengan status 10/10 pengujian lolos 100%.",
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
        "caption": "Gambar C2. Middleware proteksi rute requireAuth pada backend/server.js yang memverifikasi header Bearer JWT dan integritas tanda tangan token.",
        "ref": "Berkas rujukan: backend/server.js (fungsi authenticateToken / requireAuth) dan frontend/src/context/AuthContext.jsx."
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
        "caption": "Gambar C3. Antarmuka formulir pengajuan tiket saat opsi asistensi aktif dan kartu QuickDesk Smart AI Triage menghasilkan rekomendasi kategori, urgensi, SLA, dan teknisi spesialis.",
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
        "caption": "Gambar D2. Daftar kontributor repositori GitHub yang membuktikan kontribusi aktif dari keempat anggota tim (Johannes, Ivan, Darren, dan Aldrich).",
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

def build_document(evid_dir, ev_map):
    root = ET.Element(wtag("document"))
    body = ET.SubElement(root, wtag("body"))
    
    # -------------------------------------------------------------
    # COVER / HEADER
    # Heading: 14 pt Bold
    # Sub Heading: 12 pt Regular
    # Title / Topic: 12 pt Bold
    # -------------------------------------------------------------
    body.append(create_p([create_run("UNDERGRADUATE FINAL PROJECT REPORT", bold=True, size_pt=14)], align="center", space_before=180, space_after=50, keep_next=True))
    body.append(create_p([create_run("Web and Mobile Application Development (Semester 4, 2026, UPH)", bold=False, size_pt=12)], align="center", space_before=0, space_after=60, keep_next=True))
    body.append(create_p([create_run("DOKUMEN BUKTI RUBRIK PENILAIAN CAPSTONE PROJECT (UAS)", bold=True, size_pt=12)], align="center", space_before=30, space_after=200, keep_next=True))
    
    # Header Table: 11 pt Bold / 11 pt Regular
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
    
    # Dedicated page break after Cover Page
    body.append(create_page_break_p())
    
    # -------------------------------------------------------------
    # CRITERIA SECTIONS
    # Major Section Heading: 14 pt Bold
    # Topic / Criterion: 12 pt Bold
    # Sub-label & Header: 11 pt Bold
    # Body Text: 11 pt Regular (Line spacing 1.15, space before 30, after 80)
    # -------------------------------------------------------------
    for item in CRITERIA_DATA:
        # Major Section Heading: 14 pt Bold
        if item["section"]:
            body.append(create_p([create_run(item["section"], bold=True, size_pt=14)], space_before=360, space_after=120, keep_next=True))
            
        # Topic / Criterion Heading: 12 pt Bold
        body.append(create_p([create_run(item["title"], bold=True, size_pt=12)], space_before=200, space_after=60, keep_next=True))
        
        # Evaluasi Mandiri: 11 pt Bold
        body.append(create_p([
            create_run("Evaluasi Mandiri: ", bold=True, size_pt=11),
            create_run(item["self_assessed"], bold=False, size_pt=11)
        ], space_before=30, space_after=50, keep_next=True))
        
        # Deskripsi Header: 11 pt Bold
        body.append(create_p([create_run("Deskripsi & Justifikasi Pemenuhan Teknis:", bold=True, size_pt=11)], space_before=40, space_after=30, keep_next=True))
        
        # Body text: 11 pt Regular
        for para_text in item["desc"]:
            body.append(create_p([create_run(para_text, size_pt=11)], space_before=30, space_after=80, line_spacing=276))
            
        code = item["code"]
        if code in ev_map:
            src_fname, zip_target, rid, doc_id = ev_map[code]
            img_path = os.path.join(evid_dir, src_fname)
            fmt, w_px, h_px = get_image_info(img_path)
            cx, cy = calc_emu(w_px, h_px)
            body.append(create_image_drawing_p(rid, cx, cy, doc_id, f"Picture_{code}"))
        else:
            body.append(create_screenshot_box(code, item["box_guide"]))
            
        # Caption: 10.5 pt Italic
        body.append(create_p([create_run(item["caption"], italic=True, size_pt=10.5)], align="center", space_before=60, space_after=40, keep_next=True))
        
        # Reference: 10 pt Regular/Italic (generous enter before next topic)
        body.append(create_p([create_run(item["ref"], bold=False, italic=True, size_pt=10)], space_before=20, space_after=240))
        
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
    evid_dir = r"C:\Users\joech\Downloads\Final Project Evidence"
    repo_docx = r"C:\Users\joech\Downloads\University\01_Courses_and_Academics\Web and Mobile Application Development\00_PROYEK_CAPSTONE_QUICKDESK\docs\Bukti_Rubrik_UAS_Kelompok12.docx"
    repo_alt_docx = r"C:\Users\joech\Downloads\University\01_Courses_and_Academics\Web and Mobile Application Development\00_PROYEK_CAPSTONE_QUICKDESK\docs\UNDERGRADUATE FINAL PROJECT REPORT.docx"
    dl_docx = r"C:\Users\joech\Downloads\Bukti_Rubrik_UAS_Kelompok12.docx"
    dl_alt_docx = r"C:\Users\joech\Downloads\UNDERGRADUATE FINAL PROJECT REPORT.docx"
    docs_evid_dir = r"C:\Users\joech\Downloads\University\01_Courses_and_Academics\Web and Mobile Application Development\00_PROYEK_CAPSTONE_QUICKDESK\docs\evidence"
    
    if not os.path.exists(docs_evid_dir):
        os.makedirs(docs_evid_dir, exist_ok=True)
    for f in os.listdir(evid_dir):
        shutil.copy2(os.path.join(evid_dir, f), os.path.join(docs_evid_dir, f))
    
    ev_map = resolve_evidence_map(evid_dir)
    print(f"Resolved evidence images: {len(ev_map)}/14 criteria found: {sorted(list(ev_map.keys()))}")
    
    print("Building document XML with exact user font hierarchy (Cover 14/12, Headings 14, Topic 12, Body 11)...")
    doc_root = build_document(evid_dir, ev_map)
    new_doc_xml = ET.tostring(doc_root, encoding="utf-8", xml_declaration=True)
    
    with open(repo_docx, "rb") as f:
        src_bytes = f.read()
    zin = zipfile.ZipFile(io.BytesIO(src_bytes), "r")
    
    ct_xml = zin.read("[Content_Types].xml").decode("utf-8")
    if 'Extension="png"' not in ct_xml:
        ct_xml = ct_xml.replace('</Types>', '<Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="jpg" ContentType="image/jpeg"/></Types>')
        
    rels_xml = zin.read("word/_rels/document.xml.rels").decode("utf-8")
    for code, (src_fname, zip_target, rid, doc_id) in ev_map.items():
        if f'Id="{rid}"' not in rels_xml:
            rel_entry = f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="{zip_target}"/>'
            rels_xml = rels_xml.replace('</Relationships>', f'{rel_entry}</Relationships>')
            
    buf = io.BytesIO()
    existing_targets = {f"word/{t[1]}" for t in ev_map.values()}
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            if item.filename == "word/document.xml":
                zout.writestr(item, new_doc_xml)
            elif item.filename == "[Content_Types].xml":
                zout.writestr(item, ct_xml.encode("utf-8"))
            elif item.filename == "word/_rels/document.xml.rels":
                zout.writestr(item, rels_xml.encode("utf-8"))
            elif item.filename in existing_targets:
                continue
            else:
                zout.writestr(item, zin.read(item.filename))
                
        for code, (src_fname, zip_target, rid, doc_id) in ev_map.items():
            img_path = os.path.join(evid_dir, src_fname)
            with open(img_path, "rb") as im_f:
                zout.writestr(f"word/{zip_target}", im_f.read())
            
    zin.close()
    
    with open(repo_docx, "wb") as f:
        f.write(buf.getvalue())
    print("Updated repository docx:", repo_docx)
    
    shutil.copy2(repo_docx, repo_alt_docx)
    print("Updated repository alt docx:", repo_alt_docx)
    
    shutil.copy2(repo_docx, dl_docx)
    print("Updated Downloads docx:", dl_docx)
    
    shutil.copy2(repo_docx, dl_alt_docx)
    print("Updated Downloads alt docx:", dl_alt_docx)
    
    # Rebuild distribution zip archive
    repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    zip_path = os.path.join(repo_root, "docs", "archives", "QuickDesk_Kelompok12_Week13.zip")
    dl_zip_path = r"C:\Users\joech\Downloads\QuickDesk_Kelompok12_Week13.zip"
    
    EXCLUDE_DIRS = {".git", ".gemini", "node_modules", ".expo", ".next", "dist", "build", "__pycache__"}
    EXCLUDE_EXTS = {".log", ".tmp"}
    
    os.makedirs(os.path.dirname(zip_path), exist_ok=True)
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for root, dirs, files in os.walk(repo_root):
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
            for file in files:
                ext = os.path.splitext(file)[1].lower()
                if ext in EXCLUDE_EXTS:
                    continue
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, repo_root).replace("\\", "/")
                if rel_path.startswith("docs/archives/"):
                    continue
                z.write(full_path, rel_path)
                
    shutil.copy2(zip_path, dl_zip_path)
    print(f"Updated distribution zip: {zip_path} ({os.path.getsize(zip_path)} bytes)")
    print(f"Updated Downloads zip: {dl_zip_path}")

if __name__ == "__main__":
    main()
