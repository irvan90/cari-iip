# Product Requirements Document (PRD)

## CARI·IIP — Fase 1 Interactive Demo (Opsi B: Real Context-Aware Vector Search Tanpa LLM)

* **Nama Aplikasi:** **CARI·IIP** (*Context-Aware Retrieval Intelligence — Internal Information Portal*)
* **Tim Pemilik:** IIP (Internal Information Portal)
* **Versi Dokumen:** 1.3 (Updated: Rebranding CARI·IIP, Spesifikasi Logo/App Icon & Aset SVG)
* **Target Deployment:** Vercel (Hobby / Free Tier) + Qdrant Cloud (Free Forever Tier)
* **Design System Acuan:** Atlassian Clear Work (`version: alpha`)
* **Status:** Draft Siap Eksekusi
* **Tipe Lingkungan:** Public Sandbox (100% Data Dummy, Tanpa Kredensial/Data Kantor)

---

## 1. Ringkasan Eksekutif & Tujuan

Dokumen ini merinci kebutuhan produk, arsitektur teknis, identitas merek, dan spesifikasi desain visual untuk membangun aplikasi demo interaktif **CARI·IIP (Fase 1)** yang dapat diakses langsung secara publik melalui link Vercel oleh reviewer, pimpinan, dan anggota tim dalam rangka **submit ide** tim **IIP (Internal Information Portal)**.

Nama **CARI·IIP** (*Context-Aware Retrieval Intelligence — Internal Information Portal*) mencerminkan fungsi inti produk secara langsung: portal pencarian pengetahuan internal yang kontekstual, presisi, dan kolaboratif. Berbeda dari prototipe simulasi lokal, **Opsi B** mengimplementasikan **mesin pencarian vektor sungguhan (*Real Hybrid Semantic Vector Search*) tanpa LLM** menggunakan **Next.js (Vercel)** dan **Qdrant Cloud** dengan fitur **Cloud Inference** bawaan. Pendekatan ini membuktikan tiga hal penting secara nyata:

1. **Validasi UX & Tata Kelola:** Membuktikan alur kerja *Dynamic Scope* ala NotebookLM, *parsing* Postman JSON, isolasi `Draft` vs `Published`, serta *guardrail* keamanan *Zero-Secret Policy* dengan kualitas antarmuka standar *enterprise* (**Atlassian Clear Work**).
2. **Pembuktian Teknis Fase 1 (Zero-Hallucination & Hemat Biaya):** Membuktikan bahwa pencarian dokumentasi teknis bisa *context-aware* (paham sinonim & maksud kalimat Bahasa Indonesia/Inggris) dengan latensi instan dan **0% risiko halusinasi** sebelum memutuskan investasi biaya LLM di Fase 2.
3. **Anti Vendor Lock-In (Siap On-Premise):** Karena Qdrant bersifat **100% open-source**, arsitektur demo ini dapat langsung dipindahkan ke server internal perusahaan (Docker/Kubernetes) saat ide disetujui tanpa mengubah logika pencarian maupun struktur aplikasi.

---

## 2. Target Pengguna Demo (Personas)

Karena link demo akan dibagikan pada tahap submit ide, pengguna utamanya adalah reviewer yang mencoba aplikasi secara mandiri tanpa pendampingan langsung:

| Persona | Tujuan Saat Membuka Link Demo | Kebutuhan Utama di UI |
| :--- | :--- | :--- |
| **Reviewer / Manajemen / Juri Ide** | Mengevaluasi nilai bisnis, keamanan konsep, dan realisme teknis dalam waktu 3–5 menit. | Panduan skenario uji coba yang jelas, tanpa proses registrasi/login yang rumit, serta indikator jelas bahwa ini adalah *Real Vector Search*. |
| **Lead Engineer / Tech Reviewer** | Menguji apakah pencarian benar-benar *semantic* (bukan *Ctrl+F*), akurat untuk endpoint API/IP server, serta mengecek *governance* & kesiapan *on-premise*. | Panel inspeksi hasil retrieval (skor RRF, *Qdrant payload filter*, dan struktur *contextual chunk*). |
| **Simulasi Contributor (Admin)** | Menguji kemudahan input dokumen Markdown, upload Postman JSON, toggle `Draft`/`Published`, dan deteksi *secret*. | Tombol pindah peran (*role switcher*) instan ke mode Admin. |
| **Simulasi Member (Viewer)** | Memastikan anggota biasa tidak bisa melihat dokumen `Draft` dan tidak bisa mengubah data. | Tombol pindah peran instan ke mode Viewer. |

---

## 3. Ruang Lingkup Produk (Scope)

### 3.1. Masuk Ruang Lingkup (In-Scope — Opsi B)

* **Real Hybrid Vector Search (Tanpa LLM):** Pencarian semantik (Dense Vector dengan *Qdrant Cloud Inference* model `intfloat/multilingual-e5-small`) digabung dengan pencarian kata kunci presisi (Sparse Vector `qdrant/bm25`) lalu digabungkan menggunakan **Reciprocal Rank Fusion (RRF)** di Qdrant.
* **Contextual Chunking:** Pemecahan dokumen berdasarkan struktur heading/endpoint dengan sisipan konteks project dan nama dokumen di setiap *chunk*.
* **Dynamic Scope Filter:** Pemilihan project atau dokumen individual di sidebar kiri yang langsung diterjemahkan menjadi **Qdrant Payload Filter** (`must` + `match.any`) pada tahap *prefetch*.
* **Multi-Format Input:** In-app Markdown Editor, upload `.md`, auto-parser **Postman Collection `.json`**, dan ekstraksi teks `.pdf` sederhana.
* **Tata Kelola `Draft` vs `Published`:** Sinkronisasi nyata ke *Vector DB*—dokumen `Draft` hanya tersimpan di PostgreSQL, sedangkan `Published` langsung di-*chunk* dan di-*upsert* sebagai *points* ke Qdrant.
* **Zero-Secret Policy Guardrail:** Validasi otomatis (client & server) untuk memblokir publikasi jika terdeteksi pola password, API key, token, atau *connection string*.
* **Fitur Khusus Sandbox Submit Ide:** Role Switcher (Admin/Viewer), Panel Panduan 4 Skenario Uji Coba, Label Data Dummy, dan tombol *Reset Sandbox*.
* **Identitas Merek & Design System:** Penggunaan logo/ikon **CARI·IIP** serta seluruh halaman dan komponen wajib mengikuti token dan prinsip **Atlassian Clear Work** (lihat Bagian 8).

