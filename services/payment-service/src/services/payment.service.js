const prisma = require('../config/prisma');
const { AppError } = require('../middleware/error.middleware');
const orderClient = require('./order.client');

const ALLOWED_METHODS = ['VIRTUAL_ACCOUNT', 'QRIS', 'E_WALLET', 'CREDIT_CARD'];
const ALLOWED_STATUSES = ['PENDING', 'PAID', 'FAILED'];

function generateTransactionCode() {
  const now = new Date();
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `PAY-${ymd}-${rand}`;
}

async function createPayment(payload, user, token, correlationId) {
  const orderId = Number(payload.orderId);
  const method = payload.method ? String(payload.method).toUpperCase() : 'VIRTUAL_ACCOUNT';

  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Field orderId wajib berupa bilangan bulat positif.');
  }

  if (!ALLOWED_METHODS.includes(method)) {
    throw new AppError(
      400,
      'INVALID_PAYMENT_METHOD',
      `Metode pembayaran tidak valid. Pilihan: ${ALLOWED_METHODS.join(', ')}.`
    );
  }

  // Verify the order exists in Order Service and retrieve official totalAmount
  const order = await orderClient.verifyOrderExists(orderId, token, correlationId);

  if (order.status === 'CANCELLED') {
    throw new AppError(400, 'ORDER_CANCELLED', 'Tidak dapat membuat pembayaran untuk pesanan yang sudah dibatalkan.');
  }

  const payment = await prisma.payment.create({
    data: {
      transactionCode: generateTransactionCode(),
      orderId: order.id,
      userId: String(user.sub || user.id || 'demo-user'),
      method,
      amount: Number(order.totalAmount),
      status: 'PENDING',
      logs: {
        create: {
          previousStatus: null,
          newStatus: 'PENDING',
          note: `Transaksi pembayaran dibuat untuk pesanan ${order.orderNumber} (${method}) sebesar Rp${Number(order.totalAmount).toLocaleString('id-ID')}.`
        }
      }
    },
    include: {
      logs: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  return payment;
}

async function listPayments(query = {}) {
  const where = {};
  if (query.status && ALLOWED_STATUSES.includes(String(query.status).toUpperCase())) {
    where.status = String(query.status).toUpperCase();
  }

  return prisma.payment.findMany({
    where,
    include: {
      logs: {
        orderBy: { createdAt: 'desc' }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}

async function getPaymentById(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(404, 'PAYMENT_NOT_FOUND', `Pembayaran dengan ID ${rawId} tidak ditemukan.`);
  }

  const payment = await prisma.payment.findUnique({
    where: { id },
    include: {
      logs: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!payment) {
    throw new AppError(404, 'PAYMENT_NOT_FOUND', `Pembayaran dengan ID ${id} tidak ditemukan.`);
  }

  return payment;
}

async function getPaymentsByOrderId(rawOrderId) {
  const orderId = Number(rawOrderId);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new AppError(400, 'INVALID_ORDER_ID', 'Parameter orderId harus berupa bilangan bulat positif.');
  }

  return prisma.payment.findMany({
    where: { orderId },
    include: {
      logs: {
        orderBy: { createdAt: 'desc' }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}

async function updatePaymentStatus(rawId, payload, token, correlationId) {
  const existing = await getPaymentById(rawId);
  const nextStatus = payload.status ? String(payload.status).toUpperCase() : '';

  if (!ALLOWED_STATUSES.includes(nextStatus)) {
    throw new AppError(
      400,
      'INVALID_PAYMENT_STATUS',
      `Status pembayaran tidak valid. Pilihan: ${ALLOWED_STATUSES.join(', ')}.`
    );
  }

  const note = payload.note && String(payload.note).trim()
    ? String(payload.note).trim()
    : nextStatus === 'PAID'
      ? 'Simulasi pembayaran berhasil diverifikasi. Status pesanan disinkronkan ke Order Service.'
      : nextStatus === 'FAILED'
        ? 'Simulasi pembayaran gagal diproses.'
        : 'Status pembayaran diperbarui menjadi PENDING.';

  const updated = await prisma.payment.update({
    where: { id: existing.id },
    data: {
      status: nextStatus,
      paidAt: nextStatus === 'PAID' ? new Date() : null,
      logs: {
        create: {
          previousStatus: existing.status,
          newStatus: nextStatus,
          note
        }
      }
    },
    include: {
      logs: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  let syncedOrder = null;
  if (nextStatus === 'PAID') {
    syncedOrder = await orderClient.syncOrderStatus(existing.orderId, 'PAID', token, correlationId);
  }

  return { payment: updated, syncedOrder };
}

module.exports = {
  createPayment,
  listPayments,
  getPaymentById,
  getPaymentsByOrderId,
  updatePaymentStatus
};
