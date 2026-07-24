import { Router, Request, Response } from 'express';
import { verifyJWT, CreateAppointmentSchema, UpdateAppointmentSchema, sendSuccess, sendError } from '@medibook/shared';
import appointmentService from '../services/appointmentService';
import logger from '../utils/logger';
import { appointmentEvents } from '../utils/metrics';

const router: Router = Router();

/**
 * @swagger
 * /appointments:
 *   get:
 *     summary: Get appointments with filters
 *     tags: [Appointments]
 *     parameters:
 *       - in: query
 *         name: patientId
 *         schema:
 *           type: string
 *       - in: query
 *         name: doctorId
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of appointments
 */
router.get('/', verifyJWT, async (req: Request, res: Response) => {
  try {
    const { patientId, doctorId, status, date } = req.query;

    const appointments = await appointmentService.getAppointments(
      patientId as string,
      doctorId as string,
      status as string,
      date as string
    );

    sendSuccess(res, appointments);
  } catch (error: any) {
    logger.error('Error fetching appointments:', error);
    sendError(res, error.message, 400);
  }
});

/**
 * @swagger
 * /appointments:
 *   post:
 *     summary: Create new appointment
 *     tags: [Appointments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               patientId:
 *                 type: string
 *               doctorId:
 *                 type: string
 *               slotId:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Appointment created
 */
router.post('/', verifyJWT, async (req: Request, res: Response) => {
  try {
    const validation = CreateAppointmentSchema.safeParse(req.body);

    if (!validation.success) {
      return sendError(res, 'Validation failed', 400);
    }

    const appointment = await appointmentService.createAppointment(validation.data);
    appointmentEvents.labels('created').inc();
    sendSuccess(res, appointment, 'Appointment created', 201);
  } catch (error: any) {
    appointmentEvents.labels('error').inc();
    logger.error('Error creating appointment:', error);
    sendError(res, error.message, 400);
  }
});

/**
 * @swagger
 * /appointments/{id}:
 *   patch:
 *     summary: Update appointment status
 *     tags: [Appointments]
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
 *               status:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Appointment updated
 */
router.patch('/:id', verifyJWT, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const validation = UpdateAppointmentSchema.safeParse(req.body);

    if (!validation.success) {
      return sendError(res, 'Validation failed', 400);
    }

    const appointment = await appointmentService.updateAppointmentStatus(id, validation.data);
    appointmentEvents.labels('updated').inc();
    sendSuccess(res, appointment);
  } catch (error: any) {
    appointmentEvents.labels('error').inc();
    logger.error('Error updating appointment:', error);
    sendError(res, error.message, 400);
  }
});

/**
 * @swagger
 * /appointments/slots/{doctorId}:
 *   get:
 *     summary: Get available time slots for doctor
 *     tags: [Appointments]
 *     parameters:
 *       - in: path
 *         name: doctorId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of available slots
 */
router.get('/slots/:doctorId', verifyJWT, async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;

    const slots = await appointmentService.getAvailableSlots(doctorId, date as string);
    sendSuccess(res, slots);
  } catch (error: any) {
    logger.error('Error fetching available slots:', error);
    sendError(res, error.message, 400);
  }
});

export default router;