### 3.2. Di Luar Ruang Lingkup (Out-of-Scope — Ditunda ke Fase 2 / Produksi)

* **Generasi Jawaban via LLM (Chat Multi-Turn / Summarization):** Sengaja tidak diaktifkan di Fase 1 agar 0% halusinasi dan 0 biaya token LLM (ditampilkan hanya sebagai pratinjau *roadmap* Fase 2).
* **SSO / Autentikasi Akun Asli Kantor:** Diganti *Role Switcher* simulasi agar reviewer langsung bisa mencoba tanpa hambatan login.
* **Auto-Sync Git Webhook & Parsing `.xlsx`/`.docx`/OCR:** Masuk rencana Fase 2.
* **Penyimpanan Data Asli Perusahaan:** Dilarang keras pada lingkungan demo Vercel publik ini.

---

## 4. Functional Requirements (FR)

### FR-01: Dynamic Scope Selection (Sidebar Kiri)

* **Deskripsi:** Pengguna dapat mencentang atau menghapus centang pada level **Project** maupun **Dokumen individual** yang berstatus `Published`.
* **Aturan Bisnis:**
  * Dokumen berstatus `Draft` tampil dalam kondisi terkunci (*disabled*) pada mode Admin dan tidak tampil sama sekali pada mode Viewer.
  * Tersedia tombol cepat **"Pilih Semua"** dan **"Reset Scope"**.
* **Acceptance Criteria:**
  * Ketika project `Core Infrastructure` tidak dicentang, pencarian kata *"IP server staging"* tidak boleh mengembalikan potongan dari dokumen `Server_Metadata_Inventory.md` karena tersaring langsung di level *Qdrant Payload Filter*.

### FR-02: Real Context-Aware Hybrid Search (Tanpa LLM)

* **Deskripsi:** Antarmuka utama bergaya **Smart Search Panel** (bukan *generative chat* yang mengarang jawaban). Pengguna mengetik pertanyaan dalam bahasa alami (contoh: *"gimana cara kirim notifikasi kalau merchant timeout?"*), lalu sistem menampilkan **Top-5 kartu potongan dokumen asli** paling relevan.
* **Detail Tampilan Hasil Pencarian:**
  * Menampilkan **Judul Dokumen**, **Chip Project**, **Nama Bagian/Endpoint**, **Skor Relevansi (RRF Hybrid Score)**, dan isi potongan teks asli (Markdown/JSON terformat rapi).
  * Tombol **"Buka Dokumen Lengkap"** yang membuka *slide-over viewer* dan menyorot bagian terkait.
  * Tombol **"Inspeksi Qdrant Query"** (khusus pembuktian teknis ke reviewer): menampilkan *payload filter* JSON yang dikirim ke Qdrant, strategi fusion (`dense` + `bm25` via `RRF`), waktu eksekusi (ms), dan *contextual header* dari *chunk*.
  * **Zero-Match / Out-of-Scope Handling:** Jika tidak ada hasil yang lolos seleksi atau *scope* kosong, sistem menampilkan status *"Informasi tidak ditemukan pada cakupan dokumen aktif"* beserta saran pengecekan filter atau status `Draft`.
* **Acceptance Criteria:**
  * Pencarian dengan sinonim Bahasa Indonesia yang tidak persis sama dengan isi teks (misal mencari *"cara bayar pakai QR"* terhadap dokumen berbahasa Inggris `"payment_method": "QRIS"`) tetap mengembalikan hasil yang tepat di peringkat 1–2 berkat `intfloat/multilingual-e5-small`.
  * Pencarian string presisi seperti `10.24.10.15` atau `X-Idempotency-Key` tetap akurat berkat komponen Sparse `qdrant/bm25`.

### FR-03: Knowledge Management & Ingestion Pipeline

* **Deskripsi:** Pada mode Admin, pengguna dapat menambah, menyunting, dan menghapus dokumen serta menambah kategori Project baru.
* **Dukungan Format:**
  1. **Markdown (`.md`) / In-App Editor:** Input manual atau unggah file `.md`/`.txt`.
  2. **Postman Collection (`.json`):** Parser otomatis membaca skema Postman Collection v2.0/v2.1 (termasuk folder bersarang), mengekstrak *HTTP Method*, *URL*, *Headers*, *Description*, dan *Request Body*, lalu mengubahnya menjadi Markdown terstruktur per endpoint. Tersedia tombol **"Muat Contoh Postman JSON"** untuk mempermudah reviewer.
  3. **PDF Berbasis Teks (`.pdf`):** Ekstraksi teks di sisi server (maksimal ukuran file 2 MB untuk batas demo).
* **Acceptance Criteria:**
  * Mengunggah file Postman JSON menghasilkan satu *chunk* (satu *point* Qdrant) tersendiri per endpoint sehingga hasil pencarian endpoint selalu utuh bersama header dan payload-nya.

### FR-04: Governance Lifecycle (`Draft` vs `Published`) & Qdrant Sync

