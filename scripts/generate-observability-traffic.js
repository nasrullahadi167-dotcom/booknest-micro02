/**
 * Generates realistic live HTTP traffic through API Gateway (http://localhost:3000)
 * across all 3 microservices so Prometheus/Grafana record real metrics (Request Rate,
 * Response Time p50/p95, Error Rate, Active Requests, CPU/Memory) and Jaeger captures
 * multi-service distributed traces sharing the same Trace ID.
 */
const path = require('path');
const axios = require(path.resolve(__dirname, '../gateway/node_modules/axios'));

const GATEWAY = 'http://localhost:3000';

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  console.log('[traffic-gen] Obtaining valid JWT via /api/auth/demo-login...');
  const loginRes = await axios.post(`${GATEWAY}/api/auth/demo-login`, { email: 'anas@booknest.id' });
  const token = loginRes.data.data.token;
  const authHeaders = { Authorization: `Bearer ${token}` };

  console.log('[traffic-gen] Generating multi-service traffic bursts...');
  for (let round = 1; round <= 6; round++) {
    // Parallel catalog reads
    await Promise.all([
      axios.get(`${GATEWAY}/api/books`),
      axios.get(`${GATEWAY}/api/books?search=Atomic`),
      axios.get(`${GATEWAY}/api/books?category=fiksi-indonesia`),
      axios.get(`${GATEWAY}/api/books/1`),
      axios.get(`${GATEWAY}/api/books/2`)
    ]);

    // Multi-hop distributed trace 1:
    // Client -> API Gateway -> Order Service -> Book Catalog Service (GET /books/:id & PUT /books/:id)
    const orderRes = await axios.post(
      `${GATEWAY}/api/orders`,
      {
        customerName: 'Anas Mahasiswa',
        customerEmail: 'anas@booknest.id',
        shippingAddress: 'Jl. Kampus Informatika No. 10, Bandung',
        items: [{ bookId: (round % 5) + 1, quantity: 1 }]
      },
      { headers: authHeaders }
    );
    const orderId = orderRes.data.data.id;

    // Multi-hop distributed trace 2:
    // Client -> API Gateway -> Payment Service -> Order Service (GET /orders/:id)
    const payRes = await axios.post(
      `${GATEWAY}/api/payments`,
      { orderId, method: round % 2 === 0 ? 'VIRTUAL_ACCOUNT' : 'QRIS' },
      { headers: authHeaders }
    );
    const paymentId = payRes.data.data.id;

    // Multi-hop distributed trace 3:
    // Client -> API Gateway -> Payment Service -> Order Service (PATCH /orders/:id/status -> PAID)
    await axios.put(
      `${GATEWAY}/api/payments/${paymentId}/status`,
      { status: 'PAID', note: `Simulasi traffic observability batch #${round}` },
      { headers: authHeaders }
    );

    await Promise.all([
      axios.get(`${GATEWAY}/api/orders`, { headers: authHeaders }),
      axios.get(`${GATEWAY}/api/payments`, { headers: authHeaders }),
      axios.get(`${GATEWAY}/api/payments/order/${orderId}`, { headers: authHeaders })
    ]);

    // Realistic 404 & 401 traffic so Error Rate panel reflects actual failures too
    await axios.get(`${GATEWAY}/api/books/999999`).catch(() => {});
    await axios.get(`${GATEWAY}/api/orders/${orderId}`).catch(() => {});

    console.log(`[traffic-gen] Round ${round}/6 complete (Order #${orderId}, Payment #${paymentId})`);
    await sleep(1200);
  }

  console.log('[traffic-gen] Live traffic generation complete!');
}

main().catch((err) => {
  console.error('[traffic-gen] Error:', err.message);
  process.exit(1);
});
