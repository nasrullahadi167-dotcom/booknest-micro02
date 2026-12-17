# BookNest – Online Bookstore (Arsitektur Microservices)

**BookNest** adalah aplikasi toko buku online *full-stack* yang dibangun menggunakan arsitektur **Microservices**, dilengkapi **API Gateway**, **Database-per-Service (PostgreSQL + Prisma ORM)**, **autentikasi JWT (HS256)** secara mandiri pada service terproteksi, **dokumentasi OpenAPI 3.0 / Swagger UI**, **8 skenario Integration Testing**, serta **Observability** menggunakan **Prometheus, Grafana, OpenTelemetry, dan Jaeger**.

---

## 1. Deskripsi Proyek

BookNest merupakan platform toko buku online modern yang memungkinkan pengguna untuk:
1. Menjelajahi katalog buku realistis (*Atomic Habits*, *Filosofi Teras*, *Laskar Pelangi*, *Bumi Manusia*, *Laut Bercerita*, *Rich Dad Poor Dad*, *The Psychology of Money*, *Negeri 5 Menara*, *Sapiens*, dan *Building Microservices*).
2. Melihat detail buku lengkap beserta kategori, ISBN, penulis, harga, dan stok terkini.
3. Mencari buku berdasarkan judul/penulis serta menyaring berdasarkan kategori dan urutan harga/rating.
4. Menambahkan buku ke keranjang belanja dan mengatur jumlah pembelian.
5. Membuat pesanan (*checkout*) dengan **verifikasi stok dan perhitungan harga resmi di backend** (bukan mempercayai harga dari frontend).
6. Melakukan simulasi pembayaran (`PAID` / `FAILED`) yang otomatis menyinkronkan status pesanan antar-microservice.
7. Melihat riwayat pesanan dan status pembayaran beserta log audit transaksi (`PaymentLog`).

---

## 2. Tujuan Proyek

1. Menerapkan prinsip perancangan **Microservices Architecture** secara benar, terukur, dan tidak berlebihan (*over-engineered*).
2. Memisahkan domain bisnis ke dalam **tepat 3 domain microservices** dengan kepemilikan database yang terisolasi (*Database per Service*).
3. Menerapkan komunikasi lintas layanan melalui **REST API** serta **API Gateway** sebagai satu-satunya pintu masuk klien.
4. Menerapkan keamanan API menggunakan **JSON Web Token (JWT HS256)** yang diverifikasi secara mandiri di setiap service terproteksi.
5. Membuktikan keandalan sistem melalui **8 skenario Integration Testing** terotomatisasi (Jest + Supertest & Postman).
6. Menerapkan pilar **Observability** (Metrics via Prometheus & Grafana, Distributed Tracing via OpenTelemetry & Jaeger, dan Correlation ID Logging).

---

## 3. Arsitektur Microservices

```text
                       ┌──────────────────────────────────────────┐
                       │     Frontend (React + Vite + Tailwind)   │
                       │            http://localhost:5173         │
                       └────────────────────┬─────────────────────┘
                                            │ HTTP REST (+ Bearer JWT)
                                            ▼
                       ┌──────────────────────────────────────────┐
                       │          API Gateway (Port 3000)         │
                       │  • Routing: /api/books, /orders, /pay    │
                       │  • CORS, Request Logging, Error Handling │
                       │  • X-Correlation-ID & JWT Forwarding     │
                       │  • Demo Login Helper (/api/auth/...)     │
                       │  • Health Check (/health) & Docs (/docs) │
                       └───┬────────────────┬─────────────────┬───┘
                           │                │                 │
         /api/books/*      │   /api/orders/*│                 │ /api/payments/*
                           ▼                ▼                 ▼
              ┌─────────────────┐  ┌─────────────────┐  ┌──────────────────┐
              │ Book Catalog    │  │ Order Service   │  │ Payment Service  │
              │ Service (3001)  │◄─┤     (3002)      │◄─┤      (3003)      │
              │ [Publik]        │  │ [JWT HS256]     │  │   [JWT HS256]    │
              └────────┬────────┘  └────────┬────────┘  └────────┬─────────┘
                       │                    │                    │
                       ▼                    ▼                    ▼
              ┌─────────────────┐  ┌─────────────────┐  ┌──────────────────┐
              │ book_catalog_db │  │ book_orders_db  │  │ book_payments_db │
              │  (PostgreSQL)   │  │  (PostgreSQL)   │  │   (PostgreSQL)   │
              └─────────────────┘  └─────────────────┘  └──────────────────┘

   Observability Stack:
   • Prometheus (:9090)  — Scrape /metrics dari Gateway & 3 Services (5 kelompok metrik)
   • Grafana (:3030)     — Dashboard visualisasi metrik real-time
   • Jaeger (:16686)     — Distributed Tracing (OTLP HTTP :4318)
```

