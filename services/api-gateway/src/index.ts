import 'dotenv/config';
import express, { Express, Request, Response, NextFunction } from 'express';
import proxy from 'express-http-proxy';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import { verifyJWT } from '@medibook/shared';
import logger from './utils/logger';
import { metricsHandler, httpRequestsTotal, httpRequestDuration, upstreamRequestErrors } from './utils/metrics';

const app: Express = express();
const PORT = process.env.PORT || 8000;
const SERVICE_NAME = process.env.SERVICE_NAME || 'api-gateway';

// Service URLs
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:8001';
const APPOINTMENT_SERVICE_URL = process.env.APPOINTMENT_SERVICE_URL || 'http://localhost:8002';
const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:8003';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || 'http://localhost:3000',
  credentials: true
}));

// Morgan logging
app.use(morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));

// Global rate limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000
});
app.use(globalLimiter);

// Metrics middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    httpRequestsTotal.labels(req.method, req.route?.path || req.path, res.statusCode.toString()).inc();
    httpRequestDuration.labels(req.method, req.route?.path || req.path, res.statusCode.toString()).observe(duration);
  });

  next();
});

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'API Gateway is healthy',
    service: SERVICE_NAME,
    timestamp: new Date()
  });
});

// Metrics endpoint
app.get('/metrics', metricsHandler);

// Routes

/**
 * @swagger
 * /auth/*:
 *   post:
 *     summary: Auth service routes
 *     tags: [Auth]
 *   get:
 *     summary: Auth service routes
 *     tags: [Auth]
 */
app.use('/auth', proxy(AUTH_SERVICE_URL, {
  proxyReqPathResolver: (req: Request) => `/auth${req.url.split('/auth')[1]}`,
  proxyErrorHandler: (err: Error, res: Response, next: NextFunction) => {
    upstreamRequestErrors.labels('auth-service', res.statusCode.toString()).inc();
    logger.error('Auth service error:', err);
    res.status(503).json({ success: false, error: 'Auth service unavailable' });
  }
}));

/**
 * @swagger
 * /appointments/*:
 *   get:
 *     summary: Appointment service routes
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *   post:
 *     summary: Appointment service routes
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *   patch:
 *     summary: Appointment service routes
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 */
app.use('/appointments', verifyJWT, proxy(APPOINTMENT_SERVICE_URL, {
  proxyReqPathResolver: (req: Request) => `/appointments${req.url.split('/appointments')[1]}`,
  proxyErrorHandler: (err: Error, res: Response, next: NextFunction) => {
    upstreamRequestErrors.labels('appointment-service', res.statusCode.toString()).inc();
    logger.error('Appointment service error:', err);
    res.status(503).json({ success: false, error: 'Appointment service unavailable' });
  }
}));

/**
 * @swagger
 * /notifications/*:
 *   get:
 *     summary: Notification service routes
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *   patch:
 *     summary: Notification service routes
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 */
app.use('/notifications', verifyJWT, proxy(NOTIFICATION_SERVICE_URL, {
  proxyReqPathResolver: (req: Request) => `/notifications${req.url.split('/notifications')[1]}`,
  proxyErrorHandler: (err: Error, res: Response, next: NextFunction) => {
    upstreamRequestErrors.labels('notification-service', res.statusCode.toString()).inc();
    logger.error('Notification service error:', err);
    res.status(503).json({ success: false, error: 'Notification service unavailable' });
  }
}));

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Global error handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Start server
const server = app.listen(PORT, () => {
  logger.info(`${SERVICE_NAME} running on port ${PORT}`);
  logger.info(`Swagger UI available at http://localhost:${PORT}/api-docs`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

export default app;
