# IMPLEMENTATION PLAN — BookNest Online Bookstore (Microservices)

Dokumen ini merupakan rencana implementasi bertahap untuk proyek **BookNest – Online Bookstore** dengan arsitektur Microservices.

---

## 1. Hasil Pemeriksaan Workspace & Environment

Pemeriksaan awal dilakukan pada `c:\laragon\www\bookshopmicro`:

| Komponen | Status Saat Pemeriksaan | Catatan Implementasi |
|---|---|---|
| Direktori Workspace | Kosong (belum ada proyek sebelumnya) | Aman membuat struktur monorepo BookNest |
| Node.js | `v18.8.0` (`C:\laragon\bin\nodejs\node-v18`) | Gunakan Prisma `5.x`, Express `4.x`, Vite `5.x`, React `18.x` agar kompatibel penuh dengan Node 18.8 |
| npm | `8.18.0` | Siap untuk instalasi dependensi tiap service |
| Git | Terpasang | Siap untuk version control |
| Docker Desktop | Belum terpasang di host lokal | Tetap menyediakan `Dockerfile` lengkap & `docker-compose.yml` untuk `docker compose up --build`, sekaligus menyediakan runtime lokal portabel (PostgreSQL, Prometheus, Grafana, Jaeger) agar seluruh sistem, integration test, dan screenshot dapat dijalankan & diverifikasi langsung di mesin ini |
| PostgreSQL Lokal | Belum terpasang | Akan dijalankan menggunakan binary portabel PostgreSQL 16 (3 database terpisah: `book_catalog_db`, `book_orders_db`, `book_payments_db`) |

---

## 2. Rancangan Arsitektur Microservices BookNest

```
                               ┌──────────────────────────────────────┐
                               │     Frontend (React + Vite + TW)     │
                               │          http://localhost:5173       │
                               └──────────────────┬───────────────────┘
                                                  │ HTTP REST (+ Bearer JWT)
                                                  ▼
                               ┌──────────────────────────────────────┐
                               │        API Gateway (Port 3000)       │
                               │  - Routing /api/books, /orders, /pay │
                               │  - CORS, Correlation ID, Logging     │
                               │  - JWT Forwarding & Demo Login       │
                               │  - Health Check & Aggregated Docs    │
                               └───┬──────────────┬───────────────┬───┘
                                   │              │               │
                 /api/books/*      │   /api/orders│/*             │ /api/payments/*
                                   ▼              ▼               ▼
                      ┌────────────────┐  ┌───────────────┐  ┌─────────────────┐
                      │ Book Catalog   │  │ Order Service │  │ Payment Service │
                      │ Service (3001) │◄─┤   (3002)      │◄─┤     (3003)      │
                      │ [Public REST]  │  │ [JWT HS256]   │  │   [JWT HS256]   │
                      └───────┬────────┘  └───────┬───────┘  └────────┬────────┘
                              │                   │                   │
                              ▼                   ▼                   ▼
                      ┌────────────────┐  ┌───────────────┐  ┌─────────────────┐
                      │book_catalog_db │  │book_orders_db │  │book_payments_db │
                      │  (PostgreSQL)  │  │ (PostgreSQL)  │  │  (PostgreSQL)   │
                      └────────────────┘  └───────────────┘  └─────────────────┘

           Observability Plane:
           - Prometheus (9090) scrapes /metrics dari Gateway + 3 Services
           - Grafana (3030) menampilkan dashboard 5 kelompok metrik dari Prometheus
           - Jaeger (16686 / OTLP 4318) menerima distributed traces OpenTelemetry
```

### Aturan Kunci Arsitektur
1. **Tepat 3 Domain Microservices** (`catalog-service`, `order-service`, `payment-service`), masing-masing memiliki **tepat 5 endpoint bisnis** (total **15 endpoint bisnis**).
2. **Database per Service**: tidak ada akses silang antar-database. Komunikasi lintas domain wajib lewat REST API:
   - `Order Service -> Book Catalog Service` (`GET /books/:id` untuk verifikasi buku, stok, dan mengambil harga resmi; `PUT /books/:id` untuk pengurangan stok saat pesanan dibuat).
   - `Payment Service -> Order Service` (`GET /orders/:id` untuk verifikasi pesanan & nominal resmi; `PATCH /orders/:id/status` saat pembayaran berhasil/`PAID`).