### Alur Komunikasi Antarlayanan (REST API — Tanpa Akses Cross-Database)
- **Order Service → Book Catalog Service**: Saat `POST /orders`, Order Service memanggil `GET /books/:id` ke Book Catalog Service untuk memastikan buku ada, stok mencukupi, dan mengambil **harga resmi katalog** (harga dari client diabaikan). Setelah pesanan dibuat, stok diperbarui via `PUT /books/:id`.
- **Payment Service → Order Service**: Saat `POST /payments`, Payment Service memanggil `GET /orders/:id` (dengan meneruskan Bearer JWT & `X-Correlation-ID`) untuk memastikan pesanan benar-benar ada dan mengambil nominal tagihan resmi. Saat simulasi pembayaran berhasil (`PUT /payments/:id/status` dengan `PAID`), Payment Service memanggil `PATCH /orders/:id/status` untuk memperbarui status pesanan menjadi `PAID`.

---

## 4. Alasan Pembagian Tiga Service

Pembagian domain mengikuti prinsip **Bounded Context (Domain-Driven Design)** dan **Single Responsibility Principle**:

1. **Book Catalog Service (`:3001`)**
   - **Alasan**: Trafik pembacaan katalog jauh lebih tinggi dibanding transaksi pembelian dan bersifat publik (tanpa login). Memisahkannya memungkinkan penskalaan (*scaling*) mandiri untuk beban baca tinggi tanpa membebani proses transaksi.
2. **Order Service (`:3002`)**
   - **Alasan**: Bertanggung jawab atas siklus hidup pesanan, validasi keranjang terhadap katalog, dan perhitungan total harga yang otoritatif di backend. Membutuhkan autentikasi JWT untuk melindungi data pesanan pengguna.
3. **Payment Service (`:3003`)**
   - **Alasan**: Transaksi pembayaran memiliki kebutuhan audit tinggi (`PaymentLog`), status tersendiri (`PENDING`, `PAID`, `FAILED`), dan perubahan metode pembayaran yang independen dari struktur pesanan.

---

## 5. Tabel Dekomposisi Entitas

Setiap microservice memiliki database PostgreSQL tersendiri dan **tidak pernah melakukan query langsung ke database milik service lain**.

