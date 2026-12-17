const path = require('path');
const dotenv = require('dotenv');

// Load service-local .env first, then fallback to monorepo root .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

if (!process.env.DATABASE_URL && process.env.CATALOG_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.CATALOG_DATABASE_URL;
}

module.exports = {
  serviceName: 'catalog-service',
  port: Number(process.env.PORT || process.env.CATALOG_PORT || 3001),
  databaseUrl: process.env.DATABASE_URL,
  otelEndpoint: process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT || 'http://localhost:4318/v1/traces',
  otelEnabled: process.env.OTEL_ENABLED !== 'false'
};
