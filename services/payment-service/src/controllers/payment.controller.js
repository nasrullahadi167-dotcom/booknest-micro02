const paymentService = require('../services/payment.service');

async function createPayment(req, res, next) {
  try {
    const payment = await paymentService.createPayment(
      req.body,
      req.user,
      req.rawToken,
      req.correlationId
    );
    return res.status(201).json({
      success: true,
      message: 'Transaksi pembayaran berhasil dibuat.',
      data: payment,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function getAllPayments(req, res, next) {
  try {
    const payments = await paymentService.listPayments(req.query);
    return res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function getPaymentById(req, res, next) {
  try {
    const payment = await paymentService.getPaymentById(req.params.id);
    return res.status(200).json({
      success: true,
      data: payment,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function getPaymentsByOrderId(req, res, next) {
  try {
    const payments = await paymentService.getPaymentsByOrderId(req.params.orderId);
    return res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function updatePaymentStatus(req, res, next) {
  try {
    const { payment, syncedOrder } = await paymentService.updatePaymentStatus(
      req.params.id,
      req.body,
      req.rawToken,
      req.correlationId
    );
    return res.status(200).json({
      success: true,
      message: `Status pembayaran berhasil diperbarui menjadi ${payment.status}.`,
      data: payment,
      orderSync: syncedOrder ? { orderId: syncedOrder.id, status: syncedOrder.status } : null,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createPayment,
  getAllPayments,
  getPaymentById,
  getPaymentsByOrderId,
  updatePaymentStatus
};