| Microservice | Port | Database | Entitas | Atribut Utama | Relasi |
|---|---:|---|---|---|---|
| **Book Catalog Service** | `3001` | `book_catalog_db` | `Category` | `id`, `name`, `slug`, `description` | `1 : N` ke `Book` |
| | | | `Book` | `id`, `title`, `author`, `isbn`, `description`, `price`, `stock`, `coverUrl`, `publishedYear`, `rating`, `isFeatured`, `categoryId` | `N : 1` ke `Category` |
| **Order Service** | `3002` | `book_orders_db` | `Order` | `id`, `orderNumber`, `userId`, `customerName`, `customerEmail`, `shippingAddress`, `totalAmount`, `status` | `1 : N` ke `OrderItem` |
| | | | `OrderItem` | `id`, `orderId`, `bookId` *(referensi logis)*, `bookTitle`, `bookAuthor`, `unitPrice`, `quantity`, `subtotal` | `N : 1` ke `Order` |
| **Payment Service** | `3003` | `book_payments_db` | `Payment` | `id`, `transactionCode`, `orderId` *(referensi logis)*, `userId`, `method`, `amount`, `status`, `paidAt` | `1 : N` ke `PaymentLog` |
| | | | `PaymentLog` | `id`, `paymentId`, `previousStatus`, `newStatus`, `note`, `createdAt` | `N : 1` ke `Payment` |

---

## 6. Daftar 15 Endpoint Bisnis

Seluruh endpoint diakses oleh Frontend dan Postman melalui **API Gateway (`http://localhost:3000`)**:

### A. Book Catalog Service (5 Endpoint — Publik)

| No | Method | Endpoint via Gateway | Endpoint Internal Service | Deskripsi | Auth |
|---:|---|---|---|---|---|
| 1 | `GET` | `/api/books` | `GET /books` | Mengambil daftar buku, mendukung `?search=`, `?category=`, `?sort=` | Publik |
| 2 | `POST` | `/api/books` | `POST /books` | Menambahkan buku baru ke katalog | Publik |
| 3 | `GET` | `/api/books/:id` | `GET /books/:id` | Mengambil detail buku berdasarkan ID | Publik |
| 4 | `PUT` | `/api/books/:id` | `PUT /books/:id` | Memperbarui data buku (harga, stok, judul, dll.) | Publik |
| 5 | `DELETE` | `/api/books/:id` | `DELETE /books/:id` | Menghapus buku dari katalog | Publik |

### B. Order Service (5 Endpoint — Terproteksi JWT HS256)

| No | Method | Endpoint via Gateway | Endpoint Internal Service | Deskripsi | Auth |
|---:|---|---|---|---|---|
| 6 | `POST` | `/api/orders` | `POST /orders` | Membuat pesanan baru (cek buku & hitung harga resmi dari Catalog Service) | JWT HS256 |
| 7 | `GET` | `/api/orders` | `GET /orders` | Mengambil daftar riwayat pesanan | JWT HS256 |
| 8 | `GET` | `/api/orders/:id` | `GET /orders/:id` | Mengambil detail pesanan berdasarkan ID | JWT HS256 |
| 9 | `PATCH` | `/api/orders/:id/status` | `PATCH /orders/:id/status` | Memperbarui status pesanan (`PENDING`, `PAID`, `CANCELLED`) | JWT HS256 |
| 10 | `DELETE` | `/api/orders/:id` | `DELETE /orders/:id` | Menghapus pesanan berdasarkan ID | JWT HS256 |

### C. Payment Service (5 Endpoint — Terproteksi JWT HS256)

| No | Method | Endpoint via Gateway | Endpoint Internal Service | Deskripsi | Auth |
|---:|---|---|---|---|---|
| 11 | `POST` | `/api/payments` | `POST /payments` | Membuat transaksi pembayaran setelah memverifikasi pesanan ke Order Service | JWT HS256 |
| 12 | `GET` | `/api/payments` | `GET /payments` | Mengambil daftar transaksi pembayaran beserta log | JWT HS256 |
| 13 | `GET` | `/api/payments/:id` | `GET /payments/:id` | Mengambil detail pembayaran berdasarkan ID | JWT HS256 |
| 14 | `PUT` | `/api/payments/:id/status` | `PUT /payments/:id/status` | Memperbarui status pembayaran (`PAID`/`FAILED`) & sinkronisasi ke Order Service | JWT HS256 |
| 15 | `GET` | `/api/payments/order/:orderId` | `GET /payments/order/:orderId` | Mengambil transaksi pembayaran berdasarkan Order ID | JWT HS256 |

