const prisma = require('../config/prisma');
const { AppError } = require('../middleware/error.middleware');
const catalogClient = require('./catalog.client');

const ALLOWED_STATUSES = ['PENDING', 'PAID', 'CANCELLED'];

function generateOrderNumber() {
  const now = new Date();
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BN-${ymd}-${rand}`;
}

async function createOrder(payload, user, correlationId) {
  const { items, customerName, customerEmail, shippingAddress } = payload;

  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Daftar buku (items) wajib diisi minimal 1 item.');
  }

  // Merge duplicate bookIds in a single order
  const mergedMap = new Map();
  for (const item of items) {
    const bookId = Number(item.bookId);
    const quantity = Number(item.quantity);

    if (!Number.isInteger(bookId) || bookId <= 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Setiap item wajib memiliki bookId berupa bilangan bulat positif.');
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Setiap item wajib memiliki quantity minimal 1.');
    }

    mergedMap.set(bookId, (mergedMap.get(bookId) || 0) + quantity);
  }

  // Verify every book and fetch AUTHORITATIVE price directly from Book Catalog Service.
  // Any price supplied by the frontend is intentionally ignored.
  const verifiedItems = [];
  const stockUpdates = [];
  let totalAmount = 0;

  for (const [bookId, quantity] of mergedMap.entries()) {
    const book = await catalogClient.fetchBookFromCatalog(bookId, correlationId);

    if (book.stock < quantity) {
      throw new AppError(
        400,
        'INSUFFICIENT_STOCK',
        `Stok buku "${book.title}" tidak mencukupi. Tersedia: ${book.stock}, diminta: ${quantity}.`
      );
    }

    const unitPrice = Number(book.price);
    const subtotal = unitPrice * quantity;
    totalAmount += subtotal;

    verifiedItems.push({
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      coverUrl: book.coverUrl,
      unitPrice,
      quantity,
      subtotal
    });

    stockUpdates.push({
      bookId: book.id,
      newStock: book.stock - quantity
    });
  }

  const order = await prisma.order.create({
    data: {
      orderNumber: generateOrderNumber(),
      userId: String(user.sub || user.id || 'demo-user'),
      customerName: customerName && String(customerName).trim()
        ? String(customerName).trim()
        : (user.name || 'Pembeli BookNest'),
      customerEmail: customerEmail && String(customerEmail).trim()
        ? String(customerEmail).trim()
        : (user.email || 'demo@booknest.id'),
      shippingAddress: shippingAddress ? String(shippingAddress).trim() : 'Alamat belum diisi',
      totalAmount,
      status: 'PENDING',
      items: {
        create: verifiedItems
      }
    },
    include: {
      items: true
    }
  });

  // Update book stock via Book Catalog Service REST API
  for (const update of stockUpdates) {
    await catalogClient.updateBookStockInCatalog(update.bookId, update.newStock, correlationId);
  }

  return order;
}

async function listOrders(query = {}) {
  const where = {};
  if (query.status && ALLOWED_STATUSES.includes(String(query.status).toUpperCase())) {
    where.status = String(query.status).toUpperCase();
  }
  if (query.userId) {
    where.userId = String(query.userId);
  }

  return prisma.order.findMany({
    where,
    include: { items: true },
    orderBy: { createdAt: 'desc' }
  });
}

async function getOrderById(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(404, 'ORDER_NOT_FOUND', `Pesanan dengan ID ${rawId} tidak ditemukan.`);
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true }
  });

  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', `Pesanan dengan ID ${id} tidak ditemukan.`);
  }

  return order;
}

async function updateOrderStatus(rawId, status) {
  const existing = await getOrderById(rawId);

  if (!status || !ALLOWED_STATUSES.includes(String(status).toUpperCase())) {
    throw new AppError(
      400,
      'INVALID_ORDER_STATUS',
      `Status pesanan tidak valid. Pilihan yang diperbolehkan: ${ALLOWED_STATUSES.join(', ')}.`
    );
  }

  return prisma.order.update({
    where: { id: existing.id },
    data: { status: String(status).toUpperCase() },
    include: { items: true }
  });
}

async function deleteOrder(rawId) {
  const existing = await getOrderById(rawId);
  await prisma.order.delete({ where: { id: existing.id } });
  return existing;
}

module.exports = {
  createOrder,
  listOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder
};
