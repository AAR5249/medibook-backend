// User types
export interface User {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'patient' | 'doctor';
  createdAt: Date;
  updatedAt: Date;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: 'patient' | 'doctor';
  iat?: number;
  exp?: number;
}

// Appointment types
export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  slotId: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimeSlot {
  id: string;
  doctorId: string;
  startTime: Date;
  endTime: Date;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Notification types
export interface Notification {
  id: string;
  userId: string;
  type: 'appointment_created' | 'appointment_confirmed' | 'appointment_cancelled' | 'reminder';
  title: string;
  message: string;
  isRead: boolean;
  relatedAppointmentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Event types for message broker
export interface AppointmentEvent {
  type: 'appointment_created' | 'appointment_updated' | 'appointment_cancelled';
  appointmentId: string;
  patientId: string;
  doctorId: string;
  timestamp: Date;
  data: {
    status?: string;
    notes?: string;
  };
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}