> **Dokumentasi OpenAPI 3.0**: Tersedia pada [docs/openapi/catalog-service.yaml](docs/openapi/catalog-service.yaml), [docs/openapi/order-service.yaml](docs/openapi/order-service.yaml), dan [docs/openapi/payment-service.yaml](docs/openapi/payment-service.yaml), serta Swagger UI terpadu pada `http://localhost:3000/docs`.

---

## 7. Penjelasan API Gateway

API Gateway (`gateway/`, Port `3000`) berfungsi sebagai **Single Entry Point** (bukan microservice bisnis keempat). Fitur utamanya:
- **Request Routing**: Meneruskan `/api/books/*` → `:3001/books/*`, `/api/orders/*` → `:3002/orders/*`, dan `/api/payments/*` → `:3003/payments/*`.
- **CORS & Request Logging**: Mengizinkan akses frontend (`:5173`) dan mencatat metode, path, status, durasi, serta correlation ID.
- **Request Correlation ID**: Menghasilkan header `X-Correlation-ID` (UUID) jika belum dikirim klien dan meneruskannya ke seluruh service untuk pelacakan log end-to-end.
- **JWT Forwarding**: Meneruskan header `Authorization: Bearer <token>` secara utuh tanpa menghapus kewajiban verifikasi pada masing-masing service.
- **Centralized Error Handling**: Mengembalikan respons JSON terstruktur (`502 Bad Gateway` / `404` / `500`) jika upstream service bermasalah.
- **Health Check & Swagger UI**: `GET /health` memeriksa status Gateway dan ketiga downstream service; `/docs` menyajikan dokumentasi OpenAPI 3.0 terpadu.

---

## 8. Penjelasan Autentikasi JWT

Autentikasi **JSON Web Token (JWT)** diterapkan pada **Order Service** dan **Payment Service**, sedangkan **Book Catalog Service** tetap publik.

- **Algoritma**: `HS256` dengan secret yang diambil dari environment variable `JWT_SECRET`.
- **Verifikasi Mandiri di Tiap Service**: Middleware `authenticateJWT` pada `services/order-service/src/middleware/auth.middleware.js` dan `services/payment-service/src/middleware/auth.middleware.js` secara independen memeriksa:
  1. Keberadaan header `Authorization: Bearer <token>` → jika tidak ada, tolak dengan **HTTP 401 (`TOKEN_MISSING`)**.
  2. Validitas signature HS256 menggunakan `JWT_SECRET` → jika tidak cocok, tolak dengan **HTTP 401 (`TOKEN_INVALID`)**.
  3. Klaim waktu kedaluwarsa (`exp`) → jika kedaluwarsa, tolak dengan **HTTP 401 (`TOKEN_EXPIRED`)**.
- **Mekanisme Demo Login & Script Token**:
  - Endpoint `POST /api/auth/demo-login` diletakkan pada API Gateway **hanya sebagai mekanisme demonstrasi/pengujian** (bukan microservice bisnis keempat).
  - Tersedia pula CLI script pembuat token untuk pengujian Postman/manual:
    ```bash
    node scripts/generate-jwt.js            # Menghasilkan JWT valid (HS256)
    node scripts/generate-jwt.js --expired  # Menghasilkan JWT kedaluwarsa (expired)
    ```

---

## 9. Cara Menjalankan Aplikasi

### Opsi A — Menggunakan Docker Compose (Direkomendasikan — Satu Perintah)

Pastikan Docker Desktop telah terpasang dan berjalan, lalu salin `.env.example` menjadi `.env`:

```bash
cp .env.example .env
docker compose up --build
```

Perintah bermanfaat lainnya:
```bash
# Melihat log seluruh layanan secara real-time
docker compose logs -f

# Melihat log layanan tertentu (mis. order-service)
docker compose logs -f order-service

# Menghentikan seluruh container
docker compose down

# Menghentikan dan menghapus volume database
docker compose down -v
```

