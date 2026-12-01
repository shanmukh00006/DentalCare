import { Request, Response, NextFunction } from 'express';
import { query, queryOne, execute, transaction } from '../db/index.js';
import { AppointmentService } from '../services/appointment.service.js';
import {
  WalkInAppointmentSchema,
  UpdateStatusSchema,
  ApproveCustomRequestSchema,
} from '../validators/appointment.validator.js';
import { logAudit } from '../middleware/audit.middleware.js';

export class AdminController {
  /**
   * Get filtered appointments queue
   */
  static async getAppointments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = (req.query.search as string)?.trim() || '';
      const doctorId = (req.query.doctor_id as string) || '';
      const status = (req.query.status as string) || '';
      const date = (req.query.date as string) || '';
      const isCustom = req.query.is_custom === 'true';

      const conditions: string[] = [];
      const params: any[] = [];

      if (search) {
        conditions.push('(LOWER(p.name) LIKE LOWER(?) OR p.mobile LIKE ? OR LOWER(a.op_token) LIKE LOWER(?))');
        const searchPattern = `%${search}%`;
        params.push(searchPattern, searchPattern, searchPattern);
      }

      if (doctorId) {
        conditions.push('a.doctor_id = ?');
        params.push(doctorId);
      }

      if (status) {
        conditions.push('a.status = ?');
        params.push(status);
      }

      if (date) {
        conditions.push('a.appointment_date = ?');
        params.push(date);
      }

      if (isCustom) {
        conditions.push('(a.is_custom_timing = 1 OR a.is_urgent = 1)');
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const appointments = await query(
        `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                d.name as doctor_name, t.name as treatment_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         JOIN treatments t ON a.treatment_id = t.id
         ${whereClause}
         ORDER BY a.created_at DESC`,
        params
      );

      res.json({ success: true, count: appointments.length, appointments });
    } catch (err) {
      next(err);
    }
  }

  /**
   * 6 Operational KPIs
   */
  static async getKPIStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // 1. Total records
      const totalRecords = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM appointments'))?.count || 0;

      // 2. Waiting Lounge
      const waitingLounge = (await queryOne<{ count: number }>(
        "SELECT COUNT(*) as count FROM appointments WHERE status = 'waiting_lounge'"
      ))?.count || 0;

      // 3. In Dental Chair
      const inDentalChair = (await queryOne<{ count: number }>(
        "SELECT COUNT(*) as count FROM appointments WHERE status = 'in_chair'"
      ))?.count || 0;

      // 4. Completed
      const completed = (await queryOne<{ count: number }>(
        "SELECT COUNT(*) as count FROM appointments WHERE status = 'completed'"
      ))?.count || 0;

      // 5. Pending Custom/Urgent Requests
      const pendingRequests = (await queryOne<{ count: number }>(
        "SELECT COUNT(*) as count FROM appointments WHERE status = 'pending_approval' OR (is_custom_timing = 1 AND status NOT IN ('completed', 'cancelled', 'rejected'))"
      ))?.count || 0;

      // 6. Total Upcoming / Booked
      const totalUpcoming = (await queryOne<{ count: number }>(
        "SELECT COUNT(*) as count FROM appointments WHERE status IN ('booked', 'checked_in', 'waiting_lounge')"
      ))?.count || 0;

      res.json({
        success: true,
        stats: {
          todayTotal: Number(totalUpcoming) + Number(completed) + Number(inDentalChair),
          totalUpcoming: Number(totalUpcoming),
          waitingLounge: Number(waitingLounge),
          inDentalChair: Number(inDentalChair),
          completed: Number(completed),
          pendingRequests: Number(pendingRequests),
          totalRecords: Number(totalRecords),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * 1-Click Status Update with History Trail
   */
  static async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id;
      const validated = UpdateStatusSchema.parse(req.body);
      const actor = req.user?.email || 'Clinic Admin';

      const updated = await AppointmentService.updateStatus(
        id,
        validated.status,
        actor,
        validated.operatory_chair,
        validated.notes
      );

      if (!updated) {
        res.status(404).json({ success: false, error: 'Appointment not found.' });
        return;
      }

      res.json({ success: true, appointment: updated });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Walk-In Admission
   */
  static async createWalkIn(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = WalkInAppointmentSchema.parse(req.body);
      const actor = req.user?.email || 'Clinic Reception';

      const appointment = await AppointmentService.createWalkIn(validated, actor);

      res.status(201).json({
        success: true,
        message: `Walk-in patient ${appointment.patient_name} admitted under token #${appointment.op_token}`,
        appointment,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Approve Custom / Urgent Request
   */
  static async approveCustomRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id;
      const validated = ApproveCustomRequestSchema.parse(req.body);
      const actor = req.user?.email || 'Clinic Specialist';

      const appointment = await transaction(async () => {
        const current = await queryOne<{ op_token: string; patient_id: string }>(
          'SELECT op_token, patient_id FROM appointments WHERE id = ?',
          [id]
        );
        if (!current) return null;

        const doctorUpdate = validated.doctor_id ? ', doctor_id = ?' : '';
        const params: any[] = [
          validated.appointment_date,
          validated.appointment_time,
          validated.shift,
          validated.operatory_chair,
        ];
        if (validated.doctor_id) params.push(validated.doctor_id);
        params.push(id);

        await execute(
          `UPDATE appointments 
           SET status = 'booked', appointment_date = ?, appointment_time = ?, shift = ?,
               operatory_chair = ? ${doctorUpdate}, updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          params
        );

        await execute(
          `INSERT INTO appointment_status_history (id, appointment_id, from_status, to_status, changed_by, notes)
           VALUES (?, ?, 'pending_approval', 'booked', ?, ?)`,
          [
            `hist_${Date.now()}`,
            id,
            actor,
            validated.notes || `Custom slot approved for ${validated.appointment_date} @ ${validated.appointment_time}`,
          ]
        );

        await logAudit('CUSTOM_REQUEST_APPROVED', actor, `Approved custom request #${current.op_token}`);

        return queryOne(
          `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                  d.name as doctor_name, t.name as treatment_name
           FROM appointments a
           JOIN patients p ON a.patient_id = p.id
           JOIN doctors d ON a.doctor_id = d.id
           JOIN treatments t ON a.treatment_id = t.id
           WHERE a.id = ?`,
          [id]
        );
      });

      if (!appointment) {
        res.status(404).json({ success: false, error: 'Appointment not found.' });
        return;
      }

      res.json({
        success: true,
        message: `Request #${appointment.op_token} approved and confirmed for ${appointment.appointment_date} @ ${appointment.appointment_time}`,
        appointment,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Reject Custom Request
   */
  static async rejectCustomRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id;
      const notes = (req.body.notes as string) || 'Slot could not be accommodated.';
      const actor = req.user?.email || 'Clinic Specialist';

      const updated = await AppointmentService.updateStatus(id, 'rejected', actor, undefined, notes);
      if (!updated) {
        res.status(404).json({ success: false, error: 'Appointment not found.' });
        return;
      }

      res.json({
        success: true,
        message: `Request #${updated.op_token} rejected.`,
        appointment: updated,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Export Sanitized CSV
   */
  static async exportCSV(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const csvContent = await AppointmentService.exportCSV();
      const actor = req.user?.email || 'Clinic Admin';
      await logAudit('EXPORT_CSV', actor, 'Exported patient appointments queue to CSV');

      const dateStr = new Date().toISOString().split('T')[0];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="VDC_Appointments_${dateStr}.csv"`);
      res.send(csvContent);
    } catch (err) {
      next(err);
    }
  }
}
