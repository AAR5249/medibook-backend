import prisma from '../utils/database';
import logger from '../utils/logger';
import { publishEvent } from '../utils/messageBroker';
import { Appointment, TimeSlot, CreateAppointmentInput, UpdateAppointmentInput } from '@medibook/shared';
import { v4 as uuidv4 } from 'uuid';

export class AppointmentService {
  async createAppointment(input: CreateAppointmentInput): Promise<Appointment> {
    try {
      // Verify slot exists and is available
      const slot = await prisma.timeSlot.findUnique({
        where: { id: input.slotId }
      });

      if (!slot || !slot.isAvailable) {
        throw new Error('Time slot not available');
      }

      // Create appointment
      const appointment = await prisma.appointment.create({
        data: {
          id: uuidv4(),
          patientId: input.patientId,
          doctorId: input.doctorId,
          slotId: input.slotId,
          status: 'pending',
          notes: input.notes
        }
      });

      // Mark slot as unavailable
      await prisma.timeSlot.update({
        where: { id: input.slotId },
        data: { isAvailable: false }
      });

      // Publish event
      await publishEvent('appointment:created', {
        type: 'appointment_created',
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        timestamp: new Date(),
        data: { status: appointment.status }
      });

      logger.info(`Appointment created: ${appointment.id}`);
      return appointment as Appointment;
    } catch (error) {
      logger.error('Error creating appointment:', error);
      throw error;
    }
  }

  async getAppointments(
    patientId?: string,
    doctorId?: string,
    status?: string,
    date?: string
  ): Promise<Appointment[]> {
    try {
      const where: any = {};

      if (patientId) where.patientId = patientId;
      if (doctorId) where.doctorId = doctorId;
      if (status) where.status = status;

      const appointments = await prisma.appointment.findMany({ where });

      return appointments as Appointment[];
    } catch (error) {
      logger.error('Error fetching appointments:', error);
      throw error;
    }
  }

  async updateAppointmentStatus(appointmentId: string, input: UpdateAppointmentInput): Promise<Appointment> {
    try {
      const appointment = await prisma.appointment.update({
        where: { id: appointmentId },
        data: { status: input.status, notes: input.notes }
      });

      // Publish event
      await publishEvent('appointment:updated', {
        type: 'appointment_updated',
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        timestamp: new Date(),
        data: { status: appointment.status, notes: appointment.notes ?? undefined }
      });

      logger.info(`Appointment updated: ${appointmentId}`);
      return appointment as Appointment;
    } catch (error) {
      logger.error('Error updating appointment:', error);
      throw error;
    }
  }

  async getAvailableSlots(doctorId: string, date?: string): Promise<TimeSlot[]> {
    try {
      const where: any = {
        doctorId,
        isAvailable: true
      };

      if (date) {
        const startOfDay = new Date(date);
        const endOfDay = new Date(date);
        endOfDay.setDate(endOfDay.getDate() + 1);

        where.startTime = { gte: startOfDay };
        where.endTime = { lt: endOfDay };
      }

      const slots = await prisma.timeSlot.findMany({ where });
      return slots as TimeSlot[];
    } catch (error) {
      logger.error('Error fetching available slots:', error);
      throw error;
    }
  }

  async createTimeSlot(doctorId: string, startTime: Date, endTime: Date): Promise<TimeSlot> {
    try {
      const slot = await prisma.timeSlot.create({
        data: {
          id: uuidv4(),
          doctorId,
          startTime,
          endTime,
          isAvailable: true
        }
      });

      logger.info(`Time slot created: ${slot.id}`);
      return slot as TimeSlot;
    } catch (error) {
      logger.error('Error creating time slot:', error);
      throw error;
    }
  }
}

export default new AppointmentService();
