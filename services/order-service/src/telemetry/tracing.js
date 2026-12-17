const { NodeSDK } = require('@opentelemetry/sdk-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');
const { HttpInstrumentation } = require('@opentelemetry/instrumentation-http');
const { ExpressInstrumentation } = require('@opentelemetry/instrumentation-express');
const { Resource } = require('@opentelemetry/resources');
const config = require('../config/env');

let sdk = null;

function initTracing() {
  if (!config.otelEnabled) {
    return null;
  }

  try {
    const traceExporter = new OTLPTraceExporter({
      url: config.otelEndpoint
    });

    sdk = new NodeSDK({
      resource: new Resource({
        'service.name': config.serviceName
      }),
      traceExporter,
      instrumentations: [
        new HttpInstrumentation({
          ignoreIncomingRequestHook: (req) =>
            req.url === '/metrics' || req.url === '/health'
        }),
        new ExpressInstrumentation()
      ]
    });

    sdk.start();
    console.log(`[${config.serviceName}] OpenTelemetry tracing initialized -> ${config.otelEndpoint}`);
  } catch (err) {
    console.warn(`[${config.serviceName}] OpenTelemetry init warning:`, err.message);
  }

  return sdk;
}

module.exports = { initTracing };
