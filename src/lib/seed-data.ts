import type { DocumentFormat, DocumentStatus, ProjectColor } from "@/lib/types";

export interface SeedProject {
  id: string;
  name: string;
  description: string;
  color: ProjectColor;
}

export interface SeedDocument {
  id: string;
  projectId: string;
  title: string;
  format: DocumentFormat;
  status: DocumentStatus;
  author: string;
  content: string;
}

export const SEED_PROJECTS: SeedProject[] = [
  {
    id: "proj-ahli",
    name: "AHLI",
    description:
      "Aplikasi web panduan kerja digital internal yang menyediakan dokumentasi SOP, instruksi kerja terstandar, checklist operasional, serta panduan proses bisnis lintas unit kerja secara terpusat, terversi, dan mudah ditelusuri oleh karyawan.",
    color: "primary",
  },
  {
    id: "proj-dadu",
    name: "DADU",
    description:
      "Aplikasi web TV informasi (digital signage) untuk menayangkan pengumuman korporat, dashboard KPI operasional, jadwal agenda, serta informasi layanan secara real-time pada layar monitor dan TV display di area kantor maupun cabang.",
    color: "neutral",
  },
  {
    id: "proj-portalku",
    name: "PortalKu",
    description:
      "Aplikasi web portal internal terpadu (intranet & employee self-service) yang menjadi gerbang utama akses layanan karyawan, berita perusahaan, direktori internal, tautan aplikasi SSO, serta pengajuan layanan administratif harian.",
    color: "primary",
  },
  {
    id: "proj-forumku",
    name: "ForumKu",
    description:
      "Aplikasi web forum diskusi dan kolaborasi internal tempat karyawan dapat mengajukan pertanyaan, berbagi pengetahuan, mendiskusikan solusi kendala operasional maupun teknis, serta mendokumentasikan praktik terbaik antar tim.",
    color: "muted",
  },
];

