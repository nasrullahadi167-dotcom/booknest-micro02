const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * Independent JWT HS256 verification inside Payment Service.
 * Validates:
 *  - Presence of Authorization: Bearer <token>
 *  - HS256 signature against JWT_SECRET
 *  - Token expiration (exp claim)
 */
function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'TOKEN_MISSING',
        message: 'Akses ditolak. Header Authorization Bearer JWT wajib disertakan.'
      },
      correlationId: req.correlationId
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'TOKEN_MISSING',
        message: 'Token JWT tidak boleh kosong.'
      },
      correlationId: req.correlationId
    });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret, {
      algorithms: ['HS256'],
      ignoreExpiration: false
    });

    if (!decoded || typeof decoded.exp !== 'number') {
      return res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_INVALID',
          message: 'Token JWT tidak memiliki klaim kedaluwarsa (exp) yang valid.'
        },
        correlationId: req.correlationId
      });
    }

    req.user = decoded;
    req.rawToken = token;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Token JWT sudah kedaluwarsa. Silakan login kembali untuk memperoleh token baru.'
        },
        correlationId: req.correlationId
      });
    }

    return res.status(401).json({
      success: false,
      error: {
        code: 'TOKEN_INVALID',
        message: 'Token JWT tidak valid atau signature tidak cocok.'
      },
      correlationId: req.correlationId
    });
  }
}

module.exports = authenticateJWT;
