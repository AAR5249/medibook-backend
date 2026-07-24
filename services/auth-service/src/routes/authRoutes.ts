import { Router, Request, Response, NextFunction } from 'express';
import { RegisterSchema, LoginSchema, RefreshSchema, sendSuccess, sendError } from '@medibook/shared';
import authService from '../services/authService';
import logger from '../utils/logger';
import { authAttempts } from '../utils/metrics';

const router: Router = Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [patient, doctor]
 *     responses:
 *       201:
 *         description: User registered successfully
 */
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validation = RegisterSchema.safeParse(req.body);

    if (!validation.success) {
      authAttempts.labels('register', 'validation_error').inc();
      return sendError(res, 'Validation failed', 400);
    }

    const result = await authService.register(validation.data);
    authAttempts.labels('register', 'success').inc();
    sendSuccess(res, result, 'User registered successfully', 201);
  } catch (error: any) {
    authAttempts.labels('register', 'error').inc();
    logger.error('Registration error:', error);
    sendError(res, error.message, 400);
  }
});

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validation = LoginSchema.safeParse(req.body);

    if (!validation.success) {
      authAttempts.labels('login', 'validation_error').inc();
      return sendError(res, 'Validation failed', 400);
    }

    const result = await authService.login(validation.data);
    authAttempts.labels('login', 'success').inc();
    sendSuccess(res, result, 'Login successful');
  } catch (error: any) {
    authAttempts.labels('login', 'error').inc();
    logger.error('Login error:', error);
    sendError(res, error.message, 401);
  }
});

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Token refreshed successfully
 */
router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validation = RefreshSchema.safeParse(req.body);

    if (!validation.success) {
      return sendError(res, 'Validation failed', 400);
    }

    const result = await authService.refreshToken(validation.data.refreshToken);
    sendSuccess(res, result, 'Token refreshed successfully');
  } catch (error: any) {
    logger.error('Token refresh error:', error);
    sendError(res, error.message, 401);
  }
});

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Logout successful
 */
router.post('/logout', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return sendError(res, 'Refresh token is required', 400);
    }

    await authService.logout(refreshToken);
    sendSuccess(res, null, 'Logout successful');
  } catch (error: any) {
    logger.error('Logout error:', error);
    sendError(res, error.message, 400);
  }
});

export default router;