* **Deskripsi:** Setiap dokumen memiliki status `draft` atau `published`.
* **Aturan Sinkronisasi:**
  * **Simpan sebagai `Draft`:** Hanya disimpan di PostgreSQL. Tidak ada *point* yang dikirim ke Qdrant.
  * **Ubah ke `Published` (atau Edit dokumen `Published`):** Sistem menjalankan *Zero-Secret Scanner*, menghapus *points* lama di Qdrant berdasarkan filter `docId`, melakukan *Contextual Chunking*, lalu meng-*upsert* seluruh *points* baru ke Qdrant dengan `wait: true`.
  * **Tarik ke `Draft` atau Hapus Dokumen:** Sistem segera menghapus seluruh *points* di Qdrant yang memiliki payload `docId` terkait.
* **Acceptance Criteria:**
  * Dokumen dummy `Rencana Migrasi Payment Engine v3` awalnya berstatus `Draft` sehingga tidak muncul saat dicari. Begitu reviewer menekan tombol **Publish**, dalam < 3 detik pencarian *"migrasi kafka v3"* langsung menemukan dokumen tersebut.

### FR-05: Zero-Secret Policy Guardrail

* **Deskripsi:** Mencegah kebocoran kredensial sensitif masuk ke *Vector Database*.
* **Pola yang Dideteksi (Client & Server-side Regex):**
  * `password=...`, `passwd:...`, `pwd=...` (kecuali placeholder dalam tanda `<...>`)
  * `api_key=...`, `secret_key=...`, `client_secret=...`, `access_token=...`
  * Token berformat `sk-...` atau hardcoded `Bearer <token panjang>`
  * Blok `-----BEGIN ... PRIVATE KEY-----`
  * Database URI dengan password (`postgresql://user:pass@host`)
* **Acceptance Criteria:**
  * Jika ditemukan pola rahasia, tombol **Publish** dinonaktifkan di UI (peringatan visual memakai warna `error: #D04437`) dan API server menolak permintaan dengan HTTP `422 Unprocessable Entity` disertai daftar temuan.

### FR-06: Fitur Khusus Sandbox Submit Ide

1. **Role Switcher Instan:** Toggle `Admin / Contributor` vs `Member / Viewer` di header atas (tanpa perlu logout/login).
2. **Widget "Panduan Uji Coba (4 Skenario)":** Panel interaktif yang bisa dibuka/tutup dengan tombol aksi cepat bagi reviewer:
   * *Skenario 1 (Semantic Search):* Uji pertanyaan kontekstual lintas bahasa & sinonim.
   * *Skenario 2 (Dynamic Scope):* Matikan filter project dan lihat hasil pencarian terisolasi.
   * *Skenario 3 (Draft vs Published):* Cari dokumen Draft, lalu Publish dan cari ulang.
   * *Skenario 4 (Postman & Zero-Secret):* Uji auto-parse JSON Postman dan uji pemblokiran `password=rahasia123`.
3. **Banner Sandbox & Tombol Reset Data Dummy:** Menampilkan chip *"Mode Demo — 100% Data Dummy"* dan tombol *"Reset ke Data Awal"* untuk mengembalikan isi database PostgreSQL dan *collection* Qdrant ke kondisi *seed* awal (dilengkapi *rate limit*).

---

## 5. Arsitektur Teknis & Tech Stack (Vercel + Qdrant Cloud Free Tier)

### 5.1. Pilihan Tech Stack

* **Framework Full-Stack:** Next.js 15+ (App Router, TypeScript) — di-host di **Vercel (Free Tier)**.
* **UI & Styling:** Tailwind CSS (dikonfigurasi dengan *custom CSS variables / theme tokens* **Atlassian Clear Work**) + Lucide React Icons + aset SVG logo **CARI·IIP**.
* **Vector Database & Built-in Inference:** **Qdrant Cloud (Free Forever Tier — 1 GB RAM, 4 GB Disk)** via SDK resmi `@qdrant/js-client-rest`
  * **Nama Collection:** `cari_iip_chunks`
  * **Named Dense Vector (`dense`):** Model `intfloat/multilingual-e5-small` (384 dimensi, `Cosine` distance) melalui **Qdrant Cloud Inference** (gratis tanpa biaya token & tanpa API key pihak ketiga, kuat untuk Bahasa Indonesia + istilah teknis Inggris).
  * **Named Sparse Vector (`bm25`):** Model `qdrant/bm25` dengan `modifier: "idf"` (berjalan langsung di dalam cluster Qdrant untuk presisi IP, port, kode error, dan nama endpoint).
  * **Hybrid Fusion:** **Reciprocal Rank Fusion (`rrf`)** melalui Qdrant Query API (`prefetch` + `fusion: "rrf"`).
* **Metadata & Document Store:** **Neon PostgreSQL (Free Tier)** menggunakan Drizzle ORM / Prisma. *(Dipilih dibanding Supabase Free Tier agar database demo tidak otomatis pause/tidur permanen jika link tidak dibuka reviewer lebih dari 7 hari).*
* **PDF Parser:** `unpdf` (kompatibel dengan lingkungan Serverless Vercel).

### 5.2. Alur Kerja Sistem

#### A. Alur Ingestion (Saat Publish Dokumen)

```text
[User Admin Klik Publish]
   │
   ▼
[Server API: Validasi Zero-Secret Regex] ──(Terdeteksi Secret)──▶ [HTTP 422 Blocked]
   │ (Lolos)
   ▼
[Simpan / Update Dokumen di Neon PostgreSQL (status = 'published')]
   │
   ▼
[Qdrant client.delete(): Hapus semua point dengan filter payload docId]
   │
   ▼
[Contextual Chunker: Pecah per Heading (##) / Endpoint + Sisipkan Header Konteks]
   │
   ▼
[Qdrant client.upsert() (wait: true) -> Auto-Embed Cloud Inference (dense + bm25) & Simpan Payload]
```

#### B. Alur Pencarian (Saat Query)

