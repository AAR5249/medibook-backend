import { register, Counter, Histogram } from 'prom-client';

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

export const emailsSent = new Counter({
  name: 'emails_sent_total',
  help: 'Total emails sent',
  labelNames: ['type']
});

export const notificationsCreated = new Counter({
  name: 'notifications_created_total',
  help: 'Total notifications created',
  labelNames: ['type']
});

export const metricsHandler = (_req: any, res: any) => {
  res.set('Content-Type', register.contentType);
  res.end(register.metrics());
};
