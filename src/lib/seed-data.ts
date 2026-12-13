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
    id: "proj-payment",
    name: "Payment Gateway",
    description:
      "Layanan orkestrasi pembayaran QRIS, Virtual Account, callback merchant, dan settlement.",
    color: "primary",
  },
  {
    id: "proj-infra",
    name: "Core Infrastructure",
    description:
      "Inventaris server internal staging/produksi, topologi jaringan, dan runbook insiden database.",
    color: "neutral",
  },
  {
    id: "proj-auth",
    name: "Auth Service",
    description:
      "Kebijakan OAuth2, SSO internal, rotasi refresh token, dan validasi JWT antar microservice.",
    color: "muted",
  },
];

export const SEED_DOCUMENTS: SeedDocument[] = [
  {
    id: "doc-payment-readme",
    projectId: "proj-payment",
    title: "README.md — Payment Gateway Service",
    format: "markdown",
    status: "published",
    author: "Raka Pratama (Platform Eng)",
    content: `# Payment Gateway Service

Layanan Payment Gateway menangani pembuatan transaksi pembayaran (QRIS & Virtual Account), pemrosesan callback dari acquirer, serta pengiriman notifikasi status transaksi ke sistem merchant.

## Arsitektur & Alur Transaksi

1. **API Gateway** menerima request dari aplikasi klien dengan header \`X-Idempotency-Key\` untuk mencegah transaksi ganda.
2. **Transaction Orchestrator** menyimpan state \`PENDING\` di PostgreSQL lalu meneruskan instruksi ke acquirer QRIS/VA.
3. **Webhook Dispatcher** mengirimkan pembaruan status (\`PAID\`, \`FAILED\`, \`EXPIRED\`) ke endpoint callback merchant secara asinkron melalui message queue.

## Penanganan Merchant Timeout & Exponential Backoff Retry

Jika endpoint callback merchant tidak merespons dalam **5 detik** (HTTP timeout) atau mengembalikan status \`5xx\`, sistem **tidak langsung membatalkan notifikasi**, melainkan memicu mekanisme pengiriman ulang otomatis:

- **Cara kirim notifikasi saat merchant timeout:** Webhook Dispatcher memindahkan payload notifikasi ke antrean retry \`payment.webhook.retry\` dan mengirimkan alert ke kanal monitoring merchant jika kegagalan beruntun terjadi 3 kali.
- **Jadwal Exponential Backoff:** Percobaan ulang dilakukan pada detik ke-**3s**, **9s**, **27s**, **81s**, dan **243s** (maksimal **5 kali percobaan**).
- **Dead-Letter Queue (DLQ):** Jika percobaan ke-5 tetap timeout, event masuk ke \`payment.webhook.dlq\` agar merchant atau tim support dapat memicu *manual replay* melalui dashboard settlement.
- **Signature Header:** Setiap pengiriman ulang tetap menyertakan \`X-Callback-Signature\` (HMAC-SHA256) dan \`X-Retry-Attempt\`.

## Panduan Setup Lokal (Developer)

Gunakan placeholder environment berikut di file \`.env.local\` tanpa menyimpan kredensial asli di repositori:

\`\`\`env
PORT=8080
PAYMENT_DB_URL=postgresql://<DB_USER>:<DB_PASSWORD>@localhost:5432/payment_stg
WEBHOOK_SIGNING_SECRET=<VAULT_WEBHOOK_SECRET>
REDIS_URL=redis://localhost:6379
\`\`\`

Jalankan layanan secara lokal dengan \`pnpm dev\` dan pastikan worker \`webhook-dispatcher\` aktif.`,
  },
  {
    id: "doc-payment-postman",
    projectId: "proj-payment",
    title: "Payment_API_v2.postman_collection.json",
    format: "postman",
    status: "published",
    author: "Dina Kusuma (Backend Lead)",
    content: `# Payment API v2

Koleksi endpoint utama Payment Gateway v2 untuk pembuatan transaksi QRIS, pengecekan status pembayaran, dan simulasi callback webhook di environment staging.

## [POST] Create Transaction

**Folder:** Transactions / QRIS
**Endpoint:** \`POST https://api-stg.internal.co.id/payment/v2/transactions\`

Membuat transaksi pembayaran baru menggunakan metode **QRIS** atau Virtual Account dan menghasilkan QR string serta \`transaction_id\`. Gunakan endpoint ini ketika pengguna ingin membayar memakai QR atau QRIS dinamis.

**Headers:**
- \`Content-Type\`: \`application/json\`
- \`Authorization\`: \`Bearer <JWT_FROM_AUTH_SERVICE>\`
- \`X-Idempotency-Key\`: \`trx-20261213-0001\`

**Request Body (JSON):**
\`\`\`json
{
  "merchant_order_id": "ORD-2026-99120",
  "amount": 150000,
  "currency": "IDR",
  "payment_method": "QRIS",
  "expiry_seconds": 900,
  "callback_url": "https://merchant-stg.example.co.id/webhooks/payment"
}
\`\`\`

## [GET] Check Transaction Status

**Folder:** Transactions / Inquiry
**Endpoint:** \`GET https://api-stg.internal.co.id/payment/v2/transactions/TRX-2026-99120\`

Mengambil status terbaru suatu transaksi (\`PENDING\`, \`PAID\`, \`EXPIRED\`, atau \`FAILED\`) beserta timestamp penyelesaian dan referensi settlement.

**Headers:**
- \`Authorization\`: \`Bearer <JWT_FROM_AUTH_SERVICE>\`

## [POST] Simulate Webhook

**Folder:** Staging Tools
**Endpoint:** \`POST https://api-stg.internal.co.id/payment/v2/staging/simulate-webhook\`

Memicu simulasi callback status pembayaran **PAID** atau **EXPIRED** secara instan di lingkungan **staging** tanpa perlu memindai QRIS sungguhan melalui aplikasi mobile banking.

**Headers:**
- \`Content-Type\`: \`application/json\`
- \`Authorization\`: \`Bearer <JWT_FROM_AUTH_SERVICE>\`

**Request Body (JSON):**
\`\`\`json
{
  "transaction_id": "TRX-2026-99120",
  "simulated_status": "PAID",
  "paid_amount": 150000,
  "settlement_channel": "QRIS_ACQUIRER_STG"
}
\`\`\``,
  },
  {
    id: "doc-payment-v3-draft",
    projectId: "proj-payment",
    title: "DRAFT: Rencana Migrasi Payment Engine v3",
    format: "markdown",
    status: "draft",
    author: "Raka Pratama (Platform Eng)",
    content: `# Rencana Migrasi Payment Engine v3

> Status dokumen: **Draft Internal** — masih dalam tahap review arsitektur sebelum dipublikasikan ke tim lintas divisi.

## Latar Belakang Migrasi Kafka v3

Untuk menopang target throughput 4.500 TPS pada kuartal depan, Payment Engine v3 akan bermigrasi dari broker antrean lama ke **Apache Kafka v3 (KRaft mode)** tanpa ketergantungan ZooKeeper.

## Strategi Partisi & Consumer Group (Migrasi Kafka v3)

- Topik utama \`payment.events.v3\` akan dipecah menjadi **24 partisi** dengan partition key \`merchant_id\` agar urutan event per merchant tetap terjaga.
- Consumer group \`settlement-worker-v3\` menerapkan *cooperative sticky assignor* untuk meminimalkan *rebalance pause* saat autoscaling pod.
- Selama fase *dual-write shadow traffic*, event dikirim paralel ke v2 dan v3 selama 14 hari sebelum cutover penuh.

## Checklist Cutover Produksi

1. Verifikasi lag consumer < 200 ms pada beban puncak staging.
2. Aktifkan feature flag \`USE_KAFKA_V3_PRODUCER=true\` secara bertahap (10% -> 50% -> 100%).
3. Nonaktifkan pipeline v2 setelah rekonsiliasi H+2 selesai tanpa selisih.`,
  },
  {
    id: "doc-infra-servers",
    projectId: "proj-infra",
    title: "Server_Metadata_Inventory.md",
    format: "markdown",
    status: "published",
    author: "Budi Santoso (Infra SRE)",
    content: `# Inventaris Metadata Server Internal

Daftar host, alamat IP internal, port layanan, dan penanggung jawab (PIC) untuk lingkungan **staging** dan **sandbox internal**. Dokumen ini hanya menyimpan metadata topologi (tanpa password atau SSH key).

## Daftar IP Server Staging & Port Layanan

| Hostname | IP Internal | Environment | Port Utama | Layanan | PIC |
| :--- | :--- | :--- | :--- | :--- | :--- |
| \`stg-payment-api-01\` | \`10.24.10.15\` | Staging | \`8080\` | Payment Gateway API v2 | Dina Kusuma |
| \`stg-auth-sso-01\` | \`10.24.10.18\` | Staging | \`8081\` | Auth Service & OAuth2 SSO | Hendra Wijaya |
| \`stg-pgbouncer-01\` | \`10.24.10.22\` | Staging | \`6432\` | PgBouncer Connection Pooler | Budi Santoso |
| \`stg-qdrant-01\` | \`10.24.10.30\` | Staging | \`6333\` | Qdrant Vector Engine (gRPC \`6334\`) | Tim IIP |
| \`stg-kafka-01\` | \`10.24.10.41\` | Staging | \`9092\` | Kafka Broker Node 1 | Raka Pratama |

## Aturan Akses Jaringan & Firewall Internal

- Akses SSH ke seluruh server staging wajib melalui Bastion Host via VPN internal kantor dan autentikasi sertifikat SSO.
- Layanan \`10.24.10.15\` (\`stg-payment-api-01\`) hanya membuka port \`8080\` untuk ingress API Gateway internal dan Prometheus scraper di port \`9090\`.
- Untuk kredensial akses database atau service account, ambil melalui secret manager internal (\`<VAULT_INTERNAL_PATH>\`).`,
  },
  {
    id: "doc-infra-db-runbook",
    projectId: "proj-infra",
    title: "Incident_Runbook_DB_Connection_Pool.pdf",
    format: "pdf",
    status: "published",
    author: "Budi Santoso (Infra SRE)",
    content: `# Incident Runbook: DB Connection Pool Exhaustion

## Halaman 1 — Gejala & Dampak Insiden

**Judul Insiden:** Koneksi Database PostgreSQL Penuh (*Connection Pool Exhaustion*)
**Severity:** SEV-2 (Tinggi)
**Pesan Error Umum:**
- \`FATAL: sorry, too many clients already\`
- \`Timeout waiting for idle connection from pool (max_connections=200)\`
- Lonjakan latensi API \`504 Gateway Timeout\` pada layanan Payment Gateway dan Auth Service.

## Halaman 2 — Langkah Diagnosa Cepat

Jika koneksi database penuh atau saturasi pool mencapai > 95%, jalankan pemeriksaan berikut melalui terminal read-only DBA:

1. **Periksa total koneksi aktif berdasarkan state di PostgreSQL:**
   \`\`\`sql
   SELECT state, usename, application_name, count(*)
   FROM pg_stat_activity
   GROUP BY state, usename, application_name
   ORDER BY count(*) DESC;
   \`\`\`
2. **Identifikasi query yang macet pada status \`idle in transaction\` > 2 menit:**
   \`\`\`sql
   SELECT pid, now() - state_change AS duration, query
   FROM pg_stat_activity
   WHERE state = 'idle in transaction'
     AND now() - state_change > interval '2 minutes';
   \`\`\`

## Halaman 3 — Langkah Mitigasi & Pencegahan

1. **Putus sesi \`idle in transaction\` yang menggantung** (hanya untuk sesi worker non-migrasi yang terkonfirmasi macet):
   \`\`\`sql
   SELECT pg_terminate_backend(pid)
   FROM pg_stat_activity
   WHERE state = 'idle in transaction'
     AND now() - state_change > interval '5 minutes';
   \`\`\`
2. **Aktifkan / verifikasi PgBouncer Transaction Pooling** di host \`10.24.10.22:6432\` dengan \`default_pool_size = 40\` dan \`max_client_conn = 800\` agar koneksi aplikasi tidak langsung menghabiskan \`max_connections\` PostgreSQL.
3. **Eskalasi:** Jika pool kembali penuh dalam 10 menit, aktifkan mode *graceful degradation* pada worker batch non-kritis dan hubungi on-call SRE via kanal \`#inc-core-infra\`.`,
  },
  {
    id: "doc-auth-postman",
    projectId: "proj-auth",
    title: "OAuth2_SSO_Flow_&_Endpoints.postman_collection.json",
    format: "postman",
    status: "published",
    author: "Hendra Wijaya (Security & IAM)",
    content: `# OAuth2 SSO Flow & Endpoints

Dokumentasi alur autentikasi SSO internal berbasis OAuth 2.0 + OIDC, aturan masa berlaku JWT, rotasi refresh token, serta daftar endpoint token.

## Kebijakan Masa Berlaku JWT & Refresh Token Rotation

- **Access Token (JWT):** Berlaku **15 menit** (\`exp = 900s\`), ditandatangani dengan algoritma \`RS256\`, dan membawa klaim \`sub\`, \`roles\`, serta \`dept\`.
- **Refresh Token Rotation:** Berlaku **7 hari** dan bersifat *single-use*. Setiap panggilan ke \`/oauth2/refresh\` menerbitkan pasangan token baru sekaligus mencabut refresh token lama.
- **Deteksi Reuse:** Jika refresh token lama dipakai ulang setelah rotasi, seluruh sesi token dalam keluarga tersebut langsung dicabut (*revoke*) untuk mencegah pembajakan sesi.

## [POST] OAuth2 Token Exchange

**Folder:** OAuth2 / Token Lifecycle
**Endpoint:** \`POST https://api-stg.internal.co.id/auth/v1/oauth2/token\`

Menukar authorization code dari portal SSO menjadi pasangan JWT access token dan refresh token.

**Headers:**
- \`Content-Type\`: \`application/x-www-form-urlencoded\`

**Request Body (x-www-form-urlencoded):**
- \`grant_type\`: \`authorization_code\`
- \`client_id\`: \`cari-iip-portal-stg\`
- \`client_secret\`: \`<CLIENT_SECRET_FROM_VAULT>\`
- \`code\`: \`<AUTH_CODE_FROM_CALLBACK>\`

## [POST] Refresh Access Token

**Folder:** OAuth2 / Token Lifecycle
**Endpoint:** \`POST https://api-stg.internal.co.id/auth/v1/oauth2/refresh\`

Memperbarui access token JWT yang kedaluwarsa menggunakan refresh token aktif (memicu rotasi otomatis).

**Headers:**
- \`Content-Type\`: \`application/json\`

**Request Body (JSON):**
\`\`\`json
{
  "client_id": "cari-iip-portal-stg",
  "refresh_token": "<REFRESH_TOKEN_FROM_VAULT>"
}
\`\`\`

## [POST] Token Introspect

**Folder:** OAuth2 / Verification
**Endpoint:** \`POST https://api-stg.internal.co.id/auth/v1/oauth2/introspect\`

Memverifikasi apakah suatu token masih aktif dan belum dicabut sebelum layanan internal mengeksekusi operasi sensitif.

**Headers:**
- \`Content-Type\`: \`application/json\`
- \`Authorization\`: \`Bearer <SERVICE_JWT_FROM_AUTH_SERVICE>\`

**Request Body (JSON):**
\`\`\`json
{
  "token": "<ACCESS_TOKEN_TO_VERIFY>"
}
\`\`\``,
  },
];
