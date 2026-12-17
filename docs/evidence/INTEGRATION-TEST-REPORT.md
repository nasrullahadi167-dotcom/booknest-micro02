# LAPORAN VALIDASI AKHIR INTEGRATION TESTING — BOOKNEST MICRO02

Dokumen ini merupakan laporan bukti eksekusi **Integration Testing** sistem **BookNest – Online Bookstore Microservices** yang dijalankan melalui **API Gateway (`http://localhost:3000`)** menggunakan **Postman Collection & Environment (via Newman / Postman CLI)** guna memenuhi tahap validasi akhir tugas **MICRO02**.

---

## 1. Tujuan Pengujian

1. Memvalidasi seluruh **8 skenario integration testing wajib** yang ditetapkan dosen melalui satu pintu masuk (**API Gateway Port 3000**).
2. Memastikan routing API Gateway, kepemilikan 3 domain microservices (`Book Catalog`, `Order`, `Payment`), serta isolasi 3 database PostgreSQL bekerja akurat secara end-to-end.
3. Memverifikasi keamanan autentikasi **JWT HS256** secara mandiri di **Order Service** dan **Payment Service**, termasuk penolakan HTTP `401 Unauthorized` untuk request tanpa token (`TOKEN_MISSING`) maupun token kedaluwarsa (`TOKEN_EXPIRED`) yang memiliki signature valid namun klaim `exp` telah lewat.
4. Membuktikan validitas data uji **ISBN-13** (tepat 13 digit dengan *check digit* Mod-10 valid) pada Skenario 2 (`POST /api/books`) dan integritas perhitungan harga di backend pada Skenario 4 (`POST /api/orders`).
5. Memverifikasi secara terpisah (**1 pengujian tambahan**) bahwa simulasi pembayaran berhasil (`PAID`) pada **Payment Service** otomatis menyinkronkan status pesanan pada **Order Service** menjadi `PAID`.

---

## 2. Metode Pengujian & Audit Transparansi (ISBN-13 & 11 Requests Newman)

- **Instrumen Utama**: Koleksi Postman v2.1 ([BookNest.postman_collection.json](postman/BookNest.postman_collection.json)) dan Environment Postman ([BookNest.postman_environment.json](postman/BookNest.postman_environment.json)) yang dieksekusi menggunakan **Newman (Postman CLI) v6.2.1**.
- **Audit Validitas ISBN-13 (Skenario 2)**:
  - Pre-request script Postman membangun 12 digit dasar `978602` + 6 digit unik lalu menghitung *check digit* resmi ISBN-13 menggunakan rumus $\text{check} = (10 - (\sum_{i=0}^{11} d_i \cdot w_i \bmod 10)) \bmod 10$ dengan bobot $w_i \in \{1, 3\}$ bergantian.
  - Pada eksekusi aktual dihasilkan ISBN-13 **`978-602-66-8204-8`** (`9786026682048`, **tepat 13 digit**; jumlah berbobot $9(1)+7(3)+8(1)+6(3)+0(1)+2(3)+6(1)+6(3)+8(1)+2(3)+0(1)+4(3) = 112$; check digit $(10 - (112 \bmod 10)) \bmod 10 = \mathbf{8}$ → **VALID**).
- **Transparansi Jumlah 11 Requests pada Newman**:
  Newman melaporkan `11 requests` dan `22 assertions` (`0 failed`, durasi `1307 ms`) dengan rincian eksplisit:
  1. **1 request persiapan autentikasi** (`0.1 POST /api/auth/demo-login`, `200 OK`, `49 ms`) — diperlukan untuk menerbitkan token JWT HS256 valid ke variabel environment `{{jwtToken}}` sebelum menjalankan skenario terproteksi.
  2. **8 requests skenario wajib MICRO02** (`Skenario 1` s.d. `Skenario 8`).
  3. **2 requests untuk 1 pengujian tambahan PAID Sync** (`Tambahan A: PUT /api/payments/26/status` `{status: "PAID"}` + `Tambahan B: GET /api/orders/26` untuk memverifikasi status pesanan pada Order Service).
- **Aturan Chaining ID Realistis**:
  - Skenario 1 → `availableBookId = 1` (*Atomic Habits*, Rp108.000).
  - Skenario 2 → `createdBookId = 15`, `isbn = 978-602-66-8204-8`.
  - Skenario 4 → `createdOrderId = 26` (`BN-20261216-9569`, `totalAmount = 216000`).
  - Skenario 6 → `createdPaymentId = 26` (`PAY-20261216-603315`, `orderId = 26`).
  - Skenario 7 & 8 menggunakan `createdPaymentId = 26` dan `createdOrderId = 26` secara konsisten.

---

## 3. Lingkungan Pengujian

| Komponen | Alamat & Port | Status Health | Database / Keterangan |
|---|---|---|---|
| **API Gateway** | `http://localhost:3000` | `ok` | Single Entry Point + CORS + `X-Correlation-ID` + JWT Forwarding |
| **Book Catalog Service** | `http://localhost:3001` | `ok` (`up`) | `book_catalog_db` (`connected`) — Publik tanpa JWT |
| **Order Service** | `http://localhost:3002` | `ok` (`up`) | `book_orders_db` (`connected`) — JWT HS256 Mandiri |
| **Payment Service** | `http://localhost:3003` | `ok` (`up`) | `book_payments_db` (`connected`) — JWT HS256 Mandiri |
| **Runtime** | Node.js `v18.8.0` (Windows) | Aktif | PostgreSQL (`localhost:5432`), Newman `v6.2.1` |