### Opsi B — Menjalankan Secara Lokal (Node.js)

1. Salin `.env.example` menjadi `.env` dan pastikan PostgreSQL berjalan di `localhost:5432`.
2. Install dependensi untuk seluruh komponen:
   ```bash
   cd services/catalog-service && npm install
   cd ../order-service && npm install
   cd ../payment-service && npm install
   cd ../../gateway && npm install
   cd ../frontend && npm install
   cd ../tests && npm install
   ```
3. Jalankan migration & seed database (lihat Bagian 10).
4. Jalankan seluruh layanan (atau gunakan `powershell -ExecutionPolicy Bypass -File scripts/start-all-local.ps1`):
   - Frontend: `http://localhost:5173`
   - API Gateway: `http://localhost:3000` (Swagger UI: `http://localhost:3000/docs`)
   - Book Catalog Service: `http://localhost:3001`
   - Order Service: `http://localhost:3002`
   - Payment Service: `http://localhost:3003`
   - Prometheus: `http://localhost:9090`
   - Grafana: `http://localhost:3030` (login: `admin` / `admin`)
   - Jaeger UI: `http://localhost:16686`

---

## 10. Cara Menjalankan Database (Migration & Seed)

Apabila menggunakan Docker Compose, inisialisasi 3 database (`infrastructure/postgres/init-databases.sql`), `prisma migrate deploy`, dan `seed.js` berjalan **otomatis** saat startup container.

Apabila menjalankan secara lokal:
```powershell
# 1. Buat 3 database terpisah di PostgreSQL (book_catalog_db, book_orders_db, book_payments_db)
#    (Jika belum memasang PostgreSQL lokal, jalankan: node scripts/start-local-postgres.js)

# 2. Migration & Seed Book Catalog Service
cd services/catalog-service
$env:DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/book_catalog_db?schema=public"
npx prisma migrate deploy
node prisma/seed.js

# 3. Migration Order Service
cd ../order-service
$env:DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/book_orders_db?schema=public"
npx prisma migrate deploy

# 4. Migration Payment Service
cd ../payment-service
$env:DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/book_payments_db?schema=public"
npx prisma migrate deploy
```

---

## 11. Cara Menjalankan Integration Test

Integration test menggunakan **Jest + Supertest** yang didefinisikan pada file [tests/integration/booknest.integration.test.js](tests/integration/booknest.integration.test.js). Suite ini menguji langsung seluruh **8 skenario wajib** ditambah **1 pengujian tambahan** (verifikasi sinkronisasi pembayaran `PAID` ke Order Service) melalui **API Gateway (`http://localhost:3000`)**.

```bash
cd tests
npm test
```

> **Catatan Jumlah Test Jest**: Output terminal Jest akan menampilkan `Tests: 9 passed, 9 total` karena terdiri dari **8 skenario wajib** + **1 pengujian tambahan** verifikasi komunikasi antarlayanan.

Selain itu, tersedia koleksi Postman lengkap pada [postman/BookNest.postman_collection.json](postman/BookNest.postman_collection.json) yang dapat langsung diimpor ke aplikasi Postman.

---

## 12. Hasil Pengujian Integration Testing

Pengujian dijalankan ulang langsung terhadap sistem BookNest yang aktif (`cd tests && npm test`, durasi `0.896 s`) dengan hasil **8/8 skenario wajib PASS** dan **1/1 pengujian tambahan PASS** (total Jest: **9/9 PASS**).

### A. 8/8 Skenario Pengujian Wajib (Ketentuan Tugas)

