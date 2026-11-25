import { Request, Response, NextFunction } from 'express';
import { BookAppointmentSchema } from '../validators/appointment.validator.js';
import { AppointmentService } from '../services/appointment.service.js';
import { generateAppointmentPDF } from '../services/pdf.service.js';
import { queryOne } from '../db/index.js';

export class AppointmentController {
  static async book(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = BookAppointmentSchema.parse(req.body);
      const appointment = await AppointmentService.bookAppointment(validated);

      res.status(201).json({
        success: true,
        message:
          appointment.is_custom_timing || appointment.is_urgent
            ? `Your custom request #${appointment.op_token} has been received and queued for specialist approval.`
            : `Appointment #${appointment.op_token} confirmed successfully!`,
        appointment,
      });
    } catch (err) {
      next(err);
    }
  }

  static async getSlots(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const doctorId = (req.query.doctor_id as string) || 'first-available';
      const dateStr = (req.query.date as string) || '';
      const dayOfWeek = req.query.day_of_week ? Number(req.query.day_of_week) : new Date().getDay();

      const slots = await AppointmentService.getAvailableSlots(doctorId, dateStr, dayOfWeek);
      res.json({ success: true, slots });
    } catch (err) {
      next(err);
    }
  }

  static async getByToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.params.token;
      const appointment = await queryOne(
        `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                d.name as doctor_name, t.name as treatment_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         JOIN treatments t ON a.treatment_id = t.id
         WHERE a.op_token = ? OR a.id = ?`,
        [token, token]
      );

      if (!appointment) {
        res.status(404).json({ success: false, error: 'Appointment not found.' });
        return;
      }

      res.json({ success: true, appointment });
    } catch (err) {
      next(err);
    }
  }

  static async downloadPDF(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token = req.params.token;
      const appointment = await queryOne<any>(
        `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                d.name as doctor_name, t.name as treatment_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         JOIN treatments t ON a.treatment_id = t.id
         WHERE a.op_token = ? OR a.id = ?`,
        [token, token]
      );

      if (!appointment) {
        res.status(404).json({ success: false, error: 'Appointment record not found.' });
        return;
      }

      const pdfBuffer = await generateAppointmentPDF({
        op_token: appointment.op_token,
        patient_name: appointment.patient_name,
        mobile: appointment.mobile,
        age: appointment.age,
        gender: appointment.gender,
        email: appointment.email,
        doctor_name: appointment.doctor_name,
        treatment_name: appointment.treatment_name,
        appointment_date: appointment.appointment_date,
        appointment_time: appointment.appointment_time,
        shift: appointment.shift,
        status: appointment.status,
        operatory_chair: appointment.operatory_chair,
        chief_complaint: appointment.chief_complaint,
        created_at: appointment.created_at,
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="VDC-OP-Slip-${appointment.op_token}.pdf"`);
      res.setHeader('Content-Length', pdfBuffer.length);
      res.send(pdfBuffer);
    } catch (err) {
      next(err);
    }
  }
}
