#!/usr/bin/env node
/**
 * Utility script to generate HS256 JWT tokens (valid & expired)
 * for Postman testing and academic demonstrations.
 *
 * Usage:
 *   node scripts/generate-jwt.js
 *   node scripts/generate-jwt.js --expired
 */
const path = require('path');
const dotenv = require(path.resolve(__dirname, '../gateway/node_modules/dotenv'));
const jwt = require(path.resolve(__dirname, '../gateway/node_modules/jsonwebtoken'));

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const secret = process.env.JWT_SECRET;
if (!secret) {
  console.error('Error: JWT_SECRET tidak ditemukan di file .env');
  process.exit(1);
}

const isExpired = process.argv.includes('--expired');
const payload = {
  sub: 'usr-001',
  name: 'Anas Mahasiswa',
  email: 'anas@booknest.id',
  role: 'customer'
};

if (isExpired) {
  const expiredToken = jwt.sign(
    { ...payload, exp: Math.floor(Date.now() / 1000) - 3600 },
    secret,
    { algorithm: 'HS256' }
  );
  console.log('\n=== EXPIRED JWT TOKEN (HS256) ===');
  console.log(expiredToken);
  console.log('\nHeader: Authorization: Bearer ' + expiredToken + '\n');
} else {
  const validToken = jwt.sign(payload, secret, {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '2h'
  });
  console.log('\n=== VALID JWT TOKEN (HS256) ===');
  console.log(validToken);
  console.log('\nHeader: Authorization: Bearer ' + validToken + '\n');
}
