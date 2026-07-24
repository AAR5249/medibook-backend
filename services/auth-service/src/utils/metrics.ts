import { register, Counter, Histogram, Gauge } from 'prom-client';

// HTTP request metrics
export const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5, 10]
});

// Database metrics
export const dbQueryDuration = new Histogram({
  name: 'db_query_duration_seconds',
  help: 'Database query duration in seconds',
  labelNames: ['operation', 'table']
});

// Auth metrics
export const authAttempts = new Counter({
  name: 'auth_attempts_total',
  help: 'Total authentication attempts',
  labelNames: ['type', 'status']
});

export const activeTokens = new Gauge({
  name: 'active_tokens',
  help: 'Number of active JWT tokens',
  labelNames: ['type']
});

// Error metrics
export const errors = new Counter({
  name: 'errors_total',
  help: 'Total errors',
  labelNames: ['type', 'service']
});

// Get metrics in Prometheus format
export const metricsHandler = (_req: any, res: any) => {
  res.set('Content-Type', register.contentType);
  res.end(register.metrics());
};
