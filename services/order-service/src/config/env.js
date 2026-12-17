const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

if (!process.env.DATABASE_URL && process.env.ORDER_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.ORDER_DATABASE_URL;
}

if (!process.env.JWT_SECRET) {
  throw new Error('[order-service] JWT_SECRET environment variable is required!');
}

module.exports = {
  serviceName: 'order-service',
  port: Number(process.env.PORT || process.env.ORDER_PORT || 3002),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  catalogServiceUrl: process.env.CATALOG_SERVICE_URL || 'http://localhost:3001',
  otelEndpoint: process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT || 'http://localhost:4318/v1/traces',
  otelEnabled: process.env.OTEL_ENABLED !== 'false'
};