export const SEED_DOCUMENTS: SeedDocument[] = [
  // =========================================================================
  // 1. AHLI — Aplikasi Web Panduan Kerja Digital
  // =========================================================================
  {
    id: "doc-ahli-architecture",
    projectId: "proj-ahli",
    title: "Arsitektur_&_TechStack_AHLI.md",
    format: "markdown",
    status: "published",
    author: "Nadia Permata (Lead Engineer AHLI)",
    content: `# Profil, Arsitektur & Tech Stack — AHLI

**AHLI** adalah aplikasi web panduan kerja digital internal yang menyediakan dokumentasi Standar Operasional Prosedur (SOP), instruksi kerja terstandar, checklist operasional harian, serta panduan proses bisnis lintas unit kerja secara terpusat, terversi, dan mudah ditelusuri oleh seluruh karyawan. Sistem ini dilengkapi mekanisme approval berjenjang, kontrol revisi dokumen, lampiran formulir PDF, serta audit trail pembacaan SOP wajib.

## Arsitektur Aplikasi AHLI

Arsitektur AHLI menerapkan pola *modular monolith backend* yang dipisahkan dari frontend SSR:

1. **Client Browser (Karyawan & Reviewer SOP)** mengakses aplikasi melalui HTTPS menuju **Nginx Reverse Proxy** internal dengan terminasi TLS dan validasi sesi SSO.
2. **Next.js Web Frontend** merender halaman katalog SOP, tampilan pembaca interaktif, serta editor panduan kerja berbasis blok Markdown dan checklist.
3. **NestJS Core API** menangani manajemen versi dokumen, workflow persetujuan berjenjang (Draft -> Review -> Approved -> Published), serta pencatatan log kepatuhan baca.
4. **Redis 7** menyimpan *session cache*, daftar menu unit kerja, dan antrean *background job* untuk sinkronisasi indeks pencarian.
5. **Meilisearch** mengindeks judul, nomor SOP, tag unit kerja, dan isi langkah kerja agar pencarian instan (< 50 ms) berjalan mulus.
6. **PostgreSQL 16** menyimpan data relasional master SOP, riwayat revisi, dan audit trail, sedangkan **MinIO Object Storage** menyimpan lampiran PDF dan diagram alur kerja.

\`\`\`
Browser -> Nginx Reverse Proxy -> Next.js Web & NestJS API
                                      |-- Redis 7 (Cache & Job Queue)
                                      |-- Meilisearch (Full-Text Index)
                                      |-- PostgreSQL 16 (Primary + Replica)
                                      +-- MinIO S3 (Lampiran PDF & Aset)
\`\`\`

## Tech Stack AHLI

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript 5.x, Tailwind CSS
- **Backend API:** NestJS 10 (Node.js 22 LTS), Prisma ORM, BullMQ Worker
- **Database & Cache:** PostgreSQL 16 (via PgBouncer), Redis 7
- **Search & Storage:** Meilisearch v1.11, MinIO Object Storage (S3-compatible)
- **Autentikasi:** Keycloak OIDC SSO internal (PKCE flow + Role-Based Access Control)
- **Container & Reverse Proxy:** Docker Compose / Podman, Nginx 1.26

## Integrasi Layanan & Endpoint API Utama

- **Keycloak SSO:** Autentikasi pegawai berdasarkan NIP dan pemetaan peran (\`reader\`, \`sop_author\`, \`unit_reviewer\`, \`admin_ahli\`).
- **PortalKu Widget:** Menyediakan *feed* "SOP Terbaru & Wajib Baca" melalui API internal PortalKu.
- **SMTP Relay Internal:** Mengirim notifikasi email otomatis saat ada pengajuan persetujuan revisi SOP atau SOP mendekati tanggal review tahunan.
- **MinIO S3:** Menghasilkan *presigned URL* berdurasi 15 menit untuk mengunduh lampiran PDF instruksi kerja.

Endpoint inti AHLI:
- \`GET /api/v1/guides\` — Daftar panduan kerja aktif berdasarkan unit kerja dan kategori.
- \`GET /api/v1/guides/:id/revisions\` — Riwayat versi dan catatan perubahan SOP.
- \`POST /api/v1/guides/:id/acknowledge\` — Mencatat konfirmasi karyawan telah membaca SOP wajib.
- \`GET /api/v1/health\` — Pemeriksaan kesehatan koneksi PostgreSQL, Redis, Meilisearch, dan MinIO.

## PIC, Tim Penanggung Jawab & Jalur Eskalasi

| Peran | Nama / Tim | Kontak Internal | Jam Dukungan & SLA |
| :--- | :--- | :--- | :--- |
| Product Owner | Rina Wulandari (Business Process) | \`@rina.wulandari\` | Senin–Jumat 08:00–17:00 WIB |
| Tech Lead | Nadia Permata (Platform App) | \`@nadia.permata\` | SLA Respon Sev-2: 30 menit |
| Infra & SRE PIC | Budi Santoso (Core Infra) | \`@budi.santoso\` | On-call 24/7 (Sev-1) |
| DBA PIC | Fajar Nugroho (Database Ops) | \`@fajar.nugroho\` | On-call 24/7 (DB Failover) |

- **Kanal Eskalasi Operasional:** \`#ops-ahli\` dan grup tiket Service Desk kategori **Aplikasi Internal > AHLI**.`,
  },
  {
    id: "doc-ahli-infra-sr",
    projectId: "proj-ahli",
    title: "Inventaris_Server_DB_&_SR_AHLI.md",
    format: "markdown",
    status: "published",
    author: "Budi Santoso (Infra SRE)",
    content: `# Inventaris Server, Database & Service Request — AHLI

Dokumen ini mencatat topologi server aplikasi, server database, daftar ID Service Request (SR), aturan firewall, serta prosedur deployment dan monitoring untuk aplikasi **AHLI** di lingkungan **Dev**, **UAT**, **Pilot**, dan **Prod**.

## Daftar Server Aplikasi & IP (Dev, UAT, Pilot, Prod)

| Environment | Hostname | IP Internal | Port Utama | Layanan / Peran | URL Akses |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dev** | \`ahli-dev-app-01\` | \`10.30.11.10\` | \`3000\` / \`8080\` | Next.js Web + NestJS API + Meilisearch (Single Node) | \`https://ahli-dev.internal.co.id\` |
| **UAT** | \`ahli-uat-app-01\` | \`10.30.21.10\` | \`3000\` / \`8080\` | Next.js Web + NestJS API + Redis + Meilisearch | \`https://ahli-uat.internal.co.id\` |
| **Pilot** | \`ahli-plt-app-01\` | \`10.30.31.10\` | \`443\` / \`8080\` | Nginx + Next.js Web + NestJS API (Pre-Prod Cabang Uji) | \`https://ahli-pilot.internal.co.id\` |
| **Prod** | \`ahli-prd-app-01\` | \`10.30.41.10\` | \`443\` / \`8080\` | Production Node 1 (Nginx + Web + API + Worker) | \`https://ahli.internal.co.id\` |
| **Prod** | \`ahli-prd-app-02\` | \`10.30.41.11\` | \`443\` / \`8080\` | Production Node 2 (Web + API High Availability) | \`https://ahli.internal.co.id\` |

## Daftar Server Database & IP (Dev, UAT, Pilot, Prod)

| Environment | Hostname DB | IP Database | Engine & Port | Nama Database | Keterangan & Backup |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dev** | \`ahli-dev-db-01\` | \`10.30.11.20\` | PostgreSQL 16 (\`5432\`) | \`ahli_dev\` | Snapshot harian jam 02:00 WIB (retensi 7 hari) |
| **UAT** | \`ahli-uat-db-01\` | \`10.30.21.20\` | PostgreSQL 16 (\`5432\`) | \`ahli_uat\` | Backup harian jam 02:30 WIB (retensi 14 hari) |
| **Pilot** | \`ahli-plt-db-01\` | \`10.30.31.20\` | PostgreSQL 16 (\`6432\` PgBouncer) | \`ahli_pilot\` | Backup harian + WAL archiving (retensi 30 hari) |
| **Prod Primary** | \`ahli-prd-db-01\` | \`10.30.41.20\` | PostgreSQL 16 (\`6432\` PgBouncer) | \`ahli_prod\` | Full backup harian 01:00 WIB + PITR 30 hari |
| **Prod Replica** | \`ahli-prd-db-02\` | \`10.30.41.21\` | PostgreSQL 16 (\`5432\`) | \`ahli_prod\` | Streaming Read-Replica & target failover otomatis |

## Daftar ID Service Request (SR) AHLI

| ID Service Request | Tanggal | Kategori | Environment | Status | Deskripsi Pekerjaan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| \`SR-2026-AHLI-0101\` | 2026-01-14 | Provisioning VM & DB | Dev & UAT | Closed | Penyiapan VM \`10.30.11.10\`, \`10.30.21.10\`, dan instance PostgreSQL 16 |
| \`SR-2026-AHLI-0148\` | 2026-03-02 | Integrasi SSO | Pilot & Prod | Closed | Pendaftaran client OIDC Keycloak untuk domain \`ahli-pilot\` dan \`ahli\` |
| \`SR-2026-AHLI-0205\` | 2026-06-19 | Firewall & Storage | Prod | Closed | Pembukaan port MinIO S3 bucket lampiran SOP dari \`10.30.41.10-11\` |
| \`SR-2026-AHLI-0264\` | 2026-10-08 | Capacity Upgrade | Prod | In Progress | Penambahan RAM node \`10.30.41.10\` dan indeks Meilisearch untuk 15.000 SOP |

## Aturan Akses Jaringan, Firewall & Path Vault

- Akses SSH ke seluruh server AHLI hanya diizinkan melalui **Bastion Host internal** via VPN korporat dengan sertifikat SSO.
- Server aplikasi Prod (\`10.30.41.10\`, \`10.30.41.11\`) hanya menerima koneksi database ke \`10.30.41.20:6432\` melalui VLAN Database terisolasi.
- Seluruh kredensial disimpan di HashiCorp Vault tanpa hardcoded secret di repo:
  - \`VAULT_PATH=secret/data/internal/ahli/<env>\`
  - Placeholder environment: \`DB_PASSWORD=<VAULT_AHLI_DB_PASSWORD>\`, \`OIDC_CLIENT_SECRET=<VAULT_AHLI_OIDC_SECRET>\`.

## Deployment CI/CD, Backup & Rollback

- **Repositori Git:** \`git.internal.co.id/apps/ahli-platform\`
- **Pipeline Rilis:** GitLab CI/CD otomatis ke **Dev** saat merge ke \`develop\`, ke **UAT** via tag \`rc-*\`, promosi manual ke **Pilot** untuk uji cabang, dan rilis **Prod** dengan *rolling restart* nol-downtime.
- **Rollback:** Jika healthcheck gagal pasca-rilis, jalankan \`deploy-rollback --app ahli --env prod\` untuk mengembalikan container image tag sebelumnya dan restore skema jika ada migrasi.

## Monitoring, Logging & Healthcheck

- **Healthcheck Endpoint:** \`GET https://ahli.internal.co.id/api/v1/health\` (interval cek setiap 15 detik oleh Uptime Kuma & Prometheus Blackbox).
- **Dashboard Grafana:** \`AHLI - App Latency & Meilisearch Ops\` (alert aktif jika error rate \`5xx > 1%\` selama 3 menit atau p95 latency > 800 ms).
- **Centralized Logging:** Log aplikasi dikirim ke Grafana Loki dengan label \`app="ahli"\` dan \`env="dev|uat|pilot|prod"\`.`,
  },
  {
    id: "doc-ahli-issues",
    projectId: "proj-ahli",
    title: "Common_Issues_&_Runbook_AHLI.md",
    format: "markdown",
    status: "published",
    author: "Nadia Permata (Lead Engineer AHLI)",
    content: `# Common Issues & Runbook Penanganan — AHLI

Daftar kendala operasional yang paling sering terjadi pada aplikasi **AHLI** beserta langkah diagnosa dan mitigasinya.

## Issue 1: Lampiran PDF SOP Gagal Terbuka (HTTP 403 / Presigned URL Expired)

- **Gejala:** Pengguna membuka tab dokumen SOP di browser yang dibiarkan terbuka berjam-jam lalu mengklik tombol *Unduh PDF*, dan muncul error \`403 Forbidden (Request has expired)\` dari MinIO.
- **Penyebab:** *Presigned URL* MinIO memiliki masa berlaku default 15 menit sejak halaman SOP dimuat, sementara jam sistem atau cache browser menyimpan URL lama.
- **Diagnosa & Mitigasi:**
  1. Minta pengguna melakukan refresh halaman atau klik ulang tombol **Muat Ulang Lampiran** agar frontend meminta *presigned URL* baru dari \`GET /api/v1/guides/:id/attachments\`.
  2. Jika tetap \`403\` untuk semua pengguna baru, periksa sinkronisasi waktu NTP pada server \`10.30.41.10\` dan \`10.30.41.11\` (\`timedatectl status\`), karena selisih clock > 5 menit menyebabkan signature S3 ditolak MinIO.
  3. Verifikasi konektivitas API ke endpoint MinIO internal dan pastikan kredensial service account masih valid di Vault.

## Issue 2: Indeks Pencarian SOP Tidak Muncul Setelah Publish Revisi

- **Gejala:** Dokumen SOP baru berstatus **Published** sudah terlihat di daftar kategori, tetapi tidak muncul ketika dicari melalui kotak pencarian utama AHLI.
- **Penyebab:** Antrean worker \`ahli.search.reindex\` di Redis/BullMQ tertunda atau koneksi ke Meilisearch sempat timeout saat proses publish massal.
- **Diagnosa & Mitigasi:**
  1. Cek status worker di server aplikasi terkait (\`docker logs ahli-worker --tail 100\`) dan periksa panjang antrean Redis (\`LLEN bull:ahli-reindex:wait\`).
  2. Jalankan reindex manual untuk dokumen spesifik melalui endpoint admin \`POST /api/v1/admin/search/reindex/:guideId\` dengan token admin internal.
  3. Jika indeks Meilisearch mengalami *task stuck*, periksa kesehatan cluster Meilisearch via \`GET /api/v1/health\` dan restart container \`meilisearch\` bila penggunaan memori melebihi 85%.

## Issue 3: Sesi Login SSO Redirect Loop di Environment Pilot & Prod

- **Gejala:** Setelah login di halaman Keycloak SSO, browser berulang kali redirect antara \`/auth/callback\` dan halaman login tanpa masuk ke beranda AHLI.
- **Penyebab:** Cookie sesi \`ahli_session\` tertolak karena mismatch flag \`Secure\` / \`SameSite\`, header \`X-Forwarded-Proto\` dari Nginx tidak diteruskan, atau *clock skew* saat memvalidasi JWT \`iat/exp\`.
- **Diagnosa & Mitigasi:**
  1. Pastikan blok \`proxy_set_header X-Forwarded-Proto https;\` aktif di konfigurasi Nginx pada \`ahli-plt-app-01\` (\`10.30.31.10\`) atau \`ahli-prd-app-01\` (\`10.30.41.10\`).
  2. Minta pengguna membersihkan cookie domain \`*.internal.co.id\` atau uji di jendela Incognito.
  3. Periksa log auth di Loki (\`{app="ahli", module="auth"}\`) untuk memastikan tidak ada error \`invalid_grant\` atau perubahan \`OIDC_CLIENT_SECRET\` di Vault.`,
  },
  {
    id: "doc-ahli-v2-draft",
    projectId: "proj-ahli",
    title: "DRAFT: Rencana Mode Offline PWA & AI Summarizer AHLI v2",
    format: "markdown",
    status: "draft",
    author: "Nadia Permata (Lead Engineer AHLI)",
    content: `# Rencana Mode Offline PWA & AI Summarizer AHLI v2

> Status dokumen: **Draft Internal**, sedang dalam tahap kajian teknis bersama tim arsitektur dan belum diindeks ke pencarian publik karyawan.

## Arsitektur Sinkronisasi Offline PWA (AHLI v2)

Agar petugas operasional di gudang dan cabang dengan koneksi internet tidak stabil tetap dapat membaca SOP kritikal, AHLI v2 akan menambahkan dukungan **Progressive Web App (PWA) Offline Mode**:

- **Service Worker & IndexedDB:** Dokumen SOP bertanda *Critical Ops* otomatis di-cache ke IndexedDB browser beserta lampiran checklist PDF ukuran < 5 MB.
- **Delta Sync Protocol:** Saat perangkat kembali online, klien memanggil \`GET /api/v2/guides/delta?since=<timestamp>\` untuk menarik hanya revisi SOP yang berubah tanpa mengunduh ulang seluruh katalog.
- **Ringkasan Eksekutif SOP:** Penambahan modul *extractive summary* poin-poin langkah keselamatan kerja di bagian atas dokumen panjang.

## Checklist Kesiapan Pilot Mode Offline

1. Validasi ukuran kuota cache browser minimal 250 MB pada perangkat tablet operasional cabang.
2. Uji enkripsi lokal IndexedDB untuk memastikan dokumen SOP internal tetap aman jika perangkat tablet hilang.
3. Aktifkan feature flag \`ENABLE_OFFLINE_PWA_SYNC=true\` khusus pada environment **Pilot** (\`10.30.31.10\`) selama 14 hari sebelum rilis Prod.`,
  },

  // =========================================================================
  // 2. DADU — Aplikasi Web TV Informasi (Digital Signage)
  // =========================================================================
  {
    id: "doc-dadu-architecture",
    projectId: "proj-dadu",
    title: "Arsitektur_&_TechStack_DADU.md",
    format: "markdown",
    status: "published",
    author: "Gilang Ramadhan (Fullstack Eng DADU)",
    content: `# Profil, Arsitektur & Tech Stack — DADU

**DADU** adalah aplikasi web TV informasi (*digital signage*) internal yang dirancang untuk menayangkan pengumuman korporat, dashboard KPI operasional harian, jadwal agenda rapat/acara, serta informasi layanan kantor secara real-time pada layar monitor, Smart TV, dan display lobi di kantor pusat maupun kantor cabang. Pengelola konten dapat menjadwalkan playlist per zona/cabang, mengirim pengumuman darurat (*breaking ticker*), dan memantau status layar TV aktif dari satu panel CMS.

## Arsitektur Aplikasi DADU

DADU memisahkan *Admin CMS* untuk pengelola konten dan *TV Display Player* ringan yang berjalan terus-menerus (24/7) di browser Smart TV / Mini PC:

1. **TV Kiosk Browser (Lobby & Cabang)** membuka URL player unik per perangkat (mis. \`/display/cabang-jkt-01\`) dan menjaga koneksi persisten **WebSocket** ke **Go Fiber Broadcast Hub**.
2. **Nuxt 3 CMS & Display Player** menyajikan antarmuka penjadwalan playlist (gambar, video MP4, widget KPI, teks berjalan) dan tampilan layar TV adaptif 16:9 / 4K.
3. **Go Fiber Real-Time Hub** mendorong perintah *instant reload*, perubahan playlist, dan *emergency alert* ke ratusan layar TV dalam hitungan detik melalui **Redis Pub/Sub**.
4. **FFmpeg Transcoder Worker** mengompresi video pengumuman yang diunggah agar bitratenya seragam (H.264 1080p) sehingga tidak membuat perangkat TV cabang *lag*.
5. **MariaDB 10.11** menyimpan konfigurasi perangkat TV, jadwal tayang playlist, dan log heartbeat display, sementara **NFS / S3 Media Storage** menyimpan file gambar dan video.

\`\`\`
Admin CMS / TV Kiosk Browser -> Nginx Media Cache
                                  |-- Nuxt 3 Web & Player UI
                                  |-- Go Fiber WebSocket Hub <-> Redis Pub/Sub
                                  |-- FFmpeg Media Worker
                                  +-- MariaDB 10.11 + S3/NFS Media Storage
\`\`\`

## Tech Stack DADU

- **Frontend CMS & Player:** Nuxt 3 (Vue 3), TypeScript, Tailwind CSS, Pinia
- **Backend & Real-Time Hub:** Go 1.23 (Fiber Framework + Gorilla WebSocket)
- **Media Processing:** FFmpeg 7 Worker (transcoding video H.264 & thumbnail generator)
- **Database & Pub/Sub:** MariaDB 10.11, Redis 7 (Pub/Sub + Heartbeat State)
- **Storage & Caching:** MinIO / S3 Media Bucket + Nginx Proxy Media Cache

## Integrasi Layanan & Endpoint API Utama

- **Keycloak SSO:** Autentikasi operator konten CMS berdasarkan peran (\`admin_dadu\`, \`editor_pusat\`, \`operator_cabang\`). Perangkat TV Player memakai *device pairing token* khusus layar.
- **PortalKu & HRIS Feed:** Menarik agenda acara kantor dan pengumuman ulang tahun/penyambutan pegawai baru secara terjadwal.
- **NTP Server Internal:** Menjaga sinkronisasi jam tayang dan widget waktu di seluruh layar TV cabang.

Endpoint inti DADU:
- \`GET /api/v1/displays/:deviceCode/playlist\` — Mengambil jadwal playlist aktif beserta aset media untuk layar TV tertentu.
- \`POST /api/v1/displays/:deviceCode/heartbeat\` — Melaporkan status online, resolusi layar, dan versi playlist setiap 60 detik.
- \`POST /api/v1/broadcast/push\` — Mendorong pembaruan playlist langsung ke layar via WebSocket.
- \`GET /api/v1/health\` — Pemeriksaan kesehatan MariaDB, Redis, dan Media Storage.

## PIC, Tim Penanggung Jawab & Jalur Eskalasi

| Peran | Nama / Tim | Kontak Internal | Jam Dukungan & SLA |
| :--- | :--- | :--- | :--- |
| Product Owner | Sari Indah (Internal Comms) | \`@sari.indah\` | Senin–Jumat 08:00–17:00 WIB |
| Tech Lead | Gilang Ramadhan (Media & Display) | \`@gilang.ramadhan\` | SLA Respon Sev-2: 30 menit |
| Infra & Network PIC | Budi Santoso (Core Infra) | \`@budi.santoso\` | On-call 24/7 (Jaringan & Storage) |
| Support TV Cabang | Tim Helpdesk IT Regional | \`#helpdesk-display\` | Senin–Sabtu 07:30–18:00 WIB |`,
  },
  {
    id: "doc-dadu-infra-sr",
    projectId: "proj-dadu",
    title: "Inventaris_Server_DB_&_SR_DADU.md",
    format: "markdown",
    status: "published",
    author: "Budi Santoso (Infra SRE)",
    content: `# Inventaris Server, Database & Service Request — DADU

Dokumentasi topologi server aplikasi, server database MariaDB, ID Service Request (SR), firewall, dan prosedur rilis aplikasi **DADU** untuk lingkungan **Dev**, **UAT**, **Pilot**, dan **Prod**.

## Daftar Server Aplikasi & IP (Dev, UAT, Pilot, Prod)

| Environment | Hostname | IP Internal | Port Utama | Layanan / Peran | URL Akses |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dev** | \`dadu-dev-app-01\` | \`10.30.12.10\` | \`3000\` / \`8090\` | Nuxt 3 CMS/Player + Go WebSocket Hub + FFmpeg | \`https://dadu-dev.internal.co.id\` |
| **UAT** | \`dadu-uat-app-01\` | \`10.30.22.10\` | \`3000\` / \`8090\` | Nuxt 3 + Go Hub + Redis + FFmpeg Worker | \`https://dadu-uat.internal.co.id\` |
| **Pilot** | \`dadu-plt-app-01\` | \`10.30.32.10\` | \`443\` / \`8090\` | Pre-Prod Display Cabang Uji & Lobi Lt. 1 | \`https://dadu-pilot.internal.co.id\` |
| **Prod** | \`dadu-prd-app-01\` | \`10.30.42.10\` | \`443\` / \`8090\` | Production Node 1 (Nginx Cache + Nuxt + Go Hub) | \`https://dadu.internal.co.id\` |
| **Prod** | \`dadu-prd-app-02\` | \`10.30.42.11\` | \`443\` / \`8090\` | Production Node 2 (Go Hub HA + FFmpeg Transcoder) | \`https://dadu.internal.co.id\` |

## Daftar Server Database & IP (Dev, UAT, Pilot, Prod)

| Environment | Hostname DB | IP Database | Engine & Port | Nama Database | Keterangan & Backup |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dev** | \`dadu-dev-db-01\` | \`10.30.12.20\` | MariaDB 10.11 (\`3306\`) | \`dadu_dev\` | Snapshot harian jam 02:00 WIB (retensi 7 hari) |
| **UAT** | \`dadu-uat-db-01\` | \`10.30.22.20\` | MariaDB 10.11 (\`3306\`) | \`dadu_uat\` | Dump harian jam 02:30 WIB (retensi 14 hari) |
| **Pilot** | \`dadu-plt-db-01\` | \`10.30.32.20\` | MariaDB 10.11 (\`3306\`) | \`dadu_pilot\` | Backup harian + binlog (retensi 30 hari) |
| **Prod Primary** | \`dadu-prd-db-01\` | \`10.30.42.20\` | MariaDB 10.11 (\`3306\`) | \`dadu_prod\` | Full backup harian 01:15 WIB + binlog 30 hari |
| **Prod Standby** | \`dadu-prd-db-02\` | \`10.30.42.21\` | MariaDB 10.11 (\`3306\`) | \`dadu_prod\` | Asynchronous Replication Standby Node |

## Daftar ID Service Request (SR) DADU

| ID Service Request | Tanggal | Kategori | Environment | Status | Deskripsi Pekerjaan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| \`SR-2026-DADU-0112\` | 2026-01-22 | Provisioning Server & DB | Dev & UAT | Closed | Pengadaan VM aplikasi \`10.30.12.10\`, \`10.30.22.10\`, dan MariaDB 10.11 |
| \`SR-2026-DADU-0167\` | 2026-04-03 | Pembukaan Port WebSocket | Pilot & Prod | Closed | Whitelist koneksi \`wss://dadu.internal.co.id\` dari VLAN TV Display Cabang |
| \`SR-2026-DADU-0219\` | 2026-07-11 | Ekspansi Storage Media | Prod | Closed | Penambahan kapasitas S3/NFS Media Bucket dari 500 GB menjadi 2 TB |
| \`SR-2026-DADU-0288\` | 2026-11-02 | Penambahan Device TV | Prod | In Progress | Registrasi 35 perangkat Smart TV kiosk baru untuk kantor cabang regional |

## Aturan Akses Jaringan, Firewall & Path Vault

- VLAN TV Display Cabang hanya diizinkan mengakses endpoint player HTTPS/WSS (\`443\`) pada \`10.30.42.10-11\` dan dilarang mengakses halaman \`/admin\` CMS tanpa koneksi VPN/intranet kantor.
- Koneksi database MariaDB \`10.30.42.20:3306\` hanya terbuka dari subnet server aplikasi DADU (\`10.30.42.10-11\`).
- Secret aplikasi disimpan di Vault \`secret/data/internal/dadu/<env>\` dengan placeholder \`MARIADB_PASSWORD=<VAULT_DADU_DB_PASSWORD>\` dan \`DEVICE_SIGNING_KEY=<VAULT_DADU_DEVICE_KEY>\`.

## Deployment CI/CD, Backup & Rollback

- **Repositori Git:** \`git.internal.co.id/apps/dadu-signage\`
- **Pipeline Rilis:** Build container Nuxt & Go terotomasi via GitLab CI (\`dev -> uat -> pilot -> prod\`). Pembaruan UI player di layar TV dipicu bertahap per grup cabang agar tidak terjadi *thundering herd* unduhan video secara bersamaan.
- **Rollback:** Jalankan tag container stabil sebelumnya pada \`10.30.42.10-11\` lalu kirim sinyal \`reload_player\` ke grup display terkait.

## Monitoring, Logging & Healthcheck

- **Healthcheck Endpoint:** \`GET https://dadu.internal.co.id/api/v1/health\` dan panel CMS **Status Perangkat TV** (alert otomatis jika display tidak mengirim heartbeat > 5 menit).
- **Dashboard Grafana:** \`DADU - WebSocket Connections & FFmpeg Queue\` (alert jika antrean transcoding > 10 video atau koneksi WebSocket drop > 20% secara mendadak).`,
  },
  {
    id: "doc-dadu-issues",
    projectId: "proj-dadu",
    title: "Common_Issues_&_Runbook_DADU.md",
    format: "markdown",
    status: "published",
    author: "Gilang Ramadhan (Fullstack Eng DADU)",
    content: `# Common Issues & Runbook Penanganan — DADU

Panduan troubleshooting kendala umum yang terjadi pada CMS maupun layar TV display aplikasi **DADU**.

## Issue 1: Layar TV Menampilkan Blank Hitam atau Freeze di Slide Lama

- **Gejala:** Monitor TV di lobi atau cabang hanya menampilkan layar hitam, spinner loading terus-menerus, atau berhenti di satu slide pengumuman yang sudah lewat jadwalnya.
- **Penyebab:** Koneksi WebSocket ke Go Hub (\`10.30.42.10:8090\`) terputus akibat gangguan jaringan cabang, cache browser TV korup, atau perangkat kehilangan status pairing token.
- **Diagnosa & Mitigasi:**
  1. Buka menu **Monitoring Display** di CMS DADU (\`https://dadu.internal.co.id/admin/displays\`) dan cek timestamp *Last Heartbeat* perangkat tersebut.
  2. Jika status **Offline**, minta tim helpdesk cabang memeriksa koneksi LAN/Wi-Fi TV lalu tekan **Restart Browser Kiosk** atau reload halaman \`https://dadu.internal.co.id/display/<deviceCode>\`.
  3. Jika status **Online** tetapi gambar macet, klik tombol **Force Reload Display** pada CMS untuk memicu reset cache Service Worker pada layar TV.
  4. Apabila muncul pesan *Unauthorized Device*, lakukan generate ulang *Device Pairing Code* di CMS dan masukkan ulang di perangkat TV.

## Issue 2: Upload Video Pengumuman Gagal atau Macet di Status Processing

- **Gejala:** Operator konten mengunggah file video MP4 untuk pengumuman di TV informasi, tetapi status tetap **Processing** lebih dari 15 menit atau gagal dengan error timeout.
- **Penyebab:** Ukuran video > 500 MB melebihi batas upload Nginx (\`client_max_body_size\`), codec video tidak standar (mis. HEVC/H.265 4K 60fps), atau worker FFmpeg di \`10.30.42.11\` kehabisan ruang disk sementara (\`/tmp/ffmpeg\`).
- **Diagnosa & Mitigasi:**
  1. Periksa kapasitas disk direktori \`/tmp/ffmpeg\` dan mount NFS/S3 pada node \`10.30.42.11\` (\`df -h\`).
  2. Cek log worker transcoding (\`docker logs dadu-ffmpeg-worker --tail 100\`) untuk melihat apakah FFmpeg gagal membaca codec input.
  3. Sarankan operator mengekspor ulang video beresolusi 1080p dengan codec **H.264** (< 300 MB) lalu jalankan *Retry Transcode* dari halaman detail media CMS.

## Issue 3: Jam Tayang Playlist Tidak Sinkron Antar Cabang

- **Gejala:** Konten pengumuman pagi sudah berganti di kantor pusat, tetapi beberapa TV cabang masih memutar playlist kemarin atau berganti terlambat 1 jam.
- **Penyebab:** Perangkat Mini PC / Smart TV cabang menggunakan zona waktu lokal yang salah (mis. WITA/WIT dianggap WIB) atau jam internal perangkat tidak sinkron dengan NTP.
- **Diagnosa & Mitigasi:**
  1. Pastikan pengaturan zona waktu pada profil cabang di CMS DADU sesuai (\`Asia/Jakarta\`, \`Asia/Makassar\`, atau \`Asia/Jayapura\`).
  2. Verifikasi jadwal penayangan di server player menggunakan UTC yang dikonversi ke zona waktu perangkat, serta pastikan daemon NTP aktif pada Mini PC display.`,
  },

  // =========================================================================
  // 3. PortalKu — Aplikasi Web Portal Internal
  // =========================================================================
  {
    id: "doc-portalku-architecture",
    projectId: "proj-portalku",
    title: "Arsitektur_&_TechStack_PortalKu.md",
    format: "markdown",
    status: "published",
    author: "Dimas Prakoso (Tech Lead PortalKu)",
    content: `# Profil, Arsitektur & Tech Stack — PortalKu

**PortalKu** adalah aplikasi web portal internal terpadu (*intranet & employee self-service*) yang menjadi gerbang utama karyawan untuk mengakses berbagai layanan perusahaan, berita dan pengumuman korporat, direktori pegawai lintas divisi, peluncur aplikasi Single Sign-On (SSO Launcher ke **AHLI**, **DADU**, dan **ForumKu**), serta pengajuan layanan administratif maupun IT harian (Service Request, cuti, dan klaim fasilitas).

## Arsitektur Aplikasi PortalKu

PortalKu dirancang dengan arsitektur *Backend-for-Frontend (BFF)* yang menghubungkan portal web ke berbagai sistem korporat:

1. **Karyawan (Desktop & Mobile Browser)** masuk melalui **HAProxy & WAF Internal** menuju klaster web **Next.js 15**.
2. **Java 21 Spring Boot BFF Service** mengagregasi data profil pegawai, widget notifikasi, status tiket Service Request, dan daftar tautan aplikasi SSO secara terpadu.
3. **Redis 7 Cluster** melakukan caching profil organisasi dan daftar aplikasi SSO untuk mengurangi beban query ke direktori LDAP/AD.
4. **RabbitMQ** menangani antrean asinkron untuk sinkronisasi pegawai baru dari HRIS, pengiriman notifikasi email, dan pembaruan indeks pencarian direktori.
5. **PostgreSQL 16** menyimpan data berita portal, pengajuan layanan internal, dan preferensi widget, sedangkan **Elasticsearch 8** mengindeks pencarian nama karyawan, jabatan, dan layanan portal.

\`\`\`
Browser -> HAProxy + WAF -> Next.js 15 Portal UI
                              +-- Java 21 Spring Boot BFF
                                    |-- Redis 7 Cluster (Session & App Launcher Cache)
                                    |-- RabbitMQ (HRIS Sync & Notification Queue)
                                    |-- PostgreSQL 16 (Primary + Read Replica)
                                    +-- Elasticsearch 8 (Directory & Content Search)
\`\`\`

## Tech Stack PortalKu

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS, React Query
- **Backend BFF:** Java 21 (LTS), Spring Boot 3.3, Spring Security OAuth2 Client
- **Database & Pooler:** PostgreSQL 16 + PgBouncer (Transaction Pooling)
- **Cache, Queue & Search:** Redis 7 Cluster, RabbitMQ 3.13, Elasticsearch 8.15
- **Load Balancer & Security:** HAProxy, ModSecurity WAF, Keycloak OIDC + LDAP/Active Directory

## Integrasi Layanan & Dependensi

- **LDAP / Active Directory & HRIS:** Sinkronisasi otomatis data NIK/NIP, unit kerja, atasan langsung, dan status aktif pegawai setiap pukul 06:00 dan 13:00 WIB.
- **SSO App Launcher:** Menyediakan akses satu klik (*single-click SSO*) menuju aplikasi internal lain seperti **AHLI**, **DADU**, dan **ForumKu**.
- **ITSM / Service Desk Engine:** Meneruskan tiket pengajuan akses, pengadaan VM, dan perubahan firewall (ID \`SR-*\`) melalui API REST internal.
- **SMTP Relay Internal:** Mengirim ringkasan persetujuan dan notifikasi perubahan status tiket karyawan.

## PIC, Tim Penanggung Jawab & Jalur Eskalasi

| Peran | Nama / Tim | Kontak Internal | Jam Dukungan & SLA |
| :--- | :--- | :--- | :--- |
| Product Owner | Maya Lestari (Corporate Digital) | \`@maya.lestari\` | Senin–Jumat 08:00–17:00 WIB |
| Tech Lead | Dimas Prakoso (Core Portal) | \`@dimas.prakoso\` | SLA Respon Sev-1: 15 menit |
| Infra & WAF PIC | Budi Santoso (Core Infra) | \`@budi.santoso\` | On-call 24/7 |
| DBA PIC | Fajar Nugroho (Database Ops) | \`@fajar.nugroho\` | On-call 24/7 |

- **Kanal Eskalasi:** \`#ops-portalku\` dan grup on-call \`#inc-core-apps\`.`,
  },
  {
    id: "doc-portalku-infra-sr",
    projectId: "proj-portalku",
    title: "Inventaris_Server_DB_&_SR_PortalKu.md",
    format: "markdown",
    status: "published",
    author: "Budi Santoso (Infra SRE)",
    content: `# Inventaris Server, Database & Service Request — PortalKu

Inventaris resmi server aplikasi, server database PostgreSQL, daftar ID Service Request (SR), kebijakan firewall, serta alur deployment dan monitoring aplikasi **PortalKu** pada lingkungan **Dev**, **UAT**, **Pilot**, dan **Prod**.

## Daftar Server Aplikasi & IP (Dev, UAT, Pilot, Prod)

| Environment | Hostname | IP Internal | Port Utama | Layanan / Peran | URL Akses |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dev** | \`portal-dev-app-01\` | \`10.30.13.10\` | \`3000\` / \`8080\` | Next.js Portal + Spring Boot BFF + Redis | \`https://portalku-dev.internal.co.id\` |
| **UAT** | \`portal-uat-app-01\` | \`10.30.23.10\` | \`3000\` / \`8080\` | Next.js Portal + Spring Boot BFF + RabbitMQ | \`https://portalku-uat.internal.co.id\` |
| **Pilot** | \`portal-plt-app-01\` | \`10.30.33.10\` | \`443\` / \`8080\` | HAProxy + Next.js + Spring Boot BFF (Uji Rilis) | \`https://portalku-pilot.internal.co.id\` |
| **Prod** | \`portal-prd-app-01\` | \`10.30.43.10\` | \`443\` / \`8080\` | Production Web & BFF Node 1 | \`https://portalku.internal.co.id\` |
| **Prod** | \`portal-prd-app-02\` | \`10.30.43.11\` | \`443\` / \`8080\` | Production Web & BFF Node 2 | \`https://portalku.internal.co.id\` |
| **Prod** | \`portal-prd-app-03\` | \`10.30.43.12\` | \`443\` / \`8080\` | Production Async Worker (HRIS Sync & Mailer) | \`https://portalku.internal.co.id\` |

## Daftar Server Database & IP (Dev, UAT, Pilot, Prod)

| Environment | Hostname DB | IP Database | Engine & Port | Nama Database | Keterangan & Backup |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dev** | \`portal-dev-db-01\` | \`10.30.13.20\` | PostgreSQL 16 (\`5432\`) | \`portalku_dev\` | Snapshot harian jam 02:00 WIB (retensi 7 hari) |
| **UAT** | \`portal-uat-db-01\` | \`10.30.23.20\` | PostgreSQL 16 (\`5432\`) | \`portalku_uat\` | Backup harian jam 02:30 WIB (retensi 14 hari) |
| **Pilot** | \`portal-plt-db-01\` | \`10.30.33.20\` | PostgreSQL 16 (\`6432\` PgBouncer) | \`portalku_pilot\` | Backup harian + WAL archiving (retensi 30 hari) |
| **Prod Primary** | \`portal-prd-db-01\` | \`10.30.43.20\` | PostgreSQL 16 (\`6432\` PgBouncer) | \`portalku_prod\` | Full backup harian 00:45 WIB + PITR 30 hari |
| **Prod Replica** | \`portal-prd-db-02\` | \`10.30.43.21\` | PostgreSQL 16 (\`5432\`) | \`portalku_prod\` | Synchronous Read-Replica & High Availability |

## Daftar ID Service Request (SR) PortalKu

| ID Service Request | Tanggal | Kategori | Environment | Status | Deskripsi Pekerjaan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| \`SR-2026-PORTAL-0105\` | 2026-01-10 | Provisioning Cluster | Dev, UAT, Prod | Closed | Pengadaan 3 node app Prod (\`10.30.43.10-12\`) dan cluster PostgreSQL 16 |
| \`SR-2026-PORTAL-0174\` | 2026-03-25 | Integrasi LDAP & HRIS | Pilot & Prod | Closed | Whitelist firewall dari \`10.30.43.12\` ke server HRIS dan Active Directory |
| \`SR-2026-PORTAL-0231\` | 2026-08-04 | Tuning PgBouncer | Prod | Closed | Penyesuaian \`default_pool_size = 50\` pada \`10.30.43.20:6432\` saat jam absensi pagi |
| \`SR-2026-PORTAL-0290\` | 2026-11-18 | Sertifikat TLS & WAF | Prod | In Progress | Pembaruan sertifikat wildcard internal dan rule rate-limit API v2 |

## Aturan Akses Jaringan, Firewall & Path Vault

- Seluruh trafik pengguna wajib melalui HAProxy/WAF; akses langsung ke port BFF \`8080\` diblokir dari jaringan user.
- Akses SSH administratif ke \`10.30.43.10-12\` hanya diizinkan dari Bastion Host internal dengan MFA.
- Kredensial tersimpan di HashiCorp Vault \`secret/data/internal/portalku/<env>\` dengan placeholder \`SPRING_DATASOURCE_PASSWORD=<VAULT_PORTALKU_DB_PASSWORD>\` dan \`LDAP_BIND_SECRET=<VAULT_PORTALKU_LDAP_SECRET>\`.

## Deployment CI/CD, Backup & Rollback

- **Repositori Git:** \`git.internal.co.id/apps/portalku-core\`
- **Pipeline Rilis:** Blue-Green / Rolling deployment bertahap pada \`10.30.43.10\` dan \`10.30.43.11\` setelah lolos *smoke test* di Pilot (\`10.30.33.10\`).
- **Rollback:** Kembalikan routing HAProxy ke container image versi sebelumnya dalam < 2 menit bila error rate \`5xx\` meningkat.

## Monitoring, Logging & Healthcheck

- **Healthcheck Endpoint:** \`GET https://portalku.internal.co.id/actuator/health\` (Spring Boot Actuator) dan \`GET /api/health\` (Next.js).
- **Dashboard Grafana:** \`PortalKu - Peak Morning Traffic & DB Pool\` (jam sibuk 07:30–09:30 WIB).
- **Log Aggregation:** Grafana Loki \`{app="portalku", env="prod"}\` dengan trace ID terdistribusi.`,
  },
  {
    id: "doc-portalku-issues",
    projectId: "proj-portalku",
    title: "Common_Issues_&_Runbook_PortalKu.pdf",
    format: "pdf",
    status: "published",
    author: "Fajar Nugroho (Database Ops) & Dimas Prakoso",
    content: `# Runbook Common Issues — PortalKu

## Halaman 1: Issue 1 - Koneksi Database PostgreSQL Penuh (Connection Pool Exhaustion)

**Gejala & Dampak:**
- Terjadi lonjakan trafik pada jam sibuk pagi (08:00–09:00 WIB) dan muncul error \`504 Gateway Timeout\` di PortalKu.
- Log Spring Boot BFF mencatat \`HikariPool-1 - Connection is not available, request timed out after 30000ms\` atau PostgreSQL mencatat \`FATAL: sorry, too many clients already\`.

**Langkah Diagnosa Cepat:**
1. Masuk ke terminal read-only DBA pada \`10.30.43.20\` (\`portal-prd-db-01\`) dan periksa total koneksi aktif:
   \`\`\`sql
   SELECT state, usename, application_name, count(*)
   FROM pg_stat_activity
   GROUP BY state, usename, application_name
   ORDER BY count(*) DESC;
   \`\`\`
2. Cek apakah ada query yang macet pada status \`idle in transaction\` > 2 menit:
   \`\`\`sql
   SELECT pid, now() - state_change AS duration, query
   FROM pg_stat_activity
   WHERE state = 'idle in transaction'
     AND now() - state_change > interval '2 minutes';
   \`\`\`

**Mitigasi:**
- Terminasi sesi \`idle in transaction\` non-migrasi yang menggantung > 5 menit.
- Verifikasi PgBouncer Transaction Pooling di \`10.30.43.20:6432\` aktif dengan \`default_pool_size = 50\` dan \`max_client_conn = 1000\`, serta arahkan query baca laporan direktori ke Read-Replica \`10.30.43.21\`.

## Halaman 2: Issue 2 - Data Karyawan Baru Tidak Muncul di Direktori PortalKu

**Gejala & Dampak:**
- Karyawan baru sudah menerima akun email/SSO, tetapi namanya belum muncul di halaman **Direktori Pegawai** PortalKu atau atasan tidak dapat memilihnya di formulir layanan.

**Diagnosa & Mitigasi:**
1. Cek status job terjadwal **HRIS & LDAP Directory Sync** pada worker node \`10.30.43.12\` (\`portal-prd-app-03\`) di log \`{app="portalku", module="ldap-sync"}\`.
2. Pastikan karyawan sudah memiliki atribut \`employeeNumber\` dan \`departmentCode\` yang terisi lengkap di Active Directory/HRIS (data tanpa NIP otomatis dilewati oleh validator sync).
3. Jika data sumber sudah lengkap, jalankan sinkronisasi manual melalui endpoint admin \`POST /api/v2/admin/directory/sync\` agar data langsung masuk ke PostgreSQL dan Elasticsearch.

## Halaman 3: Issue 3 - Timeout Saat Membuka Widget Pengajuan Cuti atau SSO Launcher

**Gejala & Dampak:**
- Halaman beranda PortalKu terbuka, tetapi widget **Sisa Cuti & Persetujuan** atau daftar **Aplikasi SSO** menampilkan skeleton loading > 10 detik lalu gagal dimuat.

**Diagnosa & Mitigasi:**
1. Periksa latensi koneksi BFF dari \`10.30.43.10-11\` ke API HRIS eksternal dan status Redis Cache Cluster.
2. Pastikan mekanisme *circuit breaker* Resilience4j aktif agar keterlambatan sistem HRIS tidak ikut memblokir thread SSO Launcher ke **AHLI**, **DADU**, dan **ForumKu**.
3. Jika cache daftar aplikasi SSO stale setelah perubahan URL layanan, bersihkan key \`portalku:sso_apps:*\` di Redis dan verifikasi ulang.`,
  },
  {
    id: "doc-portalku-api",
    projectId: "proj-portalku",
    title: "PortalKu_Internal_API_v2.postman_collection.json",
    format: "postman",
    status: "published",
    author: "Dimas Prakoso (Tech Lead PortalKu)",
    content: `# PortalKu Internal API v2

Koleksi endpoint inti **PortalKu** (BFF v2) di lingkungan UAT untuk mengambil daftar aplikasi SSO karyawan, mengajukan tiket Service Request internal, dan memicu sinkronisasi direktori pegawai.

## [GET] Employee Profile & SSO Apps

**Folder:** Employee Self-Service / SSO Launcher
**Endpoint:** \`GET https://portalku-uat.internal.co.id/api/v2/me/apps\`

Mengambil profil ringkas karyawan yang sedang login beserta daftar aplikasi internal yang dapat diakses langsung melalui SSO Launcher (seperti **AHLI**, **DADU**, dan **ForumKu**).

**Headers:**
- \`Authorization\`: \`Bearer <JWT_FROM_KEYCLOAK_SSO>\`
- \`Accept\`: \`application/json\`

## [POST] Submit Internal Service Request

**Folder:** Service Request / Ticketing
**Endpoint:** \`POST https://portalku-uat.internal.co.id/api/v2/service-requests\`

Mengajukan tiket Service Request baru (contoh: permintaan akses aplikasi, pengadaan server/database, atau pembukaan port firewall) melalui PortalKu dan menghasilkan nomor \`SR-2026-*\`.

**Headers:**
- \`Content-Type\`: \`application/json\`
- \`Authorization\`: \`Bearer <JWT_FROM_KEYCLOAK_SSO>\`
- \`X-Idempotency-Key\`: \`sr-20261213-0042\`

**Request Body (JSON):**
\`\`\`json
{
  "application_code": "AHLI",
  "category": "FIREWALL_ACCESS",
  "target_environment": "PILOT",
  "title": "Pembukaan port akses MinIO untuk node Pilot AHLI",
  "justification": "Diperlukan untuk uji unduh lampiran PDF SOP di cabang pilot."
}
\`\`\`

## [POST] Trigger LDAP Directory Sync

**Folder:** Admin / Directory Operations
**Endpoint:** \`POST https://portalku-uat.internal.co.id/api/v2/admin/directory/sync\`

Memicu proses sinkronisasi manual data karyawan dari HRIS & Active Directory ke database PostgreSQL PortalKu serta memperbarui indeks pencarian Elasticsearch.

**Headers:**
- \`Content-Type\`: \`application/json\`
- \`Authorization\`: \`Bearer <ADMIN_JWT_FROM_KEYCLOAK>\`

**Request Body (JSON):**
\`\`\`json
{
  "sync_mode": "INCREMENTAL",
  "reindex_elasticsearch": true,
  "requested_by": "dimas.prakoso"
}
\`\`\``,
  },

  // =========================================================================
  // 4. ForumKu — Aplikasi Web Forum Internal
  // =========================================================================
  {
    id: "doc-forumku-architecture",
    projectId: "proj-forumku",
    title: "Arsitektur_&_TechStack_ForumKu.md",
    format: "markdown",
    status: "published",
    author: "Rizky Mahendra (Backend Lead ForumKu)",
    content: `# Profil, Arsitektur & Tech Stack — ForumKu

**ForumKu** adalah aplikasi web forum diskusi dan kolaborasi pengetahuan internal bagi seluruh karyawan untuk mengajukan pertanyaan, berbagi pengalaman lintas unit kerja, mendiskusikan solusi kendala teknis maupun operasional, melakukan voting jawaban terbaik (*Accepted Solution*), serta mendokumentasikan praktik terbaik agar tidak hilang di percakapan chat harian.

## Arsitektur Aplikasi ForumKu

ForumKu menggunakan arsitektur *API-first SPA* dengan pemrosesan notifikasi dan moderasi secara asinkron:

1. **Browser Karyawan** mengakses antarmuka **React 19 (Vite SPA)** melalui **Nginx Reverse Proxy** internal.
2. **Node.js 22 Fastify API** melayani manajemen kategori forum, pembuatan thread, komentar bersarang (*nested replies*), tagging, dan voting solusi terbaik.
3. **Redis 7 + BullMQ Worker** memproses pengiriman notifikasi email/webhook saat ada \`@mention\`, balasan thread, serta sinkronisasi indeks thread baru ke mesin pencari.
4. **PostgreSQL 16** menyimpan data pengguna, topik diskusi, komentar, dan status solusi terverifikasi.
5. **OpenSearch 2.x** menyediakan pencarian *full-text* diskusi lama dan rekomendasi thread serupa saat karyawan mengetik pertanyaan baru.
6. **MinIO Object Storage** menyimpan lampiran gambar/screenshot dan potongan log diagnostik yang diunggah ke forum.

\`\`\`
Browser -> Nginx Reverse Proxy -> React 19 SPA + Fastify API (Node.js 22)
                                                    |-- Redis 7 + BullMQ Worker
                                                    |-- OpenSearch 2.x (Thread Search)
                                                    |-- PostgreSQL 16 (Primary + Replica)
                                                    +-- MinIO S3 (Screenshot & Lampiran)
\`\`\`

## Tech Stack ForumKu

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS, TipTap Rich Text Editor
- **Backend API & Worker:** Node.js 22 LTS, Fastify 5, Drizzle ORM, BullMQ
- **Database & Cache:** PostgreSQL 16, Redis 7
- **Search & Storage:** OpenSearch 2.15, MinIO S3 Storage
- **Autentikasi & Keamanan:** Keycloak OIDC SSO, DOMPurify (sanitasi konten HTML/Markdown)

## Integrasi Layanan & Endpoint API Utama

- **Keycloak SSO & PortalKu:** Mendukung login otomatis dari SSO Launcher PortalKu dan sinkronisasi badge unit kerja pengguna.
- **SMTP Relay & Chat Webhook:** Mengirim email ringkasan balasan thread serta notifikasi *real-time* ke kanal kolaborasi internal saat ada \`@mention\`.
- **AHLI Cross-Link:** Jawaban terverifikasi di ForumKu dapat ditautkan sebagai referensi atau usulan revisi SOP ke aplikasi **AHLI**.

Endpoint inti ForumKu:
- \`GET /api/v1/threads\` — Daftar thread diskusi terbaru, terpopuler, atau belum terjawab per kategori.
- \`POST /api/v1/threads/:id/replies\` — Menambahkan balasan dan memicu job notifikasi \`@mention\`.
- \`PATCH /api/v1/replies/:id/accept\` — Menandai komentar sebagai solusi terverifikasi oleh pembuat thread atau moderator.
- \`GET /api/v1/health\` — Cek status PostgreSQL, Redis, OpenSearch, dan MinIO.

## PIC, Tim Penanggung Jawab & Jalur Eskalasi

| Peran | Nama / Tim | Kontak Internal | Jam Dukungan & SLA |
| :--- | :--- | :--- | :--- |
| Product Owner | Arif Hidayat (Knowledge Management) | \`@arif.hidayat\` | Senin–Jumat 08:00–17:00 WIB |
| Tech Lead | Rizky Mahendra (Collaboration Apps) | \`@rizky.mahendra\` | SLA Respon Sev-2: 30 menit |
| Infra & SRE PIC | Budi Santoso (Core Infra) | \`@budi.santoso\` | On-call 24/7 |
| Moderator Utama | Tim Community & KM Internal | \`#ops-forumku\` | Senin–Jumat 08:00–17:00 WIB |`,
  },
  {
    id: "doc-forumku-infra-sr",
    projectId: "proj-forumku",
    title: "Inventaris_Server_DB_&_SR_ForumKu.md",
    format: "markdown",
    status: "published",
    author: "Budi Santoso (Infra SRE)",
    content: `# Inventaris Server, Database & Service Request — ForumKu

Dokumentasi lengkap inventaris server aplikasi, server database PostgreSQL, daftar ID Service Request (SR), kebijakan firewall, serta prosedur deployment dan monitoring untuk aplikasi **ForumKu** pada lingkungan **Dev**, **UAT**, **Pilot**, dan **Prod**.

## Daftar Server Aplikasi & IP (Dev, UAT, Pilot, Prod)

| Environment | Hostname | IP Internal | Port Utama | Layanan / Peran | URL Akses |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dev** | \`forum-dev-app-01\` | \`10.30.14.10\` | \`5173\` / \`8070\` | React SPA + Fastify API + BullMQ + OpenSearch | \`https://forumku-dev.internal.co.id\` |
| **UAT** | \`forum-uat-app-01\` | \`10.30.24.10\` | \`443\` / \`8070\` | Nginx + React SPA + Fastify API + Redis | \`https://forumku-uat.internal.co.id\` |
| **Pilot** | \`forum-plt-app-01\` | \`10.30.34.10\` | \`443\` / \`8070\` | Pre-Prod Cluster Uji Komunitas IT & Operasional | \`https://forumku-pilot.internal.co.id\` |
| **Prod** | \`forum-prd-app-01\` | \`10.30.44.10\` | \`443\` / \`8070\` | Production Node 1 (Nginx + SPA + Fastify API) | \`https://forumku.internal.co.id\` |
| **Prod** | \`forum-prd-app-02\` | \`10.30.44.11\` | \`443\` / \`8070\` | Production Node 2 (Fastify API + BullMQ Worker) | \`https://forumku.internal.co.id\` |

## Daftar Server Database & IP (Dev, UAT, Pilot, Prod)

| Environment | Hostname DB | IP Database | Engine & Port | Nama Database | Keterangan & Backup |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dev** | \`forum-dev-db-01\` | \`10.30.14.20\` | PostgreSQL 16 (\`5432\`) | \`forumku_dev\` | Snapshot harian jam 02:00 WIB (retensi 7 hari) |
| **UAT** | \`forum-uat-db-01\` | \`10.30.24.20\` | PostgreSQL 16 (\`5432\`) | \`forumku_uat\` | Backup harian jam 02:30 WIB (retensi 14 hari) |
| **Pilot** | \`forum-plt-db-01\` | \`10.30.34.20\` | PostgreSQL 16 (\`5432\`) | \`forumku_pilot\` | Backup harian + WAL archiving (retensi 30 hari) |
| **Prod Primary** | \`forum-prd-db-01\` | \`10.30.44.20\` | PostgreSQL 16 (\`5432\`) | \`forumku_prod\` | Full backup harian 01:30 WIB + PITR 30 hari |
| **Prod Replica** | \`forum-prd-db-02\` | \`10.30.44.21\` | PostgreSQL 16 (\`5432\`) | \`forumku_prod\` | Streaming Read-Replica & failover node |

## Daftar ID Service Request (SR) ForumKu

| ID Service Request | Tanggal | Kategori | Environment | Status | Deskripsi Pekerjaan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| \`SR-2026-FORUM-0118\` | 2026-02-04 | Provisioning Server & DB | Dev & UAT | Closed | Pembuatan VM \`10.30.14.10\`, \`10.30.24.10\`, dan database PostgreSQL 16 |
| \`SR-2026-FORUM-0183\` | 2026-04-17 | Whitelist SMTP Relay | Pilot & Prod | Closed | Pembukaan akses port \`587\` ke SMTP internal untuk notifikasi \`@mention\` |
| \`SR-2026-FORUM-0244\` | 2026-08-29 | Limit Upload Nginx & S3 | Prod | Closed | Penambahan limit upload lampiran screenshot dari 2 MB menjadi 15 MB |
| \`SR-2026-FORUM-0299\` | 2026-11-26 | Cluster OpenSearch | Prod | In Progress | Migrasi indeks thread ForumKu ke node OpenSearch dedicated |

## Aturan Akses Jaringan, Firewall & Path Vault

- Trafik pengguna masuk melalui Nginx reverse proxy port \`443\`; akses SSH ke \`10.30.44.10-11\` dibatasi lewat Bastion Host VPN.
- Node worker \`10.30.44.11\` memiliki izin egress terbatas hanya ke SMTP relay internal (\`587\`), MinIO S3, dan OpenSearch.
- Secret disimpan di HashiCorp Vault \`secret/data/internal/forumku/<env>\` dengan placeholder \`DATABASE_PASSWORD=<VAULT_FORUMKU_DB_PASSWORD>\` dan \`SMTP_PASSWORD=<VAULT_FORUMKU_SMTP_PASSWORD>\`.

## Deployment CI/CD, Backup & Rollback

- **Repositori Git:** \`git.internal.co.id/apps/forumku-web\`
- **Pipeline Rilis:** Otomatis ke **Dev**, approval QA ke **UAT**, uji komunitas terbatas di **Pilot**, lalu *rolling deploy* ke **Prod** (\`10.30.44.10-11\`).
- **Rollback:** Gunakan \`deploy-rollback --app forumku --env prod\` dan jalankan \`drizzle-kit\` rollback script jika ada perubahan skema tabel.

## Monitoring, Logging & Healthcheck

- **Healthcheck Endpoint:** \`GET https://forumku.internal.co.id/api/v1/health\`
- **Dashboard Grafana:** \`ForumKu - API Throughput, BullMQ & OpenSearch\` (alert aktif jika failed job \`email-notification > 25\` dalam 5 menit).
- **Logging:** Grafana Loki dengan label \`app="forumku"\` dan \`env="prod"\`.`,
  },
  {
    id: "doc-forumku-issues",
    projectId: "proj-forumku",
    title: "Common_Issues_&_Runbook_ForumKu.md",
    format: "markdown",
    status: "published",
    author: "Rizky Mahendra (Backend Lead ForumKu)",
    content: `# Common Issues & Runbook Penanganan — ForumKu

Daftar kendala yang paling sering ditemukan di aplikasi **ForumKu** beserta langkah pemeriksaan dan penyelesaiannya.

## Issue 1: Notifikasi Email Mention & Balasan Thread Terlambat atau Tidak Terkirim

- **Gejala:** Karyawan di-mention (\`@nama\`) atau mendapat balasan pada thread diskusinya, tetapi email notifikasi tidak masuk atau baru diterima beberapa jam kemudian.
- **Penyebab:** Antrean worker BullMQ \`forum.notifications\` pada node \`10.30.44.11\` mengalami *backlog*, atau SMTP relay internal menolak koneksi sementara karena batas rate per menit.
- **Diagnosa & Mitigasi:**
  1. Periksa status container \`forumku-worker\` di \`10.30.44.11\` dan pantau jumlah job status \`failed\` / \`delayed\` di dashboard BullMQ admin.
  2. Cek log koneksi SMTP pada Grafana Loki (\`{app="forumku", queue="notifications"}\`) untuk melihat apakah muncul error \`421 Too many concurrent SMTP connections\`.
  3. Kurangi concurrency worker notifikasi menjadi \`5\` dan aktifkan *retry exponential backoff* (30s, 2m, 10m), lalu lakukan *retry failed jobs* setelah SMTP stabil.

## Issue 2: Gagal Upload Screenshot di Komentar (HTTP 413 Request Entity Too Large)

- **Gejala:** Pengguna menempelkan (*paste*) atau mengunggah screenshot beresolusi tinggi ke editor komentar ForumKu dan muncul pesan gagal unggah \`HTTP 413 Request Entity Too Large\`.
- **Penyebab:** Ukuran payload melebihi batas \`client_max_body_size\` di konfigurasi Nginx pada \`10.30.44.10\` atau batas \`bodyLimit\` pada server Fastify API.
- **Diagnosa & Mitigasi:**
  1. Verifikasi konfigurasi Nginx di \`/etc/nginx/conf.d/forumku.conf\` memastikan \`client_max_body_size 15m;\` sudah diterapkan dan Nginx sudah di-reload.
  2. Pastikan \`bodyLimit\` pada instance Fastify (\`15 * 1024 * 1024\`) serta batas upload MinIO bucket selaras.
  3. Aktifkan kompresi gambar sisi klien (*client-side WebP resize* max width 1920px) di TipTap editor agar screenshot besar otomatis diperkecil sebelum dikirim.

## Issue 3: Pencarian Thread Lama Tidak Mengembalikan Hasil Terbaru

- **Gejala:** Thread diskusi baru atau komentar yang baru saja ditandai *Accepted Solution* tidak muncul saat dicari di kolom pencarian ForumKu.
- **Penyebab:** Sinkronisasi event ke indeks OpenSearch tertinggal atau indeks berada pada status *read-only* karena penggunaan disk node OpenSearch melewati ambang batas 85% (*flood-stage watermark*).
- **Diagnosa & Mitigasi:**
  1. Cek kesehatan OpenSearch via \`GET /api/v1/health\` dan periksa kapasitas disk penyimpanan indeks.
  2. Jika indeks terkunci \`read_only_allow_delete\`, bersihkan indeks log lama lalu reset blokir indeks OpenSearch sebelum menjalankan reindex incremental.
  3. Jalankan \`POST /api/v1/admin/search/sync-threads\` untuk menyinkronkan ulang thread yang dibuat dalam 24 jam terakhir.`,
  },
];
