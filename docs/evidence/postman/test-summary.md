# Ringkasan Tabel Hasil Pengujian Postman / Newman — BookNest MICRO02

- **API Gateway Target**: `http://localhost:3000`
- **Koleksi**: `docs/evidence/postman/BookNest.postman_collection.json`
- **Environment**: `docs/evidence/postman/BookNest.postman_environment.json`
- **Runner**: Newman (Postman CLI) v6.2.1
- **Total Eksekusi Newman**: `11 requests` (`1 persiapan auth + 8 wajib + 2 pengujian tambahan`), `22 / 22 assertions PASS` (`0 failed`), total durasi `1307 ms`

## 1. Penjelasan Transparan 11 Requests Newman

| Kelompok | Jumlah Request | Rincian Request |
|---|---:|---|
| Persiapan Autentikasi | 1 | `0.1 POST /api/auth/demo-login` → `200 OK` (mengambil JWT HS256 valid untuk environment) |
| Delapan Skenario Wajib MICRO02 | 8 | Skenario 1 s.d. Skenario 8 (seluruhnya melalui API Gateway `:3000`) |
| Satu Pengujian Tambahan (PAID Sync) | 2 | `Tambahan A: PUT /api/payments/26/status` (`PAID`) + `Tambahan B: GET /api/orders/26` (verifikasi `order.status === "PAID"`) |
| **Total** | **11** | **Seluruh 11 request sukses (0 failed, 22/22 assertions PASS)** |

## 2. Delapan Skenario Pengujian Wajib (8 / 8 PASS)

| No | Method | Endpoint (via API Gateway) | Kondisi Pengujian | Expected | Actual | Waktu | Correlation ID | Hasil |
|---:|---|---|---|---:|---:|---:|---|:---:|
| 1 | `GET` | `/api/books` | Request normal katalog publik | `200` | `200` | 188 ms | `de4cf753-d012-4c76-8fad-742e44172898` | **PASS** |
| 2 | `POST` | `/api/books` | Data buku valid & ISBN-13 valid (`978-602-66-8204-8`, 13 digit, checksum Mod-10 = 8) | `201` | `201` (`id: 15`) | 25 ms | `40584902-6634-45f5-bdc3-0b62a6388e85` | **PASS** |
| 3 | `GET` | `/api/books/999999` | ID buku tidak ditemukan | `404` | `404` (`BOOK_NOT_FOUND`) | 12 ms | `e21ac972-89be-40f2-81a6-e43b7d5d030b` | **PASS** |
| 4 | `POST` | `/api/orders` | JWT valid & buku tersedia (`bookId: 1`, backend hitung `216000`) | `201` | `201` (`id: 26`) | 162 ms | `a684c453-3256-4a31-aa3c-9d9f60f6fb87` | **PASS** |
| 5 | `GET` | `/api/orders/999999` | ID pesanan tidak ditemukan + **JWT valid** | `404` | `404` (`ORDER_NOT_FOUND`) | 9 ms | `cc4f52ad-883b-49d9-bf3d-8d39428e274b` | **PASS** |
| 6 | `POST` | `/api/payments` | JWT valid & pesanan hasil Skenario 4 (`orderId: 26`) | `201` | `201` (`id: 26`) | 108 ms | `e7ad5d96-27ad-44ab-91dd-779e611895d3` | **PASS** |
| 7 | `PUT` | `/api/payments/26/status` | **JWT kedaluwarsa** (signature HS256 valid, `exp` lewat) | `401` | `401` (`TOKEN_EXPIRED`) | 8 ms | `3ffde46e-6207-4a21-89ef-17cfd6ab152e` | **PASS** |
| 8 | `GET` | `/api/orders/26` | **Tanpa header Authorization JWT** | `401` | `401` (`TOKEN_MISSING`) | 9 ms | `1be93987-7412-45b3-8923-a7ed327741e0` | **PASS** |

## 3. Satu Pengujian Tambahan — Terpisah (1 / 1 PASS)

| Kode | Langkah | Method & Endpoint | Kondisi | Expected | Actual | Waktu | Hasil |
|---|---|---|---|---:|---:|---:|:---:|
| `+1A` | Update status pembayaran | `PUT /api/payments/26/status` | JWT valid + `{ "status": "PAID" }` | `200` | `200` (`orderSync.status: PAID`) | 23 ms | **PASS** |
| `+1B` | Verifikasi sinkronisasi pesanan | `GET /api/orders/26` | JWT valid (cek `book_orders_db`) | `200` | `200` (`data.status: PAID`) | 11 ms | **PASS** |
