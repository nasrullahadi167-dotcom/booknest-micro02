const axios = require('axios');
const config = require('../config/env');
const { AppError } = require('../middleware/error.middleware');

async function verifyOrderExists(orderId, token, correlationId) {
  try {
    const response = await axios.get(`${config.orderServiceUrl}/orders/${orderId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Correlation-ID': correlationId
      },
      timeout: 5000
    });

    return response.data.data;
  } catch (err) {
    if (err.response && err.response.status === 404) {
      throw new AppError(404, 'ORDER_NOT_FOUND', `Pesanan dengan ID ${orderId} tidak ditemukan di Order Service.`);
    }
    if (err.response && err.response.status === 401) {
      throw new AppError(401, 'UNAUTHORIZED', 'Token JWT ditolak oleh Order Service.');
    }
    throw new AppError(
      502,
      'ORDER_SERVICE_UNAVAILABLE',
      'Gagal berkomunikasi dengan Order Service untuk memverifikasi pesanan.'
    );
  }
}

async function syncOrderStatus(orderId, status, token, correlationId) {
  try {
    const response = await axios.patch(
      `${config.orderServiceUrl}/orders/${orderId}/status`,
      { status },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Correlation-ID': correlationId
        },
        timeout: 5000
      }
    );

    return response.data.data;
  } catch (err) {
    throw new AppError(
      502,
      'ORDER_STATUS_SYNC_FAILED',
      `Pembayaran tersimpan, namun gagal memperbarui status pesanan #${orderId} di Order Service.`
    );
  }
}

module.exports = {
  verifyOrderExists,
  syncOrderStatus
};
