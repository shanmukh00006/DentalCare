import crypto from 'node:crypto';
import { execute, query, queryOne, transaction, generateOPToken } from '../db/index.js';
import { sendBookingNotificationEmails } from './email.service.js';
import { logAudit } from '../middleware/audit.middleware.js';

export interface BookAppointmentInput {
  patient_name: string;
  mobile: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  email: string;
  doctor_id: string;
  treatment_id: string;
  appointment_date: string;
  appointment_time: string;
  shift: 'morning' | 'evening';
  is_custom_timing?: boolean;
  is_urgent?: boolean;
  chief_complaint?: string;
  notes?: string;
  idempotency_key?: string;
}

export function resolveOPTokenYear(appointmentDate?: string): number {
  const currentYear = new Date().getFullYear();
  if (!appointmentDate) return currentYear;
  const match = appointmentDate.match(/\b(20\d{2})\b/);
  if (match) {
    const parsedYear = Number(match[1]);
    if (parsedYear >= currentYear) {
      return parsedYear;
    }
  }
  return currentYear;
}

export class AppointmentService {
  /**
   * Book a clinical appointment atomically with strict concurrency validation
   */
  static async bookAppointment(input: BookAppointmentInput, reqId = 'req_internal'): Promise<any> {
    console.log(`\n🏥 [BOOKING_START] [REQ:${reqId}] Patient: ${input.patient_name}, Phone: ${input.mobile}, Slot: ${input.appointment_date} @ ${input.appointment_time}`);

    const accessKey = crypto.randomBytes(16).toString('hex');

    const appointment = await transaction(async () => {
      // 1. Idempotency Check
      if (input.idempotency_key) {
        const existing = await queryOne(
          `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                  d.name as doctor_name, t.name as treatment_name
           FROM appointments a
           JOIN patients p ON a.patient_id = p.id
           JOIN doctors d ON a.doctor_id = d.id
           JOIN treatments t ON a.treatment_id = t.id
           WHERE a.idempotency_key = ?`,
          [input.idempotency_key]
        );
        if (existing) {
          console.log(`ℹ️ [IDEMPOTENCY_MATCH] [REQ:${reqId}] Returning existing appointment #${existing.op_token}`);
          return existing;
        }
      }

      // 2. Resolve "Any Available Doctor" (both resident doctors perform all 6 procedures)
      let resolvedDoctorId = input.doctor_id;
      if (resolvedDoctorId === 'first-available' || resolvedDoctorId === 'any-available') {
        const doctors = await query<{ id: string }>(
          'SELECT id FROM doctors WHERE is_active = 1 ORDER BY id ASC'
        );

        let assigned = false;
        for (const doc of doctors) {
          const conflict = await queryOne(
            `SELECT id FROM appointments 
             WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ?
             AND status NOT IN ('cancelled', 'rejected')`,
            [doc.id, input.appointment_date, input.appointment_time]
          );
          if (!conflict) {
            resolvedDoctorId = doc.id;
            assigned = true;
            break;
          }
        }
        if (!assigned && doctors.length > 0) {
          resolvedDoctorId = doctors[0].id;
        }
      }

      console.log(`🩺 [DOCTOR_RESOLVED] [REQ:${reqId}] Assigned Doctor ID: ${resolvedDoctorId}`);

      // 3. Strict Concurrency Double-Booking Check
      if (!input.is_custom_timing) {
        const conflict = await queryOne(
          `SELECT id FROM appointments 
           WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ?
           AND status NOT IN ('cancelled', 'rejected')`,
          [resolvedDoctorId, input.appointment_date, input.appointment_time]
        );

        if (conflict) {
          console.warn(`⚠️ [SLOT_CONFLICT] [REQ:${reqId}] Conflict on ${input.appointment_date} @ ${input.appointment_time}`);
          const err: any = new Error('This time slot is already reserved. Please select another slot.');
          err.code = 'SLOT_ALREADY_BOOKED';
          throw err;
        }
      }

      // 4. Create or Reuse Patient Record
      const formattedMobile = `+91${input.mobile.replace(/\D/g, '').slice(-10)}`;
      let patient = await queryOne<{ id: string }>(
        'SELECT id FROM patients WHERE mobile = ?',
        [formattedMobile]
      );

      let patientId: string;
      if (patient) {
        patientId = patient.id;
        await execute(
          `UPDATE patients SET name = ?, age = ?, gender = ?, email = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [input.patient_name.trim(), input.age, input.gender, input.email.trim().toLowerCase(), patientId]
        );
      } else {
        patientId = `pat_${crypto.randomBytes(8).toString('hex')}`;
        await execute(
          `INSERT INTO patients (id, name, mobile, age, gender, email)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [patientId, input.patient_name.trim(), formattedMobile, input.age, input.gender, input.email.trim().toLowerCase()]
        );
      }

      console.log(`👤 [PATIENT_UPSERTED] [REQ:${reqId}] Patient ID: ${patientId}`);

      // 5. Generate Atomic OP Token: VDC-{YEAR}-{NNN}
      const tokenYear = resolveOPTokenYear(input.appointment_date);
      const opToken = await generateOPToken(tokenYear);
      const appointmentId = `app_${crypto.randomBytes(8).toString('hex')}`;
      const initialStatus = (input.is_custom_timing || input.is_urgent) ? 'pending_approval' : 'booked';
      const chair = initialStatus === 'booked' ? 'Dental Chair 1' : 'Unassigned';

      console.log(`🎫 [TOKEN_GENERATED] [REQ:${reqId}] OP Token: #${opToken}, Status: ${initialStatus}`);

      // 6. Insert Appointment Record with access_key
      await execute(
        `INSERT INTO appointments (
          id, op_token, patient_id, doctor_id, treatment_id, appointment_date, appointment_time,
          shift, status, booking_source, is_custom_timing, is_urgent, operatory_chair,
          chief_complaint, notes, access_key, idempotency_key
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'online', ?, ?, ?, ?, ?, ?, ?)`,
        [
          appointmentId,
          opToken,
          patientId,
          resolvedDoctorId,
          input.treatment_id,
          input.appointment_date,
          input.appointment_time,
          input.shift,
          initialStatus,
          input.is_custom_timing ? 1 : 0,
          input.is_urgent ? 1 : 0,
          chair,
          input.chief_complaint || null,
          input.notes || null,
          accessKey,
          input.idempotency_key || null,
        ]
      );

      // 7. Insert Initial Status History Trail
      await execute(
        `INSERT INTO appointment_status_history (id, appointment_id, from_status, to_status, changed_by, notes)
         VALUES (?, ?, NULL, ?, 'Patient Online Desk', 'Appointment booked through web portal')`,
        [`hist_${crypto.randomBytes(8).toString('hex')}`, appointmentId, initialStatus]
      );

      // 8. Fetch complete hydrated record
      const fullRecord = await queryOne(
        `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                d.name as doctor_name, t.name as treatment_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         JOIN treatments t ON a.treatment_id = t.id
         WHERE a.id = ?`,
        [appointmentId]
      );

      return fullRecord;
    });

    console.log(`💾 [DB_COMMITTED] [REQ:${reqId}] Appointment #${appointment.op_token} committed to database.`);

    // 9. Asynchronously Dispatch Notification Emails (Patient & Admin) with Timeout Guard
    // Email failure must NEVER fail the booking response
    try {
      const emailPromise = sendBookingNotificationEmails({
        id: appointment.id,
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
        is_custom_timing: Boolean(appointment.is_custom_timing),
        is_urgent: Boolean(appointment.is_urgent),
        chief_complaint: appointment.chief_complaint,
        operatory_chair: appointment.operatory_chair,
        created_at: appointment.created_at,
      });

      const timeoutPromise = new Promise<{ patientDelivered: boolean; adminDelivered: boolean }>((_, reject) =>
        setTimeout(() => reject(new Error('Email dispatch timed out after 3500ms')), 3500)
      );

      await Promise.race([emailPromise, timeoutPromise]);
    } catch (e: any) {
      console.warn(`⚠️ [EMAIL NON-BLOCKING NOTICE] [REQ:${reqId}] Email notification deferred/timed out:`, e?.message);
    }

    console.log(`✨ [BOOKING_COMPLETE] [REQ:${reqId}] Completed successfully for #${appointment.op_token}\n`);
    return appointment;
  }