```text
[User Ketik Query + Pilih Project/Dokumen di Dynamic Scope]
   │
   ▼
[POST /api/search { query, selectedDocIds }]
   │
   ▼
[Bangun Qdrant Filter: status = "published" AND docId IN selectedDocIds]
   │
   ▼
[Qdrant client.query() dengan 2 Prefetch Paralel + Filter]
   ├── Prefetch 1 (using: "dense"): intfloat/multilingual-e5-small (top 15, score_threshold)
   └── Prefetch 2 (using: "bm25"):  qdrant/bm25 (top 15)
   │
   ▼
[Qdrant Fusion: Reciprocal Rank Fusion (RRF) -> Top-5 Points + Skor + Latency (ms)]
   │
   ▼
[UI Render Kartu Sumber Asli + Tombol Buka Dokumen & Inspeksi Qdrant Query]
```

### 5.3. Strategi Contextual Chunking

Agar pencarian tetap *context-aware* tanpa LLM, setiap potongan dokumen yang dikirim ke Qdrant untuk di-*embed* (`dense` dan `bm25`) wajib diawali *context prefix*:

```text
[Project: Payment Gateway | Dokumen: Payment_API_v2.postman_collection.json | Tipe: Postman API | Bagian: POST Create Transaction]
Endpoint: POST https://api-stg.internal.co.id/payment/v2/transactions
Headers: X-Idempotency-Key, Authorization: Bearer <JWT_FROM_AUTH_SERVICE>
Request Body: {"merchant_order_id": "ORD-2026-99120", "amount": 150000, "payment_method": "QRIS", ...}
```

---

## 6. Skema Data, Konfigurasi Qdrant & Kontrak API

### 6.1. Skema Tabel Neon PostgreSQL (Metadata & Dokumen Lengkap)

**Tabel `projects`**

| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `id` | `text` (PK) | Contoh: `proj-payment` |
| `name` | `text` | Nama project |
| `description` | `text` | Deskripsi singkat |
| `color` | `text` | Token penanda halus untuk *project dot* (`primary`, `neutral`, `muted` — hindari warna dekoratif berlebihan sesuai Design System) |
| `created_at` | `timestamp` | Waktu pembuatan |

**Tabel `documents`**

| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `id` | `text` (PK) | UUID / slug dokumen |
| `project_id` | `text` (FK) | Relasi ke `projects.id` |
| `title` | `text` | Judul atau nama file |
| `format` | `text` | `markdown` \| `postman` \| `pdf` |
| `status` | `text` | `draft` \| `published` |
| `author` | `text` | Nama pembuat dummy |
| `content` | `text` | Konten Markdown lengkap |
| `chunk_count` | `integer` | Jumlah *points* aktif di Qdrant |
| `updated_at` | `timestamp` | Waktu pembaruan terakhir |

### 6.2. Konfigurasi Collection & Struktur Point di Qdrant

#### 1. Konfigurasi Collection (`cari_iip_chunks`)

* **Dense Vector:** `{ "dense": { "size": 384, "distance": "Cosine" } }`
* **Sparse Vector:** `{ "bm25": { "modifier": "idf" } }`
* **Payload Indexes (Wajib dibuat saat inisialisasi agar filtering cepat & didukung Qdrant Cloud):**
  * `docId` → tipe `keyword`
  * `projectId` → tipe `keyword`
  * `status` → tipe `keyword`

#### 2. Struktur Point Saat Upsert (`@qdrant/js-client-rest`)

* **Point `id`:** Wajib **UUID v4 / UUID v5** (misal `crypto.randomUUID()`, karena Qdrant tidak menerima string bebas sebagai ID).
* **`vector` (Memanfaatkan Cloud Inference):**

```json
{
  "dense": {
    "text": "[Project: Payment Gateway | ...] Endpoint: POST ...",
    "model": "intfloat/multilingual-e5-small"
  },
  "bm25": {
    "text": "[Project: Payment Gateway | ...] Endpoint: POST ...",
    "model": "qdrant/bm25"
  }
}
```

* **`payload` (JSON):**

```json
{
  "docId": "doc-2",
  "chunkIndex": 0,
  "projectId": "proj-payment",
  "projectName": "Payment Gateway",
  "docTitle": "Payment_API_v2.postman_collection.json",
  "docFormat": "postman",
  "sectionTitle": "[POST] Create Transaction",
  "status": "published",
  "rawContent": "## [POST] Create Transaction\n..."
}
```

#### 3. Contoh Query Hybrid + Dynamic Scope Filter di Qdrant

```json
{
  "prefetch": [
    {
      "query": {
        "text": "cara membuat transaksi qris",
        "model": "intfloat/multilingual-e5-small"
      },
      "using": "dense",
      "score_threshold": 0.72,
      "filter": {
        "must": [
          { "key": "status", "match": { "value": "published" } },
          { "key": "docId", "match": { "any": ["doc-1", "doc-2"] } }
        ]
      },
      "limit": 15
    },
    {
      "query": {
        "text": "cara membuat transaksi qris",
        "model": "qdrant/bm25"
      },
      "using": "bm25",
      "filter": {
        "must": [
          { "key": "status", "match": { "value": "published" } },
          { "key": "docId", "match": { "any": ["doc-1", "doc-2"] } }
        ]
      },
      "limit": 15
    }
  ],
  "query": { "fusion": "rrf" },
  "limit": 5,
  "with_payload": true
}
```

### 6.3. Daftar Endpoint API (Next.js Route Handlers)

