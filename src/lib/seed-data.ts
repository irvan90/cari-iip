import type {
  DocumentFormat,
  DocumentStatus,
  OrgUnitLevel,
  ProjectColor,
  VisibilityLevel,
} from "@/lib/types";

export interface SeedOrgUnit {
  id: string;
  parentId: string | null;
  code: string;
  name: string;
  level: OrgUnitLevel;
  path: string;
  sortOrder: number;
}

export interface SeedProject {
  id: string;
  orgUnitId: string;
  name: string;
  description: string;
  color: ProjectColor;
}

export interface SeedDocument {
  id: string;
  projectId: string;
  ownerUnitId: string;
  visibilityLevel: VisibilityLevel;
  targetUnitIds?: string[];
  title: string;
  format: DocumentFormat;
  status: DocumentStatus;
  author: string;
  content: string;
}

export const SEED_ORG_UNITS: SeedOrgUnit[] = [
  {
    id: "org-company",
    parentId: null,
    code: "COMP",
    name: "PT Contoh Enterprise Digital",
    level: "company",
    path: "/org-company",
    sortOrder: 1,
  },
  // Cabang Group Teknologi
  {
    id: "org-grp-tech",
    parentId: "org-company",
    code: "GRP-TECH",
    name: "Group Teknologi",
    level: "group",
    path: "/org-company/org-grp-tech",
    sortOrder: 2,
  },
  {
    id: "org-div-app",
    parentId: "org-grp-tech",
    code: "DIV-APP",
    name: "Divisi Sistem Aplikasi Enterprise",
    level: "division",
    path: "/org-company/org-grp-tech/org-div-app",
    sortOrder: 3,
  },
  {
    id: "org-sub-plat",
    parentId: "org-div-app",
    code: "SUB-PLAT",
    name: "Sub-Divisi Platform Internal",
    level: "sub_division",
    path: "/org-company/org-grp-tech/org-div-app/org-sub-plat",
    sortOrder: 4,
  },
  {
    id: "org-bur-iad",
    parentId: "org-sub-plat",
    code: "BUR-IAD",
    name: "Bureau Internal App Delivery",
    level: "bureau",
    path: "/org-company/org-grp-tech/org-div-app/org-sub-plat/org-bur-iad",
    sortOrder: 5,
  },
  {
    id: "org-team-iip",
    parentId: "org-bur-iad",
    code: "TEAM-IIP",
    name: "Tim IIP",
    level: "team",
    path: "/org-company/org-grp-tech/org-div-app/org-sub-plat/org-bur-iad/org-team-iip",
    sortOrder: 6,
  },
  {
    id: "org-team-coreops",
    parentId: "org-bur-iad",
    code: "TEAM-CORE",
    name: "Tim Core Ops",
    level: "team",
    path: "/org-company/org-grp-tech/org-div-app/org-sub-plat/org-bur-iad/org-team-coreops",
    sortOrder: 7,
  },
  {
    id: "org-div-saq",
    parentId: "org-grp-tech",
    code: "DIV-SAQ",
    name: "Divisi Service Assurance & Quality",
    level: "division",
    path: "/org-company/org-grp-tech/org-div-saq",
    sortOrder: 8,
  },
  {
    id: "org-sub-saq",
    parentId: "org-div-saq",
    code: "SUB-SAQ",
    name: "Sub-Divisi Change & Release Governance",
    level: "sub_division",
    path: "/org-company/org-grp-tech/org-div-saq/org-sub-saq",
    sortOrder: 9,
  },
  {
    id: "org-bur-saq",
    parentId: "org-sub-saq",
    code: "BUR-SAQ",
    name: "Bureau SAQ",
    level: "bureau",
    path: "/org-company/org-grp-tech/org-div-saq/org-sub-saq/org-bur-saq",
    sortOrder: 10,
  },
  // Cabang Group Operasional
  {
    id: "org-grp-ops",
    parentId: "org-company",
    code: "GRP-OPS",
    name: "Group Operasional",
    level: "group",
    path: "/org-company/org-grp-ops",
    sortOrder: 11,
  },
  {
    id: "org-div-uat",
    parentId: "org-grp-ops",
    code: "DIV-UAT",
    name: "Divisi Penjaminan Mutu Operasional",
    level: "division",
    path: "/org-company/org-grp-ops/org-div-uat",
    sortOrder: 12,
  },
  {
    id: "org-sub-uat",
    parentId: "org-div-uat",
    code: "SUB-UAT",
    name: "Sub-Divisi User Acceptance Testing",
    level: "sub_division",
    path: "/org-company/org-grp-ops/org-div-uat/org-sub-uat",
    sortOrder: 13,
  },
  {
    id: "org-bur-uat",
    parentId: "org-sub-uat",
    code: "BUR-UAT",
    name: "Bureau UAT",
    level: "bureau",
    path: "/org-company/org-grp-ops/org-div-uat/org-sub-uat/org-bur-uat",
    sortOrder: 14,
  },
  {
    id: "org-div-ba",
    parentId: "org-grp-ops",
    code: "DIV-BA",
    name: "Divisi Analisis Bisnis & Proses",
    level: "division",
    path: "/org-company/org-grp-ops/org-div-ba",
    sortOrder: 15,
  },
  {
    id: "org-sub-ba",
    parentId: "org-div-ba",
    code: "SUB-BA",
    name: "Sub-Divisi Requirement & Tata Kelola Bisnis",
    level: "sub_division",
    path: "/org-company/org-grp-ops/org-div-ba/org-sub-ba",
    sortOrder: 16,
  },
  {
    id: "org-bur-ba",
    parentId: "org-sub-ba",
    code: "BUR-BA",
    name: "Bureau BA",
    level: "bureau",
    path: "/org-company/org-grp-ops/org-div-ba/org-sub-ba/org-bur-ba",
    sortOrder: 17,
  },
  // Cabang Human Capital & Korporat
  {
    id: "org-grp-hc",
    parentId: "org-company",
    code: "GRP-HC",
    name: "Group Human Capital & Korporat",
    level: "group",
    path: "/org-company/org-grp-hc",
    sortOrder: 18,
  },
  {
    id: "org-div-hcm",
    parentId: "org-grp-hc",
    code: "DIV-HCM",
    name: "Divisi Manajemen SDM",
    level: "division",
    path: "/org-company/org-grp-hc/org-div-hcm",
    sortOrder: 19,
  },
  {
    id: "org-sub-policy",
    parentId: "org-div-hcm",
    code: "SUB-POL",
    name: "Sub-Divisi Kebijakan & Hubungan Kerja",
    level: "sub_division",
    path: "/org-company/org-grp-hc/org-div-hcm/org-sub-policy",
    sortOrder: 20,
  },
  {
    id: "org-bur-hrpol",
    parentId: "org-sub-policy",
    code: "BUR-HRPOL",
    name: "Bureau Kebijakan Karyawan",
    level: "bureau",
    path: "/org-company/org-grp-hc/org-div-hcm/org-sub-policy/org-bur-hrpol",
    sortOrder: 21,
  },
  {
    id: "org-team-hcm",
    parentId: "org-bur-hrpol",
    code: "TEAM-HCM",
    name: "Tim HCM",
    level: "team",
    path: "/org-company/org-grp-hc/org-div-hcm/org-sub-policy/org-bur-hrpol/org-team-hcm",
    sortOrder: 22,
  },
];

