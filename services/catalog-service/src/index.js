const config = require('./config/env');
const { initTracing } = require('./telemetry/tracing');

// Initialize OpenTelemetry BEFORE requiring Express/HTTP modules
initTracing();

const app = require('./app');

app.listen(config.port, () => {
  console.log(`[catalog-service] Running on http://localhost:${config.port}`);
});
