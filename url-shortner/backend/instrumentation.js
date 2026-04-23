const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { PrometheusExporter } = require('@opentelemetry/exporter-prometheus');

// The Prometheus exporter will expose a /metrics endpoint on port 9464 by default
const exporter = new PrometheusExporter({
  port: 9464, 
});

const sdk = new NodeSDK({
  metricReader: exporter,
  instrumentations: [getNodeAutoInstrumentations()]
});

sdk.start();

console.log('OpenTelemetry instrumentation started. Metrics available at http://localhost:9464/metrics');

// Graceful shutdown
process.on('SIGTERM', () => {
  sdk.shutdown()
    .then(() => console.log('Tracing terminated'))
    .catch((error) => console.log('Error terminating tracing', error))
    .finally(() => process.exit(0));
});