export const SEED_PROJECTS: SeedProject[] = [
  {
    id: "proj-ahli",
    orgUnitId: "org-team-iip",
    name: "AHLI",
    description:
      "Aplikasi web panduan kerja digital internal yang menyediakan dokumentasi SOP, instruksi kerja terstandar, checklist operasional, serta panduan proses bisnis lintas unit kerja secara terpusat, terversi, dan mudah ditelusuri oleh karyawan.",
    color: "primary",
  },
  {
    id: "proj-dadu",
    orgUnitId: "org-team-iip",
    name: "DADU",
    description:
      "Aplikasi web TV informasi (digital signage) untuk menayangkan pengumuman korporat, dashboard KPI operasional, jadwal agenda, serta informasi layanan secara real-time pada layar monitor dan TV display di area kantor maupun cabang.",
    color: "neutral",
  },
  {
    id: "proj-portalku",
    orgUnitId: "org-team-iip",
    name: "PortalKu",
    description:
      "Aplikasi web portal internal terpadu (intranet & employee self-service) yang menjadi gerbang utama akses layanan karyawan, berita perusahaan, direktori internal, tautan aplikasi SSO, serta pengajuan layanan administratif harian.",
    color: "primary",
  },
  {
    id: "proj-forumku",
    orgUnitId: "org-team-iip",
    name: "ForumKu",
    description:
      "Aplikasi web forum diskusi dan kolaborasi internal tempat karyawan dapat mengajukan pertanyaan, berbagi pengetahuan, mendiskusikan solusi kendala operasional maupun teknis, serta mendokumentasikan praktik terbaik antar tim.",
    color: "muted",
  },
  {
    id: "proj-hcm-policy",
    orgUnitId: "org-team-hcm",
    name: "Aturan Kerja & Kebijakan HR",
    description:
      "Repositori resmi kebijakan jam kerja, hak cuti, ketentuan hybrid work, serta panduan lembur dari Tim HCM yang berlaku untuk seluruh karyawan perusahaan.",
    color: "primary",
  },
  {
    id: "proj-saq-freeze",
    orgUnitId: "org-bur-saq",
    name: "Change Control & Freeze Schedule",
    description:
      "Kalender resmi freeze changes, release window produksi, serta prosedur emergency change dari Bureau SAQ untuk Group Teknologi.",
    color: "neutral",
  },
  {
    id: "proj-uat-reports",
    orgUnitId: "org-bur-uat",
    name: "Hasil Testing UAT",
    description:
      "Laporan eksekusi User Acceptance Testing (UAT), daftar defect, serta berita acara sign-off rilis aplikasi dari Bureau UAT.",
    color: "primary",
  },
  {
    id: "proj-ba-reqs",
    orgUnitId: "org-bur-ba",
    name: "Requirement & BRD",
    description:
      "Dokumen Business Requirement Document (BRD), spesifikasi fungsional, dan standar change request yang dikelola oleh Bureau BA.",
    color: "neutral",
  },
  {
    id: "proj-coreops-internal",
    orgUnitId: "org-team-coreops",
    name: "Core Ops Services",
    description:
      "Dokumentasi operasional internal dan runbook batch processing milik Tim Core Ops (terisolasi dari tim lain).",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "bureau",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "bureau",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "bureau",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "bureau",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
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
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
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

  // =========================================================================
  // 5. Tim HCM (Share Level: Company) - Aturan Kerja & Kebijakan HR
  // =========================================================================
  {
    id: "doc-hcm-aturan-kerja",
    projectId: "proj-hcm-policy",
    ownerUnitId: "org-team-hcm",
    visibilityLevel: "company",
    title: "Aturan_Kerja_Jam_Kerja_&_Cuti_Karyawan.md",
    format: "markdown",
    status: "published",
    author: "Ratna Kusuma (Policy Lead Tim HCM)",
    content: `# Aturan Kerja, Jam Kerja & Ketentuan Cuti Karyawan

Dokumen resmi dari **Tim HCM** (PT Contoh Enterprise Digital) yang berlaku untuk seluruh karyawan tetap maupun kontrak di semua Group, Divisi, Bureau, dan Team (Cakupan Sharing: **Company**).

## Ketentuan Jam Kerja & Presensi Harian

- **Hari Kerja Reguler:** Senin sampai Jumat.
- **Jam Kerja Standar:** Pukul **08:00 WIB s.d. 17:00 WIB** (total 8 jam kerja + 1 jam istirahat pada pukul 12:00-13:00 WIB).
- **Fleksibilitas Masuk (Flexi-Time):** Karyawan non-shift dapat melakukan *clock-in* antara pukul **07:30-09:00 WIB** dan pulang minimal 9 jam setelah waktu masuk (termasuk jam istirahat).
- **Presensi Wajib:** Dilakukan melalui aplikasi **PortalKu** menu *Absensi Harian* (maksimal pukul 09:00 WIB atau sesuai jadwal shift masing-masing unit).
- **Toleransi Keterlambatan:** Keterlambatan melewati pukul 09:00 WIB tanpa izin atasan maksimal 3 kali dalam 1 bulan kalender; keterlambatan berulang dicatat dalam evaluasi kedisiplinan triwulanan.

## Hak Cuti Tahunan & Cuti Khusus

| Jenis Cuti | Kuota / Durasi | Ketentuan Pengajuan |
| :--- | :--- | :--- |
| **Cuti Tahunan** | 12 hari kerja per tahun | Berlaku setelah masa kerja 12 bulan; ajukan di PortalKu minimal **H-3** kerja sebelum tanggal cuti (maksimal carryover 4 hari hingga 31 Maret tahun berikutnya). |
| **Cuti Sakit (Dengan Surat Dokter)** | Sesuai surat keterangan dokter | Wajib mengunggah surat dokter di PortalKu maksimal **H+1** setelah masuk kembali. |
| **Izin Sakit Tanpa Surat Dokter** | Maksimal 1 hari per kejadian | Maksimal 2 kali per triwulan dengan persetujuan atasan langsung. |
| **Cuti Menikah** | 3 hari kerja | Dilampirkan undangan/dokumen pencatatan pernikahan. |
| **Cuti Melahirkan / Keguguran** | 90 hari kalender | Mengacu pada ketentuan ketenagakerjaan perusahaan dan pelaporan ke Tim HCM minimal H-14 sebelum HPL. |
| **Cuti Kematian Keluarga Inti** | 2 hari kerja | Berlaku untuk pasangan, anak, orang tua, atau mertua. |

## Etika Kerja, Kehadiran & Kanal Konsultasi HCM

- Karyawan wajib menjaga kerahasiaan data internal perusahaan serta mematuhi **Zero-Secret Policy** saat mendokumentasikan pekerjaan pada sistem pengetahuan internal.
- Untuk pertanyaan terkait tunjangan, cuti khusus, atau klarifikasi kebijakan kepegawaian, hubungi **Tim HCM** melalui tiket layanan PortalKu kategori **HR & Kebijakan Kerja** atau kanal \`#ask-hcm\`.`,
  },
  {
    id: "doc-hcm-hybrid-lembur",
    projectId: "proj-hcm-policy",
    ownerUnitId: "org-team-hcm",
    visibilityLevel: "company",
    title: "Kebijakan_Hybrid_Work_&_Lembur_2026.md",
    format: "markdown",
    status: "published",
    author: "Ratna Kusuma (Policy Lead Tim HCM)",
    content: `# Kebijakan Hybrid Work (WFO/WFA) & Lembur Tahun 2026

Pedoman pelaksanaan kerja hybrid dan pengajuan kerja lembur bagi seluruh unit di **PT Contoh Enterprise Digital** (Cakupan Sharing: **Company**).

## Skema Hybrid Work (3 Hari WFO, 2 Hari WFA)

1. **Jadwal WFO Wajib:** Minimal **3 hari kerja di kantor** per minggu (hari inti kolaborasi unit: Selasa, Rabu, dan Kamis, kecuali unit operasional dengan jadwal rotasi khusus).
2. **Hari WFA (Work From Anywhere):** Maksimal 2 hari per minggu dengan syarat koneksi internet stabil, hadir tepat waktu pada rapat daring dengan kamera aktif, dan merespons kanal komunikasi tim maksimal dalam 15 menit pada jam kerja.
3. **Keamanan Perangkat Saat WFA:** Wajib menggunakan VPN korporat saat mengakses aplikasi internal (termasuk AHLI, DADU, PortalKu, dan database non-publik) serta mengunci layar perangkat setiap kali ditinggalkan.

## Prosedur Pengajuan & Kompensasi Lembur

- **Persetujuan Awal:** Pekerjaan lembur hanya diakui apabila diajukan oleh karyawan dan disetujui atasan langsung di **PortalKu** (*Menu Lembur & On-Call*) **sebelum** jam lembur dimulai, kecuali penanganan insiden produksi Sev-1 yang dapat disusulkan maksimal H+1 kerja.
- **Batas Maksimal Lembur:** Maksimal 4 jam per hari kerja dan 18 jam per minggu sesuai regulasi ketenagakerjaan.
- **Kompensasi:**
  - Lembur pada hari kerja di atas pukul 18:00 WIB selama minimal 2 jam berhak atas tunjangan makan lembur serta perhitungan upah lembur sesuai golongan.
  - Pekerjaan rilis terjadwal di malam hari (*release window*) atau akhir pekan yang disetujui unit dapat ditukar dengan *Time-Off in Lieu (TOIL)* atau klaim lembur resmi berdasarkan persetujuan Kepala Bureau.`,
  },

  // =========================================================================
  // 6. Bureau SAQ (Share Level: Group Teknologi) - Jadwal Freeze Changes
  // =========================================================================
  {
    id: "doc-saq-freeze-2026",
    projectId: "proj-saq-freeze",
    ownerUnitId: "org-bur-saq",
    visibilityLevel: "group",
    title: "Jadwal_Freeze_Changes_&_Release_Window_2026.md",
    format: "markdown",
    status: "published",
    author: "Hendra Wijaya (Change Manager Bureau SAQ)",
    content: `# Jadwal Freeze Changes & Release Window 2026

Dokumen resmi dari **Bureau SAQ (Service Assurance & Quality)** yang mengatur periode pembekuan perubahan sistem produksi (*Change Freeze*) dan jendela rilis standar bagi seluruh unit di **Group Teknologi** (Cakupan Sharing: **Group GRP-TECH**).

## Kalender Change Freeze Resmi 2026

Selama periode *Change Freeze*, seluruh perubahan konfigurasi produksi, rilis fitur baru, migrasi skema database, dan perubahan routing jaringan **ditangguhkan** kecuali perubahan darurat (*Emergency Change*).

| Periode Freeze | Tanggal Mulai | Tanggal Selesai | Alasan / Event Bisnis |
| :--- | :--- | :--- | :--- |
| **Monthly Closing & Payroll Freeze** | Setiap **H-2** akhir bulan (17:00 WIB) | Setiap **H+1** awal bulan (09:00 WIB) | Penutupan buku bulanan & proses payroll perusahaan |
| **Mid-Year System Freeze** | **25 Juni 2026** (18:00 WIB) | **2 Juli 2026** (08:00 WIB) | Audit tengah tahun & konsolidasi pelaporan semester I |
| **Year-End Peak & Audit Freeze** | **18 Desember 2026** (17:00 WIB) | **4 Januari 2027** (08:00 WIB) | Penutupan buku akhir tahun & kesiapan operasional libur tahun baru |

## Jadwal Release Window Standar (Di Luar Masa Freeze)

- **Hari Rilis Reguler:** Selasa dan Kamis, pukul **20:00 WIB s.d. 23:00 WIB**.
- **Batas Pengajuan Change Request (CR):** Tiket CR normal wajib masuk ke Bureau SAQ maksimal **H-2 pukul 15:00 WIB** sebelum hari rilis, lengkap dengan dokumen hasil UAT dari **Bureau UAT** serta rencana rollback yang teruji.
- **Jalur Verifikasi SAQ:** Rilis ke lingkungan **Pilot** dan **Prod** hanya diizinkan setelah status tiket CR berubah menjadi \`Approved for Release\` oleh Change Manager Bureau SAQ.

## PIC & Kanal Koordinasi Bureau SAQ

- **Change Manager:** Hendra Wijaya (\`@hendra.wijaya\`)
- **SAQ Release Coordinator:** Raka Pratama (\`@raka.pratama\`)
- **Kanal Resmi:** \`#saq-change-advisory\` (Senin-Jumat 08:00-17:00 WIB, eskalasi Emergency CAB 24/7).`,
  },
  {
    id: "doc-saq-emergency-change",
    projectId: "proj-saq-freeze",
    ownerUnitId: "org-bur-saq",
    visibilityLevel: "group",
    title: "Prosedur_Emergency_Change_Saat_Freeze.md",
    format: "markdown",
    status: "published",
    author: "Hendra Wijaya (Change Manager Bureau SAQ)",
    content: `# Prosedur Pengajuan Emergency Change Saat Periode Freeze

Panduan pengecualian perubahan sistem produksi saat periode *Change Freeze* aktif untuk seluruh unit di **Group Teknologi** (Cakupan Sharing: **Group GRP-TECH**).

## Kriteria yang Diperbolehkan Menembus Change Freeze

1. **Insiden Produksi Sev-1:** Layanan utama (seperti **PortalKu**, **AHLI**, **DADU**, atau sistem transaksi inti) mengalami *down* total atau degradasi berat yang berdampak luas.
2. **Patch Kerentanan Keamanan Kritis:** Penambalan celah keamanan dengan skor CVSS >= 9.0 atas instruksi tim keamanan informasi.
3. **Kegagalan Batch / Payroll Kritis:** Perbaikan yang jika ditunda akan menggagalkan proses operasional wajib pada masa closing.

## Alur Persetujuan Emergency CAB (ECAB)

1. Tim pengembang membuat tiket kategori **Emergency Change** dengan awalan ID \`CHG-EMG-*\` di sistem ITSM PortalKu.
2. Lampirkan akar masalah singkat, dampak jika tidak dieksekusi, daftar server/IP terdampak, dan **Rollback Plan** yang dapat dijalankan di bawah 10 menit.
3. Lakukan verifikasi cepat dengan **Bureau SAQ** dan perwakilan **Bureau UAT** untuk *smoke test* pasca-deploy.
4. Setelah disetujui oleh minimal Kepala Bureau terkait dan Change Manager SAQ (\`@hendra.wijaya\`), rilis darurat boleh dijalankan dan laporan *Post-Implementation Review (PIR)* wajib dikirim maksimal **24 jam** setelah perubahan selesai.`,
  },

  // =========================================================================
  // 7. Bureau UAT (Share Mode: Targeted -> Tim IIP) - Hasil Testing UAT
  // =========================================================================
  {
    id: "doc-uat-ahli-portalku",
    projectId: "proj-uat-reports",
    ownerUnitId: "org-bur-uat",
    visibilityLevel: "targeted",
    targetUnitIds: ["org-team-iip"],
    title: "Hasil_Testing_UAT_AHLI_v1.8_&_PortalKu_v2.md",
    format: "markdown",
    status: "published",
    author: "Sinta Maharani (UAT Lead Bureau UAT)",
    content: `# Laporan Hasil Testing UAT: AHLI v1.8 & PortalKu v2

Berita acara hasil pengujian *User Acceptance Testing (UAT)* oleh **Bureau UAT** yang dibagikan secara **Targeted** kepada **Tim IIP** sebagai dasar pengajuan rilis ke Pilot dan Produksi.

## Ringkasan Eksekusi Pengujian UAT

- **Nomor Dokumen UAT:** \`UAT-RPT-2026-IIP-042\`
- **Lingkungan Uji:** \`https://ahli-uat.internal.co.id\` (\`10.30.21.10\`) & \`https://portalku-uat.internal.co.id\` (\`10.30.23.10\`)
- **Periode Pengujian:** 2 Desember 2026 s.d. 9 Desember 2026
- **Total Skenario Uji:** 48 Test Case (**46 Pass**, **2 Minor Open**, **0 Critical/Blocker**)
- **Keputusan Akhir Bureau UAT:** **Conditional Sign-Off (Layak Rilis dengan catatan perbaikan 2 defect Minor sebelum 17 Desember 2026)**

## Hasil Uji Fitur Utama

| Modul Aplikasi | Jumlah Case | Pass | Fail | Catatan Pengujian |
| :--- | :--- | :--- | :--- | :--- |
| **AHLI: Pembacaan & Revisi SOP** | 18 | 18 | 0 | Workflow Draft -> Review -> Published serta audit trail berjalan sesuai BRD. |
| **AHLI: Unduh Lampiran PDF (MinIO)** | 8 | 7 | 1 | Tombol muat ulang presigned URL berfungsi; 1 kendala minor pada nama file berkarakter khusus. |
| **PortalKu: SSO Launcher ke AHLI & DADU** | 12 | 12 | 0 | Single-click OIDC Keycloak redirect lancar tanpa loop di Chrome & Edge. |
| **PortalKu: Pengajuan Service Request API** | 10 | 9 | 1 | Payload \`POST /api/v2/service-requests\` berhasil membuat \`SR-*\`; validasi panjang karakter perlu disamakan dengan UI. |

## Daftar Defect Terbuka (Action Item Tim IIP)

| ID Defect | Severity | Deskripsi Temuan | Target Perbaikan (Tim IIP) |
| :--- | :--- | :--- | :--- |
| \`UAT-DEF-2026-014\` | Minor | Nama file PDF SOP dengan tanda kurung ganda terpotong di header dialog unduh AHLI. | Sanitasi nama file pada header \`Content-Disposition\` (PIC: Nadia Permata). |
| \`UAT-DEF-2026-019\` | Minor | Pesan error saat field \`justification\` < 10 karakter pada form Service Request PortalKu kurang spesifik. | Selaraskan pesan validasi Zod/Spring Boot dengan form UI (PIC: Dimas Prakoso). |`,
  },
  {
    id: "doc-uat-dadu",
    projectId: "proj-uat-reports",
    ownerUnitId: "org-bur-uat",
    visibilityLevel: "targeted",
    targetUnitIds: ["org-team-iip"],
    title: "Hasil_Testing_UAT_DADU_Digital_Signage.md",
    format: "markdown",
    status: "published",
    author: "Sinta Maharani (UAT Lead Bureau UAT)",
    content: `# Laporan Hasil Testing UAT: DADU Digital Signage v3.2

Hasil verifikasi pengujian UAT oleh **Bureau UAT** untuk pembaruan aplikasi **DADU** (dibagikan secara **Targeted** kepada **Tim IIP**).

## Ringkasan & Status Sign-Off

- **Nomor Dokumen UAT:** \`UAT-RPT-2026-DADU-037\`
- **Lingkungan Uji:** \`https://dadu-uat.internal.co.id\` (\`10.30.22.10\`)
- **Total Skenario Uji:** 25 Test Case (**25 Pass**, **0 Fail**)
- **Keputusan Akhir:** **Passed Go-Live (Disetujui rilis ke Pilot & Prod oleh Bureau UAT)**

## Poin Pengujian Kritis yang Lolos

1. **WebSocket Real-Time Broadcast Push:** Pembaruan *breaking ticker* dari CMS DADU sampai ke 15 layar uji dalam rata-rata waktu **850 ms** (< target 2 detik).
2. **Transcoding FFmpeg Worker:** Upload video pengumuman MP4 280 MB terkonversi otomatis menjadi H.264 1080p dalam 42 detik tanpa memutus pemutaran slide di layar cabang.
3. **Sinkronisasi Zona Waktu:** Jadwal tayang playlist otomatis menyesuaikan zona waktu perangkat (\`WIB\`, \`WITA\`, \`WIT\`) sesuai profil cabang.`,
  },

  // =========================================================================
  // 8. Bureau BA (Targeted & Group Operasional) - Requirement & BRD
  // =========================================================================
  {
    id: "doc-ba-brd-sso",
    projectId: "proj-ba-reqs",
    ownerUnitId: "org-bur-ba",
    visibilityLevel: "targeted",
    targetUnitIds: ["org-team-iip", "org-bur-uat"],
    title: "BRD_Integrasi_SSO_PortalKu_&_AHLI_v2.md",
    format: "markdown",
    status: "published",
    author: "Andi Kurniawan (Lead Business Analyst Bureau BA)",
    content: `# Business Requirement Document: Integrasi SSO PortalKu & AHLI v2

Dokumen kebutuhan bisnis resmi dari **Bureau BA** yang dibagikan secara **Targeted** kepada **Tim IIP** (pelaksana pengembangan) dan **Bureau UAT** (penyusun skenario pengujian).

## Identitas & Latar Belakang Dokumen

- **Kode BRD:** \`BRD-2026-IIP-009\`
- **Sponsor Bisnis:** Divisi Operasional & Sub-Divisi Platform Internal
- **Tujuan Utama:** Menghilangkan login berulang saat karyawan membuka SOP wajib dari widget beranda **PortalKu** menuju aplikasi **AHLI**, sekaligus menyinkronkan status kepatuhan baca (*acknowledge*) secara langsung.

## Kebutuhan Fungsional (Functional Requirements)

| ID Requirement | Deskripsi Kebutuhan | Prioritas | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| \`FR-SSO-01\` | *Seamless OIDC Token Exchange* antara PortalKu dan AHLI melalui Keycloak internal. | Must Have | Karyawan yang sudah login di PortalKu langsung masuk ke halaman SOP AHLI tanpa prompt login kedua. |
| \`FR-SSO-02\` | Widget **SOP Wajib Baca** di beranda PortalKu menampilkan maksimal 5 SOP prioritas sesuai kode unit kerja karyawan. | Must Have | Daftar SOP di widget berubah otomatis mengikuti \`departmentCode\` pegawai dari HRIS/LDAP. |
| \`FR-SSO-03\` | Status konfirmasi baca (\`POST /api/v1/guides/:id/acknowledge\`) langsung memperbarui badge di PortalKu dalam < 5 detik. | Should Have | Setelah klik tombol "Saya Telah Membaca" di AHLI, badge belum-baca di PortalKu berkurang otomatis. |
| \`FR-SSO-04\` | Audit trail kepatuhan baca mencatat NIP, nama, unit kerja, versi SOP, dan stempel waktu WIB. | Must Have | Admin unit dan auditor dapat mengekspor laporan kepatuhan baca dalam format CSV. |

## Matriks Peran Pengguna (Keycloak Mapping)

- \`reader\`: Seluruh karyawan aktif; hanya dapat membaca SOP berstatus Published sesuai cakupan unit kerjanya.
- \`sop_author\`: Kontributor unit kerja; dapat menyusun Draft dan mengajukan revisi SOP.
- \`admin_ahli\`: Admin pengetahuan unit; dapat mempublikasikan SOP dan meninjau laporan kepatuhan baca.`,
  },
  {
    id: "doc-ba-standar-req",
    projectId: "proj-ba-reqs",
    ownerUnitId: "org-bur-ba",
    visibilityLevel: "group",
    title: "Standar_Dokumen_Requirement_&_Change_Request.md",
    format: "markdown",
    status: "published",
    author: "Andi Kurniawan (Lead Business Analyst Bureau BA)",
    content: `# Standar Penyusunan Dokumen Requirement & Change Request

Panduan standar bagi seluruh unit di bawah **Group Operasional** (**Divisi Analisis Bisnis & Proses / Bureau BA** dan **Divisi Penjaminan Mutu Operasional / Bureau UAT**) mengenai tata kelola dokumen requirement.

## Struktur Wajib Dokumen BRD / FSD

1. **Konteks & Tujuan Bisnis:** Menjelaskan permasalahan operasional, unit pemilik proses, serta metrik keberhasilan yang terukur.
2. **Daftar Requirement Bernomor:** Setiap kebutuhan fungsional dan non-fungsional wajib memiliki ID unik (mis. \`FR-*\`, \`NFR-*\`) agar dapat ditelusuri ke *test case* **Bureau UAT**.
3. **Aturan Hak Akses & Keamanan Data:** Menyebutkan klasifikasi data, level visibilitas (*Team*, *Bureau*, *Division*, *Company*, atau *Targeted*), dan kepatuhan terhadap Zero-Secret Policy.

## Kriteria Definition of Ready (DoR) & SLA Bureau BA

- Suatu requirement dinyatakan **Ready for Development** apabila telah ditandatangani oleh Product Owner unit terkait, diverifikasi oleh **Bureau BA** (SLA review maksimal **3 hari kerja**), dan memiliki acceptance criteria yang dapat diuji langsung oleh **Bureau UAT**.`,
  },

  // =========================================================================
  // 9. Tim Core Ops (Share Level: Team) - Kontrol Uji Isolasi Antar Tim
  // =========================================================================
  {
    id: "doc-coreops-batch",
    projectId: "proj-coreops-internal",
    ownerUnitId: "org-team-coreops",
    visibilityLevel: "team",
    title: "Runbook_Internal_Batch_Core_Ops.md",
    format: "markdown",
    status: "published",
    author: "Bagas Prasetyo (Lead Engineer Core Ops)",
    content: `# Runbook Internal Batch Rekonsiliasi (Tim Core Ops)

Dokumen operasional internal khusus **Tim Core Ops** (Cakupan Sharing: **Team TEAM-CORE**). Dokumen ini terisolasi dan tidak dibagikan ke **Tim IIP** maupun unit lain.

## Jadwal Eksekusi Job Batch Core Ops

- **Server Eksekusi:** \`coreops-batch-01\` (\`10.30.55.10\`)
- **Database Target:** \`coreops_ledger_prod\` (\`10.30.55.20:5432\`)
- **Jadwal Harian:** Setiap hari pukul **01:30 WIB** menjalankan job \`coreops-ledger-sync\` untuk rekonsiliasi transaksi harian internal.

## Mitigasi Jika Job Batch Gagal

1. Periksa log worker pada \`10.30.55.10\` dengan perintah \`journalctl -u coreops-ledger-sync -n 200\`.
2. Pastikan tidak ada lock tabel di \`10.30.55.20\` lalu jalankan ulang job dengan flag \`--resume-from-checkpoint\`.`,
  },
];