| No | Method | Endpoint | Kondisi Pengujian | Expected Status | Actual Status | Hasil |
|---:|---|---|---|---:|---:|:---:|
| 1 | `GET` | `/api/books` | Request normal (katalog publik) | `200 OK` | `200` | **PASS** |
| 2 | `POST` | `/api/books` | Data buku valid | `201 Created` | `201` | **PASS** |
| 3 | `GET` | `/api/books/999999` | ID buku tidak ditemukan | `404 Not Found` | `404` | **PASS** |
| 4 | `POST` | `/api/orders` | JWT valid & buku tersedia (harga dihitung backend dari Catalog Service) | `201 Created` | `201` | **PASS** |
| 5 | `GET` | `/api/orders/999999` | ID pesanan tidak ditemukan + **JWT valid** | `404 Not Found` | `404` | **PASS** |
| 6 | `POST` | `/api/payments` | JWT valid & pesanan tersedia | `201 Created` | `201` | **PASS** |
| 7 | `PUT` | `/api/payments/:id/status` | **JWT kedaluwarsa (`exp` lewat)** | `401 Unauthorized` | `401` (`TOKEN_EXPIRED`) | **PASS** |
| 8 | `GET` | `/api/orders/:id` | **Tanpa header JWT** | `401 Unauthorized` | `401` (`TOKEN_MISSING`) | **PASS** |

*Catatan ID dinamis*: Pada eksekusi terakhir, skenario 4 membuat Order `#24` dan skenario 6 membuat Payment `#24`, sehingga skenario 7 menguji `PUT /api/payments/24/status` dan skenario 8 menguji `GET /api/orders/24`.

### B. 1/1 Pengujian Tambahan (Di Luar 8 Skenario Wajib)

| No | Nama Pengujian | Endpoint & Method | Fungsi Pengujian | Expected Status | Actual Status | Hasil |
|---:|---|---|---|---:|---:|:---:|
| +1 | Verifikasi Tambahan: Simulasi pembayaran `PAID` menyinkronkan status pesanan di Order Service | `PUT /api/payments/:id/status` (`{ status: "PAID" }`, JWT valid) dilanjutkan `GET /api/orders/:id` (JWT valid) | Membuktikan komunikasi bisnis antarlayanan **Payment Service → Order Service**: ketika pembayaran disimulasikan berhasil (`PAID`), status pesanan pada `book_orders_db` otomatis diperbarui menjadi `PAID` | `200 OK` & `200 OK` (`order.status === "PAID"`) | `200` & `200` (`PAID`) | **PASS** |

### Ringkasan Eksekusi Aktual (`npm test`)
- **Pengujian Wajib**: `8 / 8 PASS`
- **Pengujian Tambahan**: `1 / 1 PASS`
- **Total Suite Jest**: `1 passed, 1 total` | `Tests: 9 passed, 9 total` (`0.896 s`)

---

## 13. Penjelasan Lima Kelompok Metrik Observability

Setiap layanan (`api-gateway`, `catalog-service`, `order-service`, `payment-service`) mengekspor metrik pada `/metrics` menggunakan `prom-client`, di-scrape oleh **Prometheus** setiap 5 detik, dan divisualisasikan pada **Grafana Dashboard** (`infrastructure/grafana/provisioning/dashboards/booknest-dashboard.json`):

1. **Request Rate (`http_requests_total`)**
   - Mengukur jumlah request API per detik (`rate(http_requests_total[1m])`) untuk mengetahui beban trafik masing-masing microservice.
2. **Response Time (`http_request_duration_seconds`)**
   - Menggunakan Histogram untuk menghitung persentil **p50 (median)** dan **p95 (latensi ekor)** menggunakan fungsi `histogram_quantile(0.50, ...)` dan `histogram_quantile(0.95, ...)`.
3. **Error Rate (`status_code=~"4..|5.."`)**
   - Menghitung persentase kegagalan HTTP (`4xx` dan `5xx`) dibanding total request guna mendeteksi gangguan atau kegagalan autentikasi/validasi secara cepat.
