const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const yaml = require('js-yaml');
const prisma = require('./config/prisma');
const { register, metricsMiddleware } = require('./telemetry/metrics');
const correlationMiddleware = require('./middleware/correlation.middleware');
const { errorMiddleware } = require('./middleware/error.middleware');
const bookRoutes = require('./routes/book.routes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(correlationMiddleware);
app.use(metricsMiddleware);

app.use((req, res, next) => {
  if (req.path !== '/metrics') {
    const start = Date.now();
    res.on('finish', () => {
      console.log(
        `[catalog-service] [${req.correlationId}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`
      );
    });
  }
  next();
});

// Operational endpoints
app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'ok', service: 'catalog-service', database: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'error', service: 'catalog-service', database: 'disconnected' });
  }
});

app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// OpenAPI / Swagger UI
const openApiPaths = [
  path.resolve(__dirname, '../../../docs/openapi/catalog-service.yaml'),
  path.resolve(__dirname, '../openapi/catalog-service.yaml')
];
const existingSpecPath = openApiPaths.find((p) => fs.existsSync(p));
if (existingSpecPath) {
  const swaggerDoc = yaml.load(fs.readFileSync(existingSpecPath, 'utf8'));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
}

// 5 Business Endpoints
app.use('/books', bookRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'ROUTE_NOT_FOUND', message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.` },
    correlationId: req.correlationId
  });
});

app.use(errorMiddleware);

module.exports = app;
