const orderService = require('../services/order.service');

async function createOrder(req, res, next) {
  try {
    const order = await orderService.createOrder(req.body, req.user, req.correlationId);
    return res.status(201).json({
      success: true,
      message: 'Pesanan berhasil dibuat dengan perhitungan harga resmi dari Book Catalog Service.',
      data: order,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function getAllOrders(req, res, next) {
  try {
    const orders = await orderService.listOrders(req.query);
    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function getOrderById(req, res, next) {
  try {
    const order = await orderService.getOrderById(req.params.id);
    return res.status(200).json({
      success: true,
      data: order,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
    return res.status(200).json({
      success: true,
      message: `Status pesanan berhasil diperbarui menjadi ${order.status}.`,
      data: order,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteOrder(req, res, next) {
  try {
    const deleted = await orderService.deleteOrder(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Pesanan berhasil dihapus.',
      data: { id: deleted.id, orderNumber: deleted.orderNumber },
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder
};
