import nodemailer from 'nodemailer';
import logger from './logger';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});

export const sendEmail = async (
  to: string,
  subject: string,
  html: string
): Promise<void> => {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@medibook.com',
      to,
      subject,
      html
    });

    logger.info(`Email sent to ${to}`);
  } catch (error) {
    logger.error('Failed to send email:', error);
    throw error;
  }
};

export const sendAppointmentNotification = async (
  email: string,
  appointmentType: string,
  doctorName: string,
  appointmentDate: string
): Promise<void> => {
  const html = `
    <h2>Appointment ${appointmentType}</h2>
    <p>Dear Patient,</p>
    <p>Your appointment with Dr. ${doctorName} has been ${appointmentType.toLowerCase()}.</p>
    <p><strong>Date and Time:</strong> ${appointmentDate}</p>
    <p>Please contact us if you have any questions.</p>
    <p>Best regards,<br/>MediBook Team</p>
  `;

  await sendEmail(email, `Appointment ${appointmentType}`, html);
};

export default { sendEmail, sendAppointmentNotification };
