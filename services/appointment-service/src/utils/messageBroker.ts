import { createClient, RedisClientType } from 'redis';
import logger from './logger';
import { AppointmentEvent } from '@medibook/shared';

const redisClient: RedisClientType = createClient({
  url: process.env.MESSAGE_BROKER_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => {
  logger.error('Message broker connection error:', err);
});

redisClient.on('connect', () => {
  logger.info('Message broker connected successfully');
});

redisClient.connect().catch((error) => {
  logger.error('Failed to connect to message broker:', error);
});

export const publishEvent = async (channel: string, event: AppointmentEvent) => {
  try {
    await redisClient.publish(channel, JSON.stringify(event));
    logger.info(`Event published to channel ${channel}:`, event);
  } catch (error) {
    logger.error('Failed to publish event:', error);
    throw error;
  }
};

export const subscribeToEvents = async (channel: string, handler: (event: AppointmentEvent) => void) => {
  try {
    const subscriber = redisClient.duplicate();
    await subscriber.connect();
    
    await subscriber.subscribe(channel, (message) => {
      try {
        const event = JSON.parse(message) as AppointmentEvent;
        handler(event);
      } catch (error) {
        logger.error('Failed to parse event message:', error);
      }
    });

    logger.info(`Subscribed to channel: ${channel}`);
  } catch (error) {
    logger.error('Failed to subscribe to events:', error);
    throw error;
  }
};

export default redisClient;
