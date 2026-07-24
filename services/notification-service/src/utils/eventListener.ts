import { createClient } from 'redis';
import logger from './logger';
import { AppointmentEvent } from '@medibook/shared';
import notificationService from '../services/notificationService';

const redisClient = createClient({
  url: process.env.MESSAGE_BROKER_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => {
  logger.error('Event listener connection error:', err);
});

redisClient.on('connect', () => {
  logger.info('Event listener connected successfully');
});

export const startEventListener = async () => {
  try {
    const subscriber = redisClient.duplicate();
    await subscriber.connect();

    // Subscribe to appointment events
    await subscriber.subscribe('appointment:created', async (message) => {
      try {
        const event = JSON.parse(message) as AppointmentEvent;
        logger.info('Appointment event received:', event);

        // Create notification
        await notificationService.createNotification(event.patientId, {
          type: 'appointment_created',
          title: 'Appointment Confirmed',
          message: `Your appointment has been scheduled`,
          relatedAppointmentId: event.appointmentId
        });

        // Send email notification
        await notificationService.sendNotificationEmail(event.patientId, event);
      } catch (error) {
        logger.error('Error processing appointment event:', error);
      }
    });

    logger.info('Event listener started successfully');
  } catch (error) {
    logger.error('Failed to start event listener:', error);
    throw error;
  }
};

export default { startEventListener };
