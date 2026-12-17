const { createProxyMiddleware } = require('http-proxy-middleware');
const config = require('../config/env');

function buildServiceProxy(contextPath, targetBaseUrl, serviceLabel, rewriteMap) {
  return createProxyMiddleware(contextPath, {
    target: targetBaseUrl,
    changeOrigin: true,
    pathRewrite: rewriteMap,
    proxyTimeout: 10000,
    timeout: 10000,
    logLevel: 'warn',
    onProxyReq(proxyReq, req) {
      // Forward correlation ID for end-to-end log tracing
      if (req.correlationId) {
        proxyReq.setHeader('X-Correlation-ID', req.correlationId);
      }
      // Explicitly preserve Authorization header (JWT forwarding)
      if (req.headers.authorization) {
        proxyReq.setHeader('Authorization', req.headers.authorization);
      }
    },
    onError(err, req, res) {
      console.error(
        `[api-gateway] [${req.correlationId}] Proxy error -> ${serviceLabel} (${targetBaseUrl}):`,
        err.message
      );
      if (!res.headersSent) {
        res.status(502).json({
          success: false,
          error: {
            code: 'UPSTREAM_SERVICE_UNAVAILABLE',
            message: `Layanan ${serviceLabel} tidak dapat dijangkau melalui API Gateway.`
          },
          correlationId: req.correlationId
        });
      }
    }
  });
}

function registerProxyRoutes(app) {
  app.use(
    buildServiceProxy('/api/books', config.catalogServiceUrl, 'catalog-service', {
      '^/api/books': '/books'
    })
  );

  app.use(
    buildServiceProxy('/api/orders', config.orderServiceUrl, 'order-service', {
      '^/api/orders': '/orders'
    })
  );

  app.use(
    buildServiceProxy('/api/payments', config.paymentServiceUrl, 'payment-service', {
      '^/api/payments': '/payments'
    })
  );
}

module.exports = { registerProxyRoutes };
