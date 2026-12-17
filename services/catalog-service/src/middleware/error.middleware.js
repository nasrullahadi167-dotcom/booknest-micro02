class AppError extends Error {
  constructor(statusCode, code, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

function errorMiddleware(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details
      },
      correlationId: req.correlationId
    });
  }

  // Prisma known error handling
  if (err && err.code === 'P2002') {
    return res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_RECORD',
        message: 'Data dengan nilai unik tersebut sudah terdaftar (contoh: ISBN duplikat).',
        details: err.meta || null
      },
      correlationId: req.correlationId
    });
  }

  if (err && err.code === 'P2025') {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Data buku tidak ditemukan.'
      },
      correlationId: req.correlationId
    });
  }

  console.error(`[catalog-service] Unhandled Error (${req.correlationId}):`, err);
  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Terjadi kesalahan internal pada Book Catalog Service.'
    },
    correlationId: req.correlationId
  });
}

module.exports = { AppError, errorMiddleware };