  /**
   * Admin Walk-in Admission
   */
  static async createWalkIn(
    input: {
      patient_name: string;
      mobile: string;
      age: number;
      gender: 'Male' | 'Female' | 'Other';
      email?: string;
      doctor_id: string;
      treatment_id: string;
      appointment_date: string;
      appointment_time: string;
      shift: 'morning' | 'evening';
      operatory_chair?: string;
      chief_complaint?: string;
      is_urgent?: boolean;
    },
    adminActor: string
  ): Promise<any> {
    return transaction(async () => {
      const formattedMobile = `+91${input.mobile.replace(/\D/g, '').slice(-10)}`;
      let patient = await queryOne<{ id: string }>(
        'SELECT id FROM patients WHERE mobile = ?',
        [formattedMobile]
      );

      let patientId: string;
      if (patient) {
        patientId = patient.id;
        await execute(
          `UPDATE patients SET name = ?, age = ?, gender = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          [input.patient_name.trim(), input.age, input.gender, input.email || null, patientId]
        );
      } else {
        patientId = `pat_${crypto.randomBytes(8).toString('hex')}`;
        await execute(
          `INSERT INTO patients (id, name, mobile, age, gender, email) VALUES (?, ?, ?, ?, ?, ?)`,
          [patientId, input.patient_name.trim(), formattedMobile, input.age, input.gender, input.email || null]
        );
      }

      const tokenYear = resolveOPTokenYear(input.appointment_date);
      const opToken = await generateOPToken(tokenYear);
      const appointmentId = `app_${crypto.randomBytes(8).toString('hex')}`;
      const accessKey = crypto.randomBytes(16).toString('hex');

      await execute(
        `INSERT INTO appointments (
          id, op_token, patient_id, doctor_id, treatment_id, appointment_date, appointment_time,
          shift, status, booking_source, is_urgent, operatory_chair, chief_complaint, access_key
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'checked_in', 'walk_in', ?, ?, ?, ?)`,
        [
          appointmentId,
          opToken,
          patientId,
          input.doctor_id,
          input.treatment_id,
          input.appointment_date,
          input.appointment_time,
          input.shift,
          input.is_urgent ? 1 : 0,
          input.operatory_chair || 'Dental Chair 1',
          input.chief_complaint || null,
          accessKey,
        ]
      );

      await execute(
        `INSERT INTO appointment_status_history (id, appointment_id, from_status, to_status, changed_by, notes)
         VALUES (?, ?, NULL, 'checked_in', ?, 'Immediate walk-in admission at reception desk')`,
        [`hist_${crypto.randomBytes(8).toString('hex')}`, appointmentId, adminActor]
      );

      await logAudit('WALK_IN_CREATED', adminActor, `Admitted walk-in patient #${opToken} (${input.patient_name})`);

      return queryOne(
        `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                d.name as doctor_name, t.name as treatment_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         JOIN treatments t ON a.treatment_id = t.id
         WHERE a.id = ?`,
        [appointmentId]
      );
    });
  }

  /**
   * Update clinical lifecycle status (checked-in, waiting lounge, in-chair, completed, cancelled, rejected)
   */
  static async updateStatus(
    id: string,
    newStatus: string,
    changedBy: string,
    operatoryChair?: string,
    notes?: string
  ): Promise<any> {
    return transaction(async () => {
      const current = await queryOne<{ status: string; op_token: string }>(
        'SELECT status, op_token FROM appointments WHERE id = ?',
        [id]
      );

      if (!current) {
        return null;
      }

      if (newStatus === 'cancelled' && ['completed', 'cancelled', 'rejected'].includes(current.status)) {
        const err: any = new Error(`Appointment #${current.op_token} cannot be cancelled because its status is already ${current.status}.`);
        err.statusCode = 400;
        err.code = 'INVALID_STATUS_TRANSITION';
        throw err;
      }

      await execute(
        `UPDATE appointments 
         SET status = ?, 
             operatory_chair = COALESCE(?, operatory_chair),
             notes = COALESCE(?, notes),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [newStatus, operatoryChair || null, notes || null, id]
      );

      await execute(
        `INSERT INTO appointment_status_history (id, appointment_id, from_status, to_status, changed_by, notes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [`hist_${crypto.randomBytes(8).toString('hex')}`, id, current.status, newStatus, changedBy, notes || null]
      );

      const auditAction = newStatus === 'cancelled' ? 'APPOINTMENT_CANCELLED' : 'STATUS_UPDATED';
      const auditDetail = `Updated #${current.op_token} from ${current.status} to ${newStatus}${notes ? ` (${notes})` : ''}`;
      await logAudit(auditAction, changedBy, auditDetail);

      const updated = await queryOne(
        `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                d.name as doctor_name, t.name as treatment_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         JOIN treatments t ON a.treatment_id = t.id
         WHERE a.id = ?`,
        [id]
      );

      // If approved from pending_approval to booked, send confirmation email
      if (current.status === 'pending_approval' && newStatus === 'booked' && updated.email) {
        sendBookingNotificationEmails({
          id: updated.id,
          op_token: updated.op_token,
          patient_name: updated.patient_name,
          mobile: updated.mobile,
          age: updated.age,
          gender: updated.gender,
          email: updated.email,
          doctor_name: updated.doctor_name,
          treatment_name: updated.treatment_name,
          appointment_date: updated.appointment_date,
          appointment_time: updated.appointment_time,
          shift: updated.shift,
          status: updated.status,
          is_custom_timing: false,
          is_urgent: Boolean(updated.is_urgent),
          chief_complaint: updated.chief_complaint,
          operatory_chair: updated.operatory_chair,
        }).catch(() => {});
      }

      return updated;
    });
  }

  /**
   * Get available slots for a given doctor and date based on clinic schedules
   */
  static async getAvailableSlots(doctorId: string, dateStr: string, dayOfWeek: number): Promise<any> {
    // 1. Fetch schedules for this day of week
    const schedules = await query<{ shift: string; start_time: string; end_time: string; slot_duration_minutes: number }>(
      'SELECT shift, start_time, end_time, slot_duration_minutes FROM clinic_schedules WHERE day_of_week = ? AND is_active = 1',
      [dayOfWeek]
    );

    // 2. Fetch booked appointments for this date
    const bookedSlots = await query<{ appointment_time: string; doctor_id: string }>(
      `SELECT appointment_time, doctor_id FROM appointments 
       WHERE appointment_date = ? AND status NOT IN ('cancelled', 'rejected')`,
      [dateStr]
    );

    // 3. Generate slots
    const result: { shift: string; time: string; available: boolean }[] = [];

    const generateTimeSlots = (start: string, end: string, duration: number) => {
      const slots: string[] = [];
      const [startH, startM] = start.split(':').map(Number);
      const [endH, endM] = end.split(':').map(Number);

      let currentMin = startH * 60 + startM;
      const endTotalMin = endH * 60 + endM;

      while (currentMin < endTotalMin) {
        const h = Math.floor(currentMin / 60);
        const m = currentMin % 60;
        const ampm = h >= 12 ? 'PM' : 'AM';
        const displayH = h % 12 === 0 ? 12 : h % 12;
        const timeStr = `${String(displayH).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
        slots.push(timeStr);
        currentMin += duration;
      }
      return slots;
    };

    for (const sch of schedules) {
      const times = generateTimeSlots(sch.start_time, sch.end_time, sch.slot_duration_minutes);
      for (const t of times) {
        let isBooked = false;
        if (doctorId && doctorId !== 'first-available' && doctorId !== 'any-available') {
          isBooked = bookedSlots.some((b) => b.doctor_id === doctorId && b.appointment_time === t);
        } else {
          // If "any available", slot is taken only if BOTH doctors are booked
          const bookedCount = bookedSlots.filter((b) => b.appointment_time === t).length;
          isBooked = bookedCount >= 2;
        }

        result.push({
          shift: sch.shift,
          time: t,
          available: !isBooked,
        });
      }
    }

    return result;
  }

  /**
   * Sanitized CSV Export preventing formula injection
   */
  static async exportCSV(): Promise<string> {
    const records = await query<any>(
      `SELECT a.op_token, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
              d.name as doctor_name, t.name as treatment_name, a.appointment_date, a.appointment_time,
              a.shift, a.status, a.operatory_chair, a.booking_source, a.chief_complaint, a.created_at
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       JOIN doctors d ON a.doctor_id = d.id
       JOIN treatments t ON a.treatment_id = t.id
       ORDER BY a.created_at DESC`
    );

    const escapeCSV = (val: any) => {
      if (val === undefined || val === null) return '""';
      let str = String(val).trim();
      // Protect against CSV injection: prefix formula triggers with '
      if (/^[=\-+@\t\r]/.test(str)) {
        str = `'${str}`;
      }
      return `"${str.replace(/"/g, '""')}"`;
    };

    const headers = [
      'OP Token',
      'Patient Name',
      'Mobile Number',
      'Age',
      'Gender',
      'Email',
      'Doctor',
      'Treatment',
      'Date',
      'Time Slot',
      'Shift',
      'Status',
      'Chair',
      'Source',
      'Chief Complaint',
      'Booked At',
    ];

    const rows = records.map((r) => [
      escapeCSV(r.op_token),
      escapeCSV(r.patient_name),
      escapeCSV(r.mobile),
      escapeCSV(r.age),
      escapeCSV(r.gender),
      escapeCSV(r.email),
      escapeCSV(r.doctor_name),
      escapeCSV(r.treatment_name),
      escapeCSV(r.appointment_date),
      escapeCSV(r.appointment_time),
      escapeCSV(r.shift),
      escapeCSV(r.status),
      escapeCSV(r.operatory_chair),
      escapeCSV(r.booking_source),
      escapeCSV(r.chief_complaint),
      escapeCSV(r.created_at),
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  }
}
