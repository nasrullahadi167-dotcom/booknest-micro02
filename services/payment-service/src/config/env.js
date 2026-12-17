const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

if (!process.env.DATABASE_URL && process.env.PAYMENT_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.PAYMENT_DATABASE_URL;
}

if (!process.env.JWT_SECRET) {
  throw new Error('[payment-service] JWT_SECRET environment variable is required!');
}

module.exports = {
  serviceName: 'payment-service',
  port: Number(process.env.PORT || process.env.PAYMENT_PORT || 3003),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  orderServiceUrl: process.env.ORDER_SERVICE_URL || 'http://localhost:3002',
  otelEndpoint: process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT || 'http://localhost:4318/v1/traces',
  otelEnabled: process.env.OTEL_ENABLED !== 'false'
};
