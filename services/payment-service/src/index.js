const config = require('./config/env');
const { initTracing } = require('./telemetry/tracing');

initTracing();

const app = require('./app');

app.listen(config.port, () => {
  console.log(`[payment-service] Running on http://localhost:${config.port}`);
});