---

## 4. Ringkasan Hasil Pengujian (PASS / FAIL)

### A. Delapan Skenario Wajib MICRO02 (`8 / 8 PASS`)

| No | Method | Endpoint (API Gateway) | Kondisi Pengujian | Expected Status | Actual Status | Waktu | Hasil | Bukti Screenshot & JSON |
|---:|---|---|---|---:|---:|---:|:---:|---|
| 1 | `GET` | `/api/books` | Request normal katalog publik | `200 OK` | `200 OK` | 188 ms | **PASS** | [Screenshot](postman/screenshots/01-scenario-1-get-books.png) • [JSON](postman/responses/01-get-books.json) |
| 2 | `POST` | `/api/books` | Data buku valid & ISBN-13 valid (`978-602-66-8204-8`) | `201 Created` | `201 Created` (`id: 15`) | 25 ms | **PASS** | [Screenshot](postman/screenshots/02-scenario-2-post-books.png) • [JSON](postman/responses/02-post-books.json) |
| 3 | `GET` | `/api/books/999999` | ID buku tidak ditemukan | `404 Not Found` | `404 Not Found` (`BOOK_NOT_FOUND`) | 12 ms | **PASS** | [Screenshot](postman/screenshots/03-scenario-3-get-book-404.png) • [JSON](postman/responses/03-get-book-not-found.json) |
| 4 | `POST` | `/api/orders` | JWT valid & buku tersedia (`bookId: 1`, `qty: 2`) | `201 Created` | `201 Created` (`id: 26`, `total: 216000`) | 162 ms | **PASS** | [Screenshot](postman/screenshots/04-scenario-4-post-orders.png) • [JSON](postman/responses/04-post-orders.json) |
| 5 | `GET` | `/api/orders/999999` | ID pesanan tidak ditemukan + **JWT valid** | `404 Not Found` | `404 Not Found` (`ORDER_NOT_FOUND`) | 9 ms | **PASS** | [Screenshot](postman/screenshots/05-scenario-5-get-order-404.png) • [JSON](postman/responses/05-get-order-not-found.json) |
| 6 | `POST` | `/api/payments` | JWT valid & pesanan tersedia (`orderId: 26`) | `201 Created` | `201 Created` (`id: 26`, `amount: 216000`) | 108 ms | **PASS** | [Screenshot](postman/screenshots/06-scenario-6-post-payments.png) • [JSON](postman/responses/06-post-payments.json) |
| 7 | `PUT` | `/api/payments/26/status` | **JWT kedaluwarsa** (signature HS256 valid, `exp` lewat) | `401 Unauthorized` | `401 Unauthorized` (`TOKEN_EXPIRED`) | 8 ms | **PASS** | [Screenshot](postman/screenshots/07-scenario-7-put-payment-401-expired.png) • [JSON](postman/responses/07-put-payment-status-expired-jwt.json) |
| 8 | `GET` | `/api/orders/26` | **Tanpa JWT** | `401 Unauthorized` | `401 Unauthorized` (`TOKEN_MISSING`) | 9 ms | **PASS** | [Screenshot](postman/screenshots/08-scenario-8-get-order-401-no-jwt.png) • [JSON](postman/responses/08-get-order-no-jwt.json) |

![Ringkasan Eksekusi Newman](postman/screenshots/10-newman-summary-all-scenarios.png)

---

## 5. Satu Pengujian Tambahan — Terpisah dari 8 Skenario Wajib (`1 / 1 PASS`)

| Langkah | Method & Endpoint | Kondisi | Expected | Actual | Waktu | Hasil |
|---|---|---|---:|---:|---:|:---:|
| Tambahan A | `PUT /api/payments/26/status` | JWT valid + `{ "status": "PAID" }` | `200 OK` | `200 OK` (`data.status = "PAID"`, `orderSync.status = "PAID"`) | 23 ms | **PASS** |
| Tambahan B | `GET /api/orders/26` | JWT valid (verifikasi ke Order Service) | `200 OK` | `200 OK` (`data.status = "PAID"`) | 11 ms | **PASS** |

- **Bukti Screenshot**: [09-additional-payment-paid-sync.png](postman/screenshots/09-additional-payment-paid-sync.png)
- **Bukti JSON**: [09a-additional-put-payment-paid.json](postman/responses/09a-additional-put-payment-paid.json) & [09b-additional-get-order-paid.json](postman/responses/09b-additional-get-order-paid.json)

![Pengujian Tambahan PAID Sync](postman/screenshots/09-additional-payment-paid-sync.png)

---

## 6. Lokasi Seluruh Artefak Bukti Pengujian

- [BookNest.postman_collection.json](postman/BookNest.postman_collection.json)
- [BookNest.postman_environment.json](postman/BookNest.postman_environment.json)
- [newman-execution-log.txt](postman/newman-execution-log.txt) & [newman-run-report.json](postman/newman-run-report.json)
- [request-response-evidence.json](postman/request-response-evidence.json) & [test-summary.md](postman/test-summary.md)
- Folder `docs/evidence/postman/responses/` (11 file JSON individual)
- Folder `docs/evidence/postman/screenshots/` (10 file PNG: 8 skenario wajib + 1 pengujian tambahan + 1 ringkasan Newman)
