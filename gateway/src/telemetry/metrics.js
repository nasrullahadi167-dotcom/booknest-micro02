const client = require('prom-client');
const config = require('../config/env');

const register = new client.Registry();
register.setDefaultLabels({ service: config.serviceName });

client.collectDefaultMetrics({ register });

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests processed by API Gateway',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

const httpRequestDurationSeconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds at API Gateway',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [register]
});

const httpActiveRequests = new client.Gauge({
  name: 'http_active_requests',
  help: 'Number of HTTP requests currently in flight at API Gateway',
  registers: [register]
});

function normalizeRoute(path) {
  if (path.startsWith('/api/books')) return '/api/books';
  if (path.startsWith('/api/orders')) return '/api/orders';
  if (path.startsWith('/api/payments')) return '/api/payments';
  if (path.startsWith('/api/auth')) return '/api/auth';
  return path;
}

function metricsMiddleware(req, res, next) {
  if (req.path === '/metrics') {
    return next();
  }

  const start = process.hrtime.bigint();
  httpActiveRequests.inc();

  res.on('finish', () => {
    const durationNs = Number(process.hrtime.bigint() - start);
    const durationSeconds = durationNs / 1e9;
    const labels = {
      method: req.method,
      route: normalizeRoute(req.path),
      status_code: String(res.statusCode)
    };

    httpActiveRequests.dec();
    httpRequestsTotal.inc(labels);
    httpRequestDurationSeconds.observe(labels, durationSeconds);
  });

  return next();
}

module.exports = {
  register,
  metricsMiddleware
};
