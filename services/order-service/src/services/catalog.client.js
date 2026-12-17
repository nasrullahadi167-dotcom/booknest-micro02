const axios = require('axios');
const config = require('../config/env');
const { AppError } = require('../middleware/error.middleware');

async function fetchBookFromCatalog(bookId, correlationId) {
  try {
    const response = await axios.get(`${config.catalogServiceUrl}/books/${bookId}`, {
      headers: {
        'X-Correlation-ID': correlationId
      },
      timeout: 5000
    });

    return response.data.data;
  } catch (err) {
    if (err.response && err.response.status === 404) {
      throw new AppError(404, 'BOOK_NOT_FOUND', `Buku dengan ID ${bookId} tidak ditemukan di Book Catalog Service.`);
    }
    throw new AppError(
      502,
      'CATALOG_SERVICE_UNAVAILABLE',
      'Gagal berkomunikasi dengan Book Catalog Service untuk memverifikasi data buku.'
    );
  }
}

async function updateBookStockInCatalog(bookId, newStock, correlationId) {
  try {
    await axios.put(
      `${config.catalogServiceUrl}/books/${bookId}`,
      { stock: newStock },
      {
        headers: {
          'X-Correlation-ID': correlationId
        },
        timeout: 5000
      }
    );
  } catch (err) {
    console.warn(
      `[order-service] [${correlationId}] Warning: gagal memperbarui stok buku #${bookId} di catalog-service:`,
      err.message
    );
  }
}

module.exports = {
  fetchBookFromCatalog,
  updateBookStockInCatalog
};
