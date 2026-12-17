const config = require('./config/env');
const { initTracing } = require('./telemetry/tracing');

initTracing();

const app = require('./app');

app.listen(config.port, () => {
  console.log(`[api-gateway] Running on http://localhost:${config.port}`);
  console.log(`[api-gateway] Swagger UI available at http://localhost:${config.port}/docs`);
});