3. **Autentikasi JWT HS256**: diverifikasi secara mandiri di middleware `Order Service` dan `Payment Service` (signature + `exp` -> `401 Unauthorized`). `API Gateway` meneruskan header `Authorization` dan menyediakan endpoint demo login `POST /api/auth/demo-login` khusus demonstrasi/pengujian (bukan microservice ke-4).
4. **Distributed Tracing & Metrics**: setiap service + gateway mengekspor metrik Prometheus (`/metrics`) dan mengirim OpenTelemetry spans via OTLP HTTP ke Jaeger dengan propagasi `traceparent` dan `X-Correlation-ID`.

---

## 3. Struktur Monorepo

```text
bookshopmicro/
├── IMPLEMENTATION_PLAN.md
├── README.md
├── .env.example
├── .gitignore
├── docker-compose.yml
├── gateway/
├── services/
│   ├── catalog-service/
│   ├── order-service/
│   └── payment-service/
├── frontend/
├── infrastructure/
│   ├── docker-compose.yml
│   ├── postgres/
│   │   └── init-databases.sql
│   ├── prometheus/
│   │   └── prometheus.yml
│   └── grafana/
│       └── provisioning/
│           ├── datasources/
│           └── dashboards/
├── docs/
│   └── openapi/
│       ├── catalog-service.yaml
│       ├── order-service.yaml
│       └── payment-service.yaml
├── tests/
│   └── integration/
├── postman/
├── scripts/
└── screenshots/
```

---

## 4. Tahapan Pengembangan

### Tahap 1 — Scaffolding & Konfigurasi Dasar
- Membuat `IMPLEMENTATION_PLAN.md`, `.env.example`, `.gitignore`.
- Menyusun skrip inisialisasi database PostgreSQL (`book_catalog_db`, `book_orders_db`, `book_payments_db`).

### Tahap 2 — Implementasi 3 Domain Microservices
- **Book Catalog Service (3001)**: Prisma schema (`Category`, `Book`), migration, seed 10 buku realistis (termasuk 8 judul wajib), controller/service/routes/middleware, OpenTelemetry + Prometheus metrics, 5 endpoint REST `/books`.
- **Order Service (3002)**: Prisma schema (`Order`, `OrderItem`), migration, JWT HS256 middleware, HTTP client ke Catalog Service (harga resmi + cek stok), OpenTelemetry + Prometheus metrics, 5 endpoint REST `/orders`.
- **Payment Service (3003)**: Prisma schema (`Payment`, `PaymentLog`), migration, JWT HS256 middleware, HTTP client ke Order Service (verifikasi pesanan + sinkronisasi status `PAID`), OpenTelemetry + Prometheus metrics, 5 endpoint REST `/payments`.

### Tahap 3 — API Gateway & Dokumentasi OpenAPI 3.0
- **API Gateway (3000)**: proxy routing `/api/books/*`, `/api/orders/*`, `/api/payments/*`, CORS, request logging, `X-Correlation-ID`, JWT forwarding, `POST /api/auth/demo-login`, `GET /health`, Prometheus `/metrics`, OpenTelemetry tracing, Swagger UI teragregasi `/docs`.
- **OpenAPI 3.0**: spesifikasi lengkap YAML untuk ketiga service (`docs/openapi/`).
- **Docker & Docker Compose**: `Dockerfile` per layanan + `docker-compose.yml` di root dan `infrastructure/`.

### Tahap 4 — Frontend BookNest (React + Vite + Tailwind CSS)
- Visual identity: Navy (`#0F172A` / `#1E3A5F`), White/Soft Gray, Warm Orange/Gold (`#F59E0B`), font Inter.
- Sampul buku lokal berkualitas tinggi (`frontend/public/covers/*.svg`).
- 7 halaman fungsional terhubung penuh ke API Gateway:
  1. Home Page
  2. Catalog Page
  3. Book Detail Page
  4. Cart Page
  5. Checkout Page
  6. Order History Page
  7. Payment Page

### Tahap 5 — Pengujian & Observability
- Menjalankan PostgreSQL (3 DB terpisah), migration, dan seed data.
- Menjalankan seluruh layanan (3 services + API Gateway + Frontend).
- Menjalankan 8 skenario Integration Testing (Jest + Supertest) melalui API Gateway dan mencatat tabel hasil aktual (PASS/FAIL).
- Menyediakan Postman Collection (`postman/`) dan script pembuat token (`scripts/generate-jwt.js`).
- Menjalankan Prometheus, Grafana (dashboard 5 kelompok metrik), dan Jaeger (distributed tracing lintas service).
- Mengambil screenshot nyata: Frontend, Grafana Dashboard, Jaeger Trace, dan Swagger UI.

### Tahap 6 — Dokumentasi Akademik
- Menyusun `README.md` lengkap berbahasa Indonesia yang mencakup seluruh 15 poin wajib beserta bukti hasil pengujian dan screenshot.