4. **Active Requests (`http_active_requests`)**
   - Metrik bertipe Gauge yang meningkat saat request masuk dan menurun saat respons selesai (`res.on('finish')`), menunjukkan konkurensi request yang sedang diproses.
5. **Resource Usage (`process_cpu_seconds_total`, `process_resident_memory_bytes`, `nodejs_heap_size_used_bytes`)**
   - Memantau utilisasi CPU (%) dan penggunaan memori (RSS & Node.js Heap dalam MB) di tiap proses service.

---

## 14. Contoh Distributed Tracing (OpenTelemetry + Jaeger)

Seluruh service diinstrumentasi menggunakan **OpenTelemetry Node SDK** (`@opentelemetry/instrumentation-http` dan `@opentelemetry/instrumentation-express`) yang mengekspor span via **OTLP HTTP (`:4318/v1/traces`)** ke **Jaeger** dengan propagasi header standar W3C `traceparent`.

### Bukti Perjalanan Request Lintas Service
Pada pengujian aktual, request `POST /api/orders` terekam dalam **satu Trace ID yang sama**:

- **Trace ID**: `657aebb6490f4c356100a09a129fbe75`
- **Total Durasi**: `20.86 ms` | **Jumlah Service**: `3` | **Total Spans**: `43`
- **Jalur Eksekusi**:
  1. `api-gateway` (`POST /` → `correlationMiddleware` → `metricsMiddleware` → proxy `POST` ke Order Service)
  2. `order-service` (`POST /` → `router - /orders` → `middleware - authenticateJWT` `775µs` → memanggil Book Catalog Service via HTTP `GET`)
  3. `catalog-service` (`GET /books/:id` `3.06ms` untuk verifikasi stok & harga resmi katalog, dilanjutkan `PUT /books/:id` untuk pembaruan stok)

---

## Bukti Screenshot Implementasi

### 1. Frontend BookNest — Beranda & Katalog Buku
![BookNest Home Page](screenshots/01-frontend-home.png)
![BookNest Catalog Page](screenshots/02-frontend-catalog.png)

### 2. Frontend BookNest — Simulasi Pembayaran & Sinkronisasi Order
![BookNest Payment Simulation](screenshots/05-frontend-payment-paid.png)

### 3. OpenAPI 3.0 — Swagger UI pada API Gateway
![BookNest Swagger OpenAPI 3.0](screenshots/07-swagger-openapi.png)

### 4. Prometheus Targets (Semua Service UP)
![Prometheus Targets](screenshots/10-prometheus-targets.png)

### 5. Grafana Dashboard — 5 Kelompok Metrik Observability
![Grafana Observability Dashboard](screenshots/11-grafana-dashboard.png)

### 6. Jaeger UI — Distributed Tracing Lintas 3 Service (Satu Trace ID)
![Jaeger Distributed Trace](screenshots/08-jaeger-distributed-trace.png)

---

## 15. Kesimpulan

Aplikasi **BookNest – Online Bookstore** berhasil dirancang, diimplementasikan, dijalankan, dan diverifikasi sesuai seluruh ketentuan arsitektur Microservices:
- Memiliki **tepat 3 domain microservices** (`Book Catalog`, `Order`, `Payment`) dengan **15 endpoint bisnis** dan **3 database PostgreSQL terpisah**.
- Memiliki **API Gateway** sebagai satu-satunya pintu masuk serta **autentikasi JWT HS256** yang diverifikasi secara mandiri pada Order Service dan Payment Service.
- Seluruh **8/8 skenario Integration Testing wajib** (ditambah **1/1 pengujian tambahan** sinkronisasi pembayaran `PAID` ke Order Service; total **9/9 PASS** pada Jest) berjalan dan lulus.
- Frontend React.js modern terhubung penuh ke API Gateway tanpa data statis/hardcode.
- Pilar **Observability** terbukti nyata melalui metrik langsung pada **Prometheus & Grafana** serta **Distributed Tracing** lintas service pada **Jaeger**.