| Method | Endpoint | Fungsi Utama |
| :--- | :--- | :--- |
| `GET` | `/api/bootstrap` | Mengambil daftar seluruh project & dokumen dari PostgreSQL untuk inisialisasi UI. |
| `POST` | `/api/search` | Menjalankan Hybrid Query (`dense` + `bm25` + `rrf`) ke Qdrant dengan payload filter `selectedDocIds` & `status = "published"`. Mengembalikan `results`, `latencyMs`, dan `appliedFilter`. |
| `POST` | `/api/documents` | Membuat dokumen baru (validasi *Zero-Secret*; jika `published`, langsung *chunk & upsert* ke Qdrant). |
| `PATCH` | `/api/documents/[id]` | Mengubah konten, judul, project, atau status `draft`/`published` + sinkronisasi otomatis (delete/re-upsert) ke Qdrant. |
| `DELETE` | `/api/documents/[id]` | Menghapus dokumen dari Postgres & menghapus semua point dengan filter `docId = id` di Qdrant. |
| `POST` | `/api/parse/file` | Menerima upload `.json` (Postman) atau `.pdf`, lalu mengembalikan hasil konversi Markdown terstruktur. |
| `POST` | `/api/projects` | Menambah kategori project baru. |
| `POST` | `/api/sandbox/reset` | Mengembalikan seluruh data Postgres & *collection* Qdrant ke 6 dokumen dummy awal (*rate-limited*). |

---

## 7. Non-Functional Requirements (NFR) & Jalur Migrasi ke On-Premise

1. **Performa & Latensi:**
   * Waktu respons `/api/search` ditargetkan **< 700 ms** (end-to-end dari Vercel ke Qdrant Cloud).
   * Waktu proses *Publish* dokumen standar (< 15 *chunks*) ditargetkan **< 2,5 detik**.
2. **Keamanan & Batasan Sandbox Publik:**
   * **Rate Limiting:** Maksimal 30 permintaan pencarian/menit per IP dan maksimal 1 permintaan *Reset Sandbox* per 2 menit untuk menjaga stabilitas kuota *free tier*.
   * **Batasan Ukuran:** Maksimal 50 dokumen aktif di sandbox, maksimal ukuran unggah file **2 MB**, dan maksimal 50.000 karakter per dokumen.
   * **Zero Real Data:** Menampilkan disclaimer eksplisit bahwa demo menggunakan data dummy dan tidak boleh diisi data sensitif perusahaan.
3. **Jalur Migrasi ke Produksi Internal (On-Premise Portability):**
   * Logika Qdrant dibungkus dalam satu modul abstraksi (`lib/qdrant.ts`).
   * **Saat pindah ke server internal kantor (Self-Hosted Docker Qdrant):** Struktur *collection*, *payload filter*, `prefetch + RRF`, serta kode `@qdrant/js-client-rest` **tetap sama**. Satu-satunya penyesuaian adalah mengganti fitur *Qdrant Cloud Inference* (khusus Managed Cloud) menjadi pemanggilan *embedding* lokal (misalnya via **FastEmbed / Ollama** internal untuk `multilingual-e5` dan BM25 lokal), sehingga 100% data perusahaan tidak pernah keluar dari jaringan kantor.
4. **Responsivitas UI:**
   * Layar Desktop: Layout 2 kolom (*Dynamic Scope Sidebar* di kiri + *Smart Search & Results* di kanan) dengan kanvas dominan putih (`#FFFFFF`) dan pemisah border tipis (`#E5E7EB`).
   * Layar Mobile: *Dynamic Scope* tampil sebagai *drawer* geser agar nyaman diakses reviewer lewat ponsel.

---

## 8. Identitas Merek, Logo & Design System (`design.md` — Atlassian Clear Work)

Seluruh implementasi antarmuka (Tailwind config, CSS variables, identitas visual **CARI·IIP**, komponen tombol, kartu, input, navbar, dan *spacing*) **wajib mengikuti spesifikasi di bawah ini secara ketat**.

### 8.1. Identitas Merek, Logo & App Icon (`CARI·IIP`)

* **Nama Produk Resmi:** **CARI·IIP**
* **Kepanjangan / Deskripsi:** **C**ontext-**A**ware **R**etrieval **I**ntelligence — **I**nternal **I**nformation **P**ortal
* **Tagline (Opsional untuk Empty State / Landing):** *"Context-Aware Knowledge Search for Internal Engineering Docs."*
* **Konsep Visual App Icon (Acuan Desain):**
  * **Container:** Bentuk *rounded square* dengan latar permukaan ringan `#F7F8FA` (`muted`) dan batas tipis `1px solid #E5E7EB` (`border`), radius proporsional (`rounded-lg` / `12px` pada ukuran 48px, atau `22%` untuk *app icon* besar).
  * **Simbol Utama (Flat Vector, Tanpa Gradien):** Penggabungan geometris bersih antara **kaca pembesar** berwarna biru utama `#1868DB` (`primary`) yang melambangkan *context-aware retrieval*, saling bertaut (*overlapping*) dengan **lapisan dokumen bertumpuk** berwarna abu arang `#292A2E` (`secondary`) yang melambangkan dokumentasi lintas project (*Dynamic Scope*).
  * **Wordmark Lockup di Navbar:**
    * Teks `CARI` dan `IIP` menggunakan warna `#292A2E` (`Charlie Display` / `Charlie Text`, bobot `500–600`, tracking rapat).
    * Tanda titik tengah (`·`) menggunakan warna biru utama **`#1868DB`** sebagai aksen visual khas **CARI·IIP**.
    * Sub-label opsional di bawahnya: `Internal Information Portal` (`caption`, `12px`, `#292A2E` dengan opasitas 70%).

#### Aset SVG Siap Pakai (`app/icon.svg` & Komponen `<CariIipLogo />`)

Developer dapat langsung memakai SVG datar (*flat vector*) berikut untuk **Favicon (`app/icon.svg`)**, **OpenGraph**, dan **Navbar Icon** agar tajam di semua resolusi serta 100% patuh pada token warna `Atlassian Clear Work`:

```svg
<svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="CARI·IIP Icon">
  <!-- App Icon Container (Atlassian Clear Work: muted surface + subtle border) -->
  <rect x="1" y="1" width="46" height="46" rx="11" fill="#F7F8FA" stroke="#E5E7EB" stroke-width="1.5"/>

  <!-- Back Layered Document (Scope Layer) -->
  <path d="M21 11.5H29.2L34.5 16.8V29.5C34.5 30.8807 33.3807 32 32 32H21C19.6193 32 18.5 30.8807 18.5 29.5V14C18.5 12.6193 19.6193 11.5 21 11.5Z" stroke="#292A2E" stroke-width="2.2" stroke-linejoin="round" fill="#FFFFFF"/>
  <path d="M29 11.5V17H34.5" stroke="#292A2E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Front Document Outline -->
  <rect x="21.5" y="16.5" width="10.5" height="17" rx="2.5" fill="#FFFFFF" stroke="#292A2E" stroke-width="2.2"/>

  <!-- Magnifying Glass (Context-Aware Search Lens in Primary Blue #1868DB) -->
  <circle cx="20" cy="23" r="8.5" stroke="#1868DB" stroke-width="3.2" fill="none"/>
  <path d="M26.5 29.5L33.5 36.5" stroke="#1868DB" stroke-width="3.6" stroke-linecap="round"/>
</svg>
```

#### Panduan Penggunaan Aset Logo di Next.js

| Penempatan | Spesifikasi Implementasi |
| :--- | :--- |
| **Browser Favicon** | Simpan SVG di `src/app/icon.svg` (otomatis dikenali Next.js App Router). |
| **Metadata `<title>`** | `CARI·IIP — Context-Aware Internal Information Portal` |
| **Navbar Brand Lockup (Desktop `84px`)** | Ikon SVG ukuran `36x36px` + jarak `12px` + Wordmark **`CARI`**`<span class="text-[#1868DB]">·</span>`**`IIP`** (`20px`, weight `600`, tracking `-0.2px`) + sub-label `Internal Information Portal` (`12px`, weight `400`). |
| **Navbar Brand Lockup (Mobile)** | Ikon SVG `32x32px` + Wordmark **`CARI·IIP`** tanpa sub-label agar ruang kontrol tetap lega. |
| **Aturan Larangan Logo** | Jangan memberi efek *drop-shadow* berat, *glow*, atau gradien pada ikon maupun teks `CARI·IIP`. |

---

### 8.2. Design Tokens (Source of Truth — `design.md`)

```yaml
version: alpha
name: Atlassian Clear Work
description: A crisp enterprise system with bright blue action, strong type hierarchy, and lightweight surfaces.
colors:
  primary: "#1868DB"
  secondary: "#292A2E"
  tertiary: "#E5E7EB"
  neutral: "#FFFFFF"
  surface: "#FFFFFF"
  on-surface: "#292A2E"
  background: "#FFFFFF"
  border: "#E5E7EB"
  muted: "#F7F8FA"
  error: "#D04437"
typography:
  headline-display:
    fontFamily: "Charlie Display"
    fontSize: "64px"
    fontWeight: 500
    lineHeight: "66.56px"
    letterSpacing: "-1.28px"
  headline-lg:
    fontFamily: "Charlie Display"
    fontSize: "48px"
    fontWeight: 500
    lineHeight: "48px"
    letterSpacing: "-0.4px"
  headline-md:
    fontFamily: "Charlie Display"
    fontSize: "36px"
    fontWeight: 500
    lineHeight: "48px"
    letterSpacing: "-0.4px"
  headline-sm:
    fontFamily: "Charlie Text"
    fontSize: "27px"
    fontWeight: 500
    lineHeight: "32px"
    letterSpacing: "0px"
  body-lg:
    fontFamily: "Charlie Text"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: "31.2px"
    letterSpacing: "-0.2px"
  body-md:
    fontFamily: "Charlie Text"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
    letterSpacing: "-0.1px"
  body-sm:
    fontFamily: "Charlie Text"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
    letterSpacing: "0px"
  label-lg:
    fontFamily: "Charlie Text"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: "24px"
    letterSpacing: "0px"
  label-md:
    fontFamily: "Charlie Text"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: "20px"
    letterSpacing: "0px"
  label-sm:
    fontFamily: "Charlie Text"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "16px"
    letterSpacing: "0px"
  caption:
    fontFamily: "Charlie Text"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
    letterSpacing: "0px"
rounded:
  none: 0px
  sm: 4px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
spacing:
  xs: 8px
  sm: 16px
  md: 24px
  lg: 40px
  xl: 80px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: "10px 26px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "#1559BC"
    textColor: "{colors.neutral}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: "10px 26px"
    height: "40px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: "10px 26px"
    height: "40px"
  button-tertiary:
    backgroundColor: "transparent"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "16px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
    height: "40px"
  chip:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
    padding: "6px 10px"
  navbar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    height: "84px"
```

### 8.3. Prinsip Visual & Filosofi Sistem

* **Overview:** Tampilan *enterprise* yang tenang, fungsional, modern, dan *productivity-first*. Area putih (*whitespace*) dijaga tetap lega dengan pemisahan bersih antar navigasi, area pencarian, dan kartu hasil. Antarmuka terasa rapi dan terstruktur, bukan dekoratif.
* **Colors:**
  * **Primary (`#1868DB`):** Biru utama untuk CTA terpenting, status navigasi aktif, checkbox terpilih, dan tautan. Hover menggunakan `#1559BC`.
  * **Secondary / On-Surface (`#292A2E`):** Abu-abu arang pekat untuk teks utama, label navigasi, dan konten kontras tinggi (lebih nyaman dibaca dibanding hitam murni `#000000`).
  * **Neutral & Surface (`#FFFFFF`):** Kanvas dominan untuk halaman utama, panel, input, dan kartu.
  * **Border (`#E5E7EB`):** Garis tipis pemisah kartu, *segmented controls*, input, sidebar, dan navbar tanpa bobot visual berlebih.
  * **Muted (`#F7F8FA`):** Latar abu-abu sangat pucat untuk *chip* metadata, tombol non-aktif, atau permukaan pendukung tanpa mengandalkan bayangan (*shadow*).
  * **Error (`#D04437`):** Merah khusus untuk aksi destruktif (Hapus), peringatan **Zero-Secret Policy**, dan validasi error. Gunakan secara hemat agar langsung menonjol saat muncul.
