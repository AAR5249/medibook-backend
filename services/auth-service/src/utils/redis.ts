import { createClient } from 'redis';
import logger from './logger';

const redisClient: ReturnType<typeof createClient> = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err: unknown) => {
  logger.error('Redis connection error:', err);
});

redisClient.on('connect', () => {
  logger.info('Redis connected successfully');
});

redisClient.connect().catch((error: unknown) => {
  logger.error('Failed to connect to Redis:', error);
});

export default redisClient;
