import 'dotenv/config';
import express, { Express, Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import notificationRoutes from './routes/notificationRoutes';
import { errorHandler } from '@medibook/shared';
import logger from './utils/logger';
import { metricsHandler, httpRequestsTotal, httpRequestDuration } from './utils/metrics';
import { startEventListener } from './utils/eventListener';

const app: Express = express();
const PORT = process.env.PORT || 8003;
const SERVICE_NAME = process.env.SERVICE_NAME || 'notification-service';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Morgan logging
app.use(morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/notifications/', limiter);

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

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Notification Service is healthy',
    service: SERVICE_NAME,
    timestamp: new Date()
  });
});

// Metrics endpoint
app.get('/metrics', metricsHandler);

// Routes
app.use('/notifications', notificationRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Error handler
app.use(errorHandler);

// Start server and event listener
const server = app.listen(PORT, async () => {
  logger.info(`${SERVICE_NAME} running on port ${PORT}`);

  // Start listening to appointment events
  try {
    await startEventListener();
  } catch (error) {
    logger.error('Failed to start event listener:', error);
  }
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