* **Typography & Web Font Fallback:**
  * Menggunakan `Charlie Display` untuk judul besar (`headline-display`, `headline-lg`, `headline-md`, weight `500`, *negative letter spacing*) dan `Charlie Text` untuk judul kecil, isi teks (`400`), dan label kontrol (`500`).
  * **Catatan Implementasi Web (Vercel):** Jika file font berlisensi `Charlie Display` / `Charlie Text` tidak tersedia di repo publik, definisikan *font stack* CSS: `"Charlie Display", "Plus Jakarta Sans", "Inter", system-ui, sans-serif` dan `"Charlie Text", "Inter", system-ui, sans-serif` (melalui `next/font/google`), sambil mempertahankan secara persis seluruh *fontSize*, *fontWeight* (`400`/`500`), *lineHeight*, dan *letterSpacing* dari token di atas.
  * **Hindari `ALL-CAPS`:** Hirarki dinyatakan lewat ukuran, bobot (`500` vs `400`), dan *spacing*—bukan teks huruf kapital semua (pengecualian hanya untuk nama merek akronim `CARI·IIP`).
* **Layout & Spacing:**
  * Skala spasi: `8px` (`xs`), `16px` (`sm`), `24px` (`md`), `40px` (`lg`), `80px` (`xl`).
  * Toolbar dan grup kontrol menggunakan ritme `8px–24px`; tinggi kontrol standar (`input`, `button-*`) diseragamkan pada **`40px`** dan *padding* internal kartu pada **`16px`**.
* **Elevation & Depth:**
  * Kedalaman dibuat sangat tertahan (*flat & trustworthy*). Gunakan **border `1px solid #E5E7EB`** dan *whitespace* sebagai pemisah utama, bukan *drop-shadow* berat.
  * Bayangan halus hanya dipakai untuk elemen *transient* seperti **Modal Editor**, **Slide-over Document Viewer**, *popover*, atau *toast*.
* **Shapes (Border Radius):**
  * `rounded-full` (`9999px`) untuk **seluruh tombol aksi (`button-primary`, `button-secondary`, `button-tertiary`)** dan **chip/tag** (`chip`).
  * `rounded-md` (`8px`) untuk **kartu (`card`)** dan **form input (`input`)**.
  * Hindari sudut tajam (`0px`) kecuali untuk blok kode/JSON teknis (`rounded-sm` / `4px`).

### 8.4. Pemetaan Komponen `Atlassian Clear Work` ke Fitur CARI·IIP

| Area / Fitur CARI·IIP | Implementasi Mengacu `design.md` |
| :--- | :--- |
| **Top Navbar** | Tinggi **`84px`** (desktop), latar `#FFFFFF`, batas bawah `1px solid #E5E7EB`. Kiri: Logo SVG **CARI·IIP** + Wordmark. Tengah/Kanan: Link/tab aktif (`Smart Search`, `Knowledge Base`) memakai teks `#1868DB` (`label-md`), non-aktif `#292A2E`. Tanpa gradien pada logo maupun bar navigasi. |
| **Primary CTA** (*Cari*, *Tambah Dokumen*, *Simpan & Publish*) | `button-primary`: background `#1868DB` (hover `#1559BC`), teks `#FFFFFF`, `rounded-full`, tinggi `40px`, padding `10px 26px`, `label-md`. |
| **Secondary & Tertiary Actions** (*Reset Scope*, *Muat Contoh Postman*, *Inspeksi Qdrant Query*, *Batal*) | `button-secondary` (teks `#1868DB`, transparan / border halus `#1868DB`, `rounded-full`, `40px`) atau `button-tertiary` (teks `#292A2E`, transparan, hover `#F7F8FA`, `rounded-full`, `40px`). |
| **Search Bar & Form Inputs** | `input`: latar `#FFFFFF`, teks `#292A2E`, border `1px solid #E5E7EB`, `rounded-md` (`8px`), tinggi `40px`, padding `10px 12px`. State *focus* digerakkan oleh perubahan warna border/outline ke `#1868DB` (bukan *glow shadow* tebal). |
| **Dynamic Scope Sidebar** | Latar `#FFFFFF` (atau grup item `#F7F8FA`), pemisah kanan `1px solid #E5E7EB`. Checkbox aktif memakai `#1868DB`. Item `Draft` ditampilkan dengan permukaan `#F7F8FA` & chip status netral terkunci. |
| **Smart Search Result Cards & Knowledge Cards** | `card`: latar `#FFFFFF`, teks `#292A2E`, border `1px solid #E5E7EB`, `rounded-md` (`8px`), padding `16px`. Konten-sentris tanpa bayangan tebal; metadata project, format (`Postman JSON`, `Markdown`, `PDF`), dan skor RRF disajikan dalam bentuk `chip`. |
| **Chips & Tags** (*Project Tag*, *Status Published/Draft*, *Quick Prompt Chips*, *Mode Demo*) | `chip`: latar `#F7F8FA`, teks `#292A2E`, `rounded-full`, padding `6px 10px`, `label-sm` (`12px`, weight `500`). |
| **Zero-Secret Policy Alert & Delete Action** | Menggunakan token `error` (`#D04437`) untuk border/teks peringatan deteksi kredensial sensitif serta tombol konfirmasi hapus permanen. |
| **Qdrant Query Inspector & Code/JSON Blocks** | Menggunakan permukaan `#F7F8FA` dengan border `#E5E7EB` (atau permukaan kontras `#292A2E` khusus *code snippet*) dan sudut `rounded-sm` (`4px`) / `rounded-md` (`8px`) agar tetap bersih dan mudah dipindai. |

