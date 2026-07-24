import prisma from '../utils/database';
import logger from '../utils/logger';
import { sendEmail } from '../utils/emailService';
import { Notification, AppointmentEvent } from '@medibook/shared';
import { v4 as uuidv4 } from 'uuid';

interface CreateNotificationInput {
  type: string;
  title: string;
  message: string;
  relatedAppointmentId?: string;
}

export class NotificationService {
  async createNotification(userId: string, input: CreateNotificationInput): Promise<Notification> {
    try {
      const notification = await prisma.notification.create({
        data: {
          id: uuidv4(),
          userId,
          type: input.type,
          title: input.title,
          message: input.message,
          relatedAppointmentId: input.relatedAppointmentId,
          isRead: false
        }
      });

      logger.info(`Notification created: ${notification.id}`);
      return notification as Notification;
    } catch (error) {
      logger.error('Error creating notification:', error);
      throw error;
    }
  }

  async getNotifications(userId: string, isRead?: boolean): Promise<Notification[]> {
    try {
      const where: any = { userId };
      if (isRead !== undefined) where.isRead = isRead;

      const notifications = await prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' }
      });

      return notifications as Notification[];
    } catch (error) {
      logger.error('Error fetching notifications:', error);
      throw error;
    }
  }

  async markAsRead(notificationId: string): Promise<Notification> {
    try {
      const notification = await prisma.notification.update({
        where: { id: notificationId },
        data: { isRead: true }
      });

      logger.info(`Notification marked as read: ${notificationId}`);
      return notification as Notification;
    } catch (error) {
      logger.error('Error marking notification as read:', error);
      throw error;
    }
  }

  async sendNotificationEmail(userId: string, event: AppointmentEvent): Promise<void> {
    try {
      // In a real application, you would fetch user email from a users table
      // For now, we'll skip actual email sending
      logger.info(`Email notification queued for user: ${userId}`);
    } catch (error) {
      logger.error('Error sending notification email:', error);
      throw error;
    }
  }
}

export default new NotificationService();
