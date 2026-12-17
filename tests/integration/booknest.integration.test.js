const path = require('path');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const request = require('supertest');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:3000';
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET wajib tersedia pada .env untuk menjalankan integration test.');
}

const scenarioResults = [];

function recordResult(no, endpoint, condition, expected, actual) {
  scenarioResults.push({
    no,
    endpoint,
    condition,
    expected,
    actual,
    status: expected === actual ? 'PASS' : 'FAIL'
  });
}

describe('BookNest Microservices — 8 Skenario Integration Testing via API Gateway', () => {
  let validToken;
  let expiredToken;
  let seededBook;
  let createdBookId;
  let createdOrderId;
  let createdPaymentId;

  beforeAll(async () => {
    // Obtain valid HS256 JWT via API Gateway Demo Login
    const loginRes = await request(GATEWAY_URL)
      .post('/api/auth/demo-login')
      .send({ email: 'anas@booknest.id' });

    expect(loginRes.status).toBe(200);
    validToken = loginRes.body.data.token;

    // Generate expired HS256 JWT (exp 1 hour ago)
    expiredToken = jwt.sign(
      {
        sub: 'usr-001',
        name: 'Anas Mahasiswa',
        email: 'anas@booknest.id',
        role: 'customer',
        exp: Math.floor(Date.now() / 1000) - 3600
      },
      JWT_SECRET,
      { algorithm: 'HS256' }
    );
  });

  afterAll(async () => {
    // Cleanup temporary book created during Scenario 2 so catalog remains clean
    if (createdBookId) {
      await request(GATEWAY_URL).delete(`/api/books/${createdBookId}`);
    }

    console.log('\n=========================================================================================');
    console.log('                      HASIL 8 SKENARIO INTEGRATION TESTING BOOKNEST                      ');
    console.log('=========================================================================================');
    console.log(
      '| No | Endpoint                     | Kondisi                        | Expect | Actual | Hasil |'
    );
    console.log(
      '|----|------------------------------|--------------------------------|--------|--------|-------|'
    );
    for (const r of scenarioResults) {
      console.log(
        `| ${String(r.no).padEnd(2)} | ${r.endpoint.padEnd(28)} | ${r.condition.padEnd(30)} | ${String(r.expected).padEnd(6)} | ${String(r.actual).padEnd(6)} | ${r.status.padEnd(5)} |`
      );
    }
    console.log('=========================================================================================\n');
  });

  test('Skenario 1: GET /api/books (Request normal) -> 200 OK', async () => {
    const res = await request(GATEWAY_URL).get('/api/books');
    recordResult(1, 'GET /api/books', 'Request normal', 200, res.status);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(8);
    seededBook = res.body.data[0];
  });

  test('Skenario 2: POST /api/books (Data buku valid) -> 201 Created', async () => {
    const uniqueIsbn = `978-602-999-${Date.now().toString().slice(-5)}`;
    const res = await request(GATEWAY_URL)
      .post('/api/books')
      .send({
        title: 'Clean Architecture (Test Integration)',
        author: 'Robert C. Martin',
        isbn: uniqueIsbn,
        description: 'Buku uji otomatis integration test BookNest.',
        price: 165000,
        stock: 25,
        categoryName: 'Teknologi',
        publishedYear: 2018
      });

    recordResult(2, 'POST /api/books', 'Data buku valid', 201, res.status);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBeDefined();
    createdBookId = res.body.data.id;
  });

  test('Skenario 3: GET /api/books/:id (ID buku tidak ditemukan) -> 404 Not Found', async () => {
    const res = await request(GATEWAY_URL).get('/api/books/999999');
    recordResult(3, 'GET /api/books/999999', 'ID buku tidak ditemukan', 404, res.status);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('Skenario 4: POST /api/orders (JWT valid dan buku tersedia) -> 201 Created', async () => {
    // Intentionally send a fake client price (100) to prove backend ignores it
    // and computes official total from Book Catalog Service
    const res = await request(GATEWAY_URL)
      .post('/api/orders')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        customerName: 'Anas Mahasiswa',
        customerEmail: 'anas@booknest.id',
        shippingAddress: 'Jl. Kampus Informatika No. 1, Bandung',
        items: [
          { bookId: seededBook.id, quantity: 2, price: 100 }
        ]
      });

    recordResult(4, 'POST /api/orders', 'JWT valid & buku tersedia', 201, res.status);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.totalAmount).toBe(seededBook.price * 2);
    createdOrderId = res.body.data.id;
  });

  test('Skenario 5: GET /api/orders/:id (ID pesanan tidak ditemukan + JWT valid) -> 404 Not Found', async () => {
    const res = await request(GATEWAY_URL)
      .get('/api/orders/999999')
      .set('Authorization', `Bearer ${validToken}`);

    recordResult(5, 'GET /api/orders/999999', 'ID tidak ditemukan + JWT valid', 404, res.status);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('Skenario 6: POST /api/payments (JWT valid dan pesanan tersedia) -> 201 Created', async () => {
    const res = await request(GATEWAY_URL)
      .post('/api/payments')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        orderId: createdOrderId,
        method: 'QRIS'
      });

    recordResult(6, 'POST /api/payments', 'JWT valid & pesanan tersedia', 201, res.status);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.amount).toBe(seededBook.price * 2);
    createdPaymentId = res.body.data.id;
  });

  test('Skenario 7: PUT /api/payments/:id/status (JWT kedaluwarsa) -> 401 Unauthorized', async () => {
    const res = await request(GATEWAY_URL)
      .put(`/api/payments/${createdPaymentId}/status`)
      .set('Authorization', `Bearer ${expiredToken}`)
      .send({ status: 'PAID' });

    recordResult(7, `PUT /api/payments/${createdPaymentId}/status`, 'JWT kedaluwarsa (expired)', 401, res.status);

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('TOKEN_EXPIRED');
  });

  test('Skenario 8: GET /api/orders/:id (Tanpa JWT) -> 401 Unauthorized', async () => {
    const res = await request(GATEWAY_URL).get(`/api/orders/${createdOrderId}`);
    recordResult(8, `GET /api/orders/${createdOrderId}`, 'Tanpa header JWT', 401, res.status);

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('TOKEN_MISSING');
  });

  test('Verifikasi Tambahan: Simulasi pembayaran PAID menyinkronkan status pesanan di Order Service', async () => {
    const payUpdate = await request(GATEWAY_URL)
      .put(`/api/payments/${createdPaymentId}/status`)
      .set('Authorization', `Bearer ${validToken}`)
      .send({ status: 'PAID' });

    expect(payUpdate.status).toBe(200);
    expect(payUpdate.body.data.status).toBe('PAID');
    expect(payUpdate.body.orderSync.status).toBe('PAID');

    const orderCheck = await request(GATEWAY_URL)
      .get(`/api/orders/${createdOrderId}`)
      .set('Authorization', `Bearer ${validToken}`);

    expect(orderCheck.status).toBe(200);
    expect(orderCheck.body.data.status).toBe('PAID');
  });
});