### 8.5. Do's and Don'ts (Checklist Wajib Developer)

* **Do:**
  * Gunakan warna biru utama (`#1868DB`) secara konsisten untuk CTA terpenting, titik aksen `·` pada logo `CARI·IIP`, dan status aktif.
  * Pertahankan area halaman yang luas, putih (`#FFFFFF`), dan lega (*airy whitespace*) agar kejelasan informasi terjaga.
  * Andalkan garis batas (`#E5E7EB`) dan *spacing* (`8/16/24/40/80px`) sebelum memakai bayangan (*shadow*) untuk memisahkan lapisan UI.
  * Jaga tipografi tetap tegas namun tertahan—judul berbobot `500` (*medium*) dan isi teks berbobot `400` (*regular*) yang mudah dibaca.
* **Don't:**
  * **Jangan** gunakan gradien berat (*heavy gradients*), efek mengilap (*glossy*), atau latar belakang dekoratif.
  * **Jangan** gunakan sudut terlalu tajam pada tombol utama maupun kartu.
  * **Jangan** menggunakan terlalu banyak warna mencolok; simpan warna error (`#D04437`) dan aksen hanya untuk status yang bermakna.
  * **Jangan** memadatkan *layout density* terlalu rapat hingga menghilangkan nuansa terbuka khas aplikasi *enterprise*.

---

## 9. Data Dummy Awal (Seed Data)

Aplikasi demo akan di-*seed* dengan **3 Project** dan **6 Dokumen Dummy** yang realistis:

1. **Payment Gateway:**
   * `README.md — Payment Gateway Service` (`Published`, Markdown — arsitektur, *exponential backoff retry*, setup lokal)
   * `Payment_API_v2.postman_collection.json` (`Published`, Postman — 3 endpoint: Create Transaction QRIS, Check Status, Simulate Webhook)
   * `DRAFT: Rencana Migrasi Payment Engine v3` (`Draft`, Markdown — sengaja `Draft` untuk menguji isolasi pencarian)
2. **Core Infrastructure:**
   * `Server_Metadata_Inventory.md` (`Published`, Markdown — tabel IP internal, port, PIC tanpa password)
   * `Incident_Runbook_DB_Connection_Pool.pdf` (`Published`, PDF — langkah mitigasi PostgreSQL connection pool)
3. **Auth Service:**
   * `OAuth2_SSO_Flow_&_Endpoints.postman_collection.json` (`Published`, Postman — aturan masa berlaku JWT, refresh token rotation, endpoint introspect)

---

## 10. Rencana Pengerjaan Demo (Estimasi 1–2 Hari)

| Tahap | Aktivitas | Estimasi |
| :--- | :--- | :--- |
| **1. Setup Infrastruktur, Brand & Design Tokens** | Buat repo Next.js + Tailwind, pasang favicon `src/app/icon.svg` dan logo **CARI·IIP**, konfigurasi CSS variables & theme tokens **Atlassian Clear Work** (`colors`, `typography`, `rounded`, `spacing`), setup **Neon PostgreSQL**, buat cluster **Qdrant Cloud Free Tier**, jalankan skrip setup collection `cari_iip_chunks` + payload indexes (`docId`, `projectId`, `status`), lalu pasang *env vars* di Vercel. | 1–2 Jam |
| **2. Core Backend & Qdrant Sync** | Implementasi `lib/chunker.ts`, `lib/secret-scanner.ts`, `lib/postman-parser.ts`, `lib/qdrant.ts` (`upsert`, `deleteByDocId`, `hybridSearch`), seluruh Route Handlers, & skrip *seed*. | 3–4 Jam |
| **3. UI Implementation (Atlassian Clear Work)** | Bangun komponen *primitives* (`Button`, `Card`, `Input`, `Chip`, `Navbar` 84px dengan lockup **CARI·IIP**), halaman *Dynamic Scope* + *Smart Search Cards*, *Qdrant Query Inspector*, *Document Editor/Viewer*, dan widget *Panduan 4 Skenario Reviewer* sesuai checklist Do's & Don'ts Bagian 8. | 3–4 Jam |
| **4. Pengujian & Deploy Vercel** | Uji 4 skenario utama (sinonim semantik, isolasi *scope*, *Draft-to-Publish sync*, blokir *secret*), audit visual terhadap `design.md` & logo **CARI·IIP** di HP & desktop, lalu rilis URL demo. | 1–2 Jam |

---

## 11. Metrik Keberhasilan Demo (Submit Ide)

Demo **CARI·IIP (Opsi B)** dinyatakan sukses jika:

1. Reviewer dapat membuka link Vercel dan menguji seluruh skenario inti secara mandiri dalam **< 5 menit** tanpa perlu bantuan setup.
2. Pertanyaan berbasis sinonim (misal *"bagaimana jika koneksi database penuh?"* atau *"cara simulasi status paid di staging"*) menghasilkan potongan dokumen yang tepat di **Top-2 hasil pencarian** dengan skor RRF yang transparan.
3. Seluruh aturan *governance* (*Dynamic Scope*, isolasi `Draft`, dan *Zero-Secret Policy*) terbukti berjalan secara nyata pada **Qdrant** bukan sekadar simulasi tampilan.
4. Identitas merek **CARI·IIP** (ikon, *wordmark* dengan titik biru `#1868DB`, dan *favicon*) serta tampilan antarmuka konsisten menerapkan sistem desain **Atlassian Clear Work** (palet `#1868DB` / `#292A2E` / `#FFFFFF` / `#E5E7EB`, tombol *pill* `40px`, kartu `8px` ber-border tipis tanpa gradien berat, serta hirarki tipografi yang bersih).