import { Router, Request, Response } from 'express';
import { verifyJWT, MarkNotificationAsReadSchema, sendSuccess, sendError } from '@medibook/shared';
import notificationService from '../services/notificationService';
import logger from '../utils/logger';
import { notificationsCreated } from '../utils/metrics';

const router: Router = Router();

/**
 * @swagger
 * /notifications/{userId}:
 *   get:
 *     summary: Get notifications for user
 *     tags: [Notifications]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: isRead
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: List of notifications
 */
router.get('/:userId', verifyJWT, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { isRead } = req.query;

    const notifications = await notificationService.getNotifications(
      userId,
      isRead === 'true' ? true : isRead === 'false' ? false : undefined
    );

    sendSuccess(res, notifications);
  } catch (error: any) {
    logger.error('Error fetching notifications:', error);
    sendError(res, error.message, 400);
  }
});

/**
 * @swagger
 * /notifications/{id}/read:
 *   patch:
 *     summary: Mark notification as read
 *     tags: [Notifications]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               isRead:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Notification updated
 */
router.patch('/:id/read', verifyJWT, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const validation = MarkNotificationAsReadSchema.safeParse(req.body);

    if (!validation.success) {
      return sendError(res, 'Validation failed', 400);
    }

    const notification = await notificationService.markAsRead(id);
    notificationsCreated.labels('read').inc();
    sendSuccess(res, notification);
  } catch (error: any) {
    logger.error('Error updating notification:', error);
    sendError(res, error.message, 400);
  }
});

export default router;
