const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const swaggerUi = require('swagger-ui-express');
const yaml = require('js-yaml');
const config = require('./config/env');
const { register, metricsMiddleware } = require('./telemetry/metrics');
const correlationMiddleware = require('./middleware/correlation.middleware');
const authRoutes = require('./routes/auth.routes');
const { registerProxyRoutes } = require('./routes/proxy.routes');

const app = express();

// CORS configured for Frontend & API testing tools
app.use(
  cors({
    origin: true,
    credentials: true,
    exposedHeaders: ['X-Correlation-ID']
  })
);

app.use(correlationMiddleware);
app.use(metricsMiddleware);

// Centralized Request Logging
app.use((req, res, next) => {
  if (req.path !== '/metrics') {
    const start = Date.now();
    res.on('finish', () => {
      console.log(
        `[api-gateway] [${req.correlationId}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`
      );
    });
  }
  next();
});

// Health Check (Gateway + Downstream Microservices)
app.get('/health', async (req, res) => {
  const targets = [
    { name: 'catalog-service', url: `${config.catalogServiceUrl}/health` },
    { name: 'order-service', url: `${config.orderServiceUrl}/health` },
    { name: 'payment-service', url: `${config.paymentServiceUrl}/health` }
  ];

  const checks = await Promise.all(
    targets.map(async (target) => {
      try {
        const resp = await axios.get(target.url, { timeout: 2500 });
        return [target.name, { status: 'up', details: resp.data }];
      } catch (err) {
        return [target.name, { status: 'down', error: err.message }];
      }
    })
  );

  const services = Object.fromEntries(checks);
  const allUp = Object.values(services).every((s) => s.status === 'up');

  res.status(allUp ? 200 : 503).json({
    status: allUp ? 'ok' : 'degraded',
    service: 'api-gateway',
    timestamp: new Date().toISOString(),
    services,
    correlationId: req.correlationId
  });
});

// Prometheus Metrics Endpoint
app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// Aggregated OpenAPI 3.0 Swagger UI
function buildAggregatedOpenApi() {
  const specDirs = [
    path.resolve(__dirname, '../../docs/openapi'),
    path.resolve(__dirname, '../openapi')
  ];
  const specDir = specDirs.find((dir) => fs.existsSync(dir));
  if (!specDir) return null;

  const files = ['catalog-service.yaml', 'order-service.yaml', 'payment-service.yaml'];
  const merged = {
    openapi: '3.0.3',
    info: {
      title: 'BookNest Online Bookstore — Aggregated Microservices API',
      version: '1.0.0',
      description:
        'Dokumentasi OpenAPI 3.0 terpadu untuk 15 endpoint bisnis BookNest melalui API Gateway (Port 3000): Book Catalog Service (3001), Order Service (3002), dan Payment Service (3003).'
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'API Gateway (Single Entry Point)'
      }
    ],
    tags: [],
    paths: {},
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT HS256 token dari POST /api/auth/demo-login atau scripts/generate-jwt.js'
        }
      },
      schemas: {}
    }
  };

  for (const file of files) {
    const fullPath = path.join(specDir, file);
    if (!fs.existsSync(fullPath)) continue;
    const doc = yaml.load(fs.readFileSync(fullPath, 'utf8'));
    if (Array.isArray(doc.tags)) {
      merged.tags.push(...doc.tags);
    }
    if (doc.paths) {
      Object.assign(merged.paths, doc.paths);
    }
    if (doc.components && doc.components.schemas) {
      Object.assign(merged.components.schemas, doc.components.schemas);
    }
  }

  return merged;
}

const aggregatedSpec = buildAggregatedOpenApi();
if (aggregatedSpec) {
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(aggregatedSpec, {
    customSiteTitle: 'BookNest API Gateway — OpenAPI 3.0'
  }));
}

// Demo Login helper on API Gateway (uses route-scoped express.json())
app.use('/api/auth', authRoutes);

// Proxy Routing to the 3 Domain Microservices (mounted before any global body parser)
registerProxyRoutes(app);

// Root info
app.get('/', (req, res) => {
  res.status(200).json({
    application: 'BookNest — Online Bookstore Microservices',
    component: 'API Gateway',
    port: config.port,
    routes: {
      catalog: '/api/books/*',
      orders: '/api/orders/* (JWT HS256)',
      payments: '/api/payments/* (JWT HS256)',
      demoLogin: 'POST /api/auth/demo-login',
      docs: '/docs',
      health: '/health',
      metrics: '/metrics'
    },
    correlationId: req.correlationId
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'GATEWAY_ROUTE_NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} tidak terdaftar pada API Gateway.`
    },
    correlationId: req.correlationId
  });
});

// Centralized Error Handling
app.use((err, req, res, _next) => {
  console.error(`[api-gateway] [${req.correlationId}] Centralized Error:`, err);
  res.status(err.statusCode || 500).json({
    success: false,
    error: {
      code: err.code || 'GATEWAY_INTERNAL_ERROR',
      message: err.message || 'Terjadi kesalahan internal pada API Gateway.'
    },
    correlationId: req.correlationId
  });
});

module.exports = app;
