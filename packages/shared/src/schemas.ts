import { z } from 'zod';

// Auth schemas
export const RegisterSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  role: z.enum(['patient', 'doctor'], { errorMap: () => ({ message: 'Role must be patient or doctor' }) })
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required')
});

export const RefreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
});

// Appointment schemas
export const CreateAppointmentSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
  doctorId: z.string().uuid('Invalid doctor ID'),
  slotId: z.string().uuid('Invalid slot ID'),
  notes: z.string().optional()
});

export const UpdateAppointmentSchema = z.object({
  status: z.enum(['confirmed', 'cancelled', 'completed']),
  notes: z.string().optional()
});

export const CreateTimeSlotSchema = z.object({
  doctorId: z.string().uuid('Invalid doctor ID'),
  startTime: z.coerce.date(),
  endTime: z.coerce.date()
}).refine((data) => data.endTime > data.startTime, {
  message: 'End time must be after start time',
  path: ['endTime']
});

// Notification schemas
export const MarkNotificationAsReadSchema = z.object({
  isRead: z.boolean()
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type RefreshInput = z.infer<typeof RefreshSchema>;
export type CreateAppointmentInput = z.infer<typeof CreateAppointmentSchema>;
export type UpdateAppointmentInput = z.infer<typeof UpdateAppointmentSchema>;
export type CreateTimeSlotInput = z.infer<typeof CreateTimeSlotSchema>;
export type MarkNotificationAsReadInput = z.infer<typeof MarkNotificationAsReadSchema>;
