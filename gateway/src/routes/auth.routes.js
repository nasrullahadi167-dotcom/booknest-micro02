const express = require('express');
const jwt = require('jsonwebtoken');
const config = require('../config/env');

const router = express.Router();

/**
 * Demonstration-only JWT issuer mounted on the API Gateway.
 * NOT a fourth business microservice — exists purely so students, frontend,
 * Postman, and integration tests can obtain valid HS256 JWT tokens for
 * Order Service and Payment Service.
 */
const DEMO_USERS = [
  {
    id: 'usr-001',
    name: 'Anas Mahasiswa',
    email: 'anas@booknest.id',
    role: 'customer'
  },
  {
    id: 'usr-002',
    name: 'Admin BookNest',
    email: 'admin@booknest.id',
    role: 'admin'
  }
];

router.post('/demo-login', express.json(), (req, res) => {
  const { email, name, role } = req.body || {};

  const matched = DEMO_USERS.find((u) => u.email === email) || {
    id: 'usr-demo',
    name: name && String(name).trim() ? String(name).trim() : DEMO_USERS[0].name,
    email: email && String(email).trim() ? String(email).trim() : DEMO_USERS[0].email,
    role: role || 'customer'
  };

  const payload = {
    sub: matched.id,
    name: matched.name,
    email: matched.email,
    role: matched.role
  };

  const token = jwt.sign(payload, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: config.jwtExpiresIn
  });

  const decoded = jwt.decode(token);

  return res.status(200).json({
    success: true,
    note: 'Demo authentication helper pada API Gateway (bukan microservice bisnis keempat). Verifikasi JWT dilakukan mandiri di Order Service dan Payment Service.',
    data: {
      token,
      tokenType: 'Bearer',
      algorithm: 'HS256',
      expiresAt: new Date(decoded.exp * 1000).toISOString(),
      user: matched
    },
    correlationId: req.correlationId
  });
});

module.exports = router;
