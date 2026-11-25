import crypto from 'node:crypto';
import { execute, query, queryOne, transaction, generateOPToken } from '../db/index.js';
import { sendBookingAlertEmail } from './email.service.js';
import { logAudit } from '../middleware/audit.middleware.js';

export interface BookAppointmentInput {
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
  is_custom_timing?: boolean;
  is_urgent?: boolean;
  chief_complaint?: string;
  notes?: string;
  idempotency_key?: string;
}

export class AppointmentService {
  /**
   * Book a clinical appointment atomically with strict concurrency validation
   */
  static async bookAppointment(input: BookAppointmentInput): Promise<any> {
    return transaction(async () => {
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
        if (existing) return existing;
      }

      // 2. Resolve "Any Available Doctor" (both perform all 6 procedures)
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

      // 3. Strict Concurrency Double-Booking Check
      if (!input.is_custom_timing) {
        const conflict = await queryOne(
          `SELECT id FROM appointments 
           WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ?
           AND status NOT IN ('cancelled', 'rejected')`,
          [resolvedDoctorId, input.appointment_date, input.appointment_time]
        );

        if (conflict) {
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
          [input.patient_name.trim(), input.age, input.gender, input.email || null, patientId]
        );
      } else {
        patientId = `pat_${crypto.randomBytes(8).toString('hex')}`;
        await execute(
          `INSERT INTO patients (id, name, mobile, age, gender, email)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [patientId, input.patient_name.trim(), formattedMobile, input.age, input.gender, input.email || null]
        );
      }

      // 5. Generate Atomic OP Token: VDC-{YEAR}-{NNN}
      const opToken = await generateOPToken();
      const appointmentId = `app_${crypto.randomBytes(8).toString('hex')}`;
      const initialStatus = (input.is_custom_timing || input.is_urgent) ? 'pending_approval' : 'booked';
      const chair = initialStatus === 'booked' ? 'Dental Chair 1' : 'Unassigned';

      // 6. Insert Appointment Record
      await execute(
        `INSERT INTO appointments (
          id, op_token, patient_id, doctor_id, treatment_id, appointment_date, appointment_time,
          shift, status, booking_source, is_custom_timing, is_urgent, operatory_chair,
          chief_complaint, notes, idempotency_key
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'online', ?, ?, ?, ?, ?, ?)`,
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

      // 9. Asynchronously Dispatch Notification Email to Admin
      sendBookingAlertEmail({
        id: fullRecord.id,
        op_token: fullRecord.op_token,
        patient_name: fullRecord.patient_name,
        mobile: fullRecord.mobile,
        age: fullRecord.age,
        gender: fullRecord.gender,
        email: fullRecord.email,
        doctor_name: fullRecord.doctor_name,
        treatment_name: fullRecord.treatment_name,
        appointment_date: fullRecord.appointment_date,
        appointment_time: fullRecord.appointment_time,
        shift: fullRecord.shift,
        status: fullRecord.status,
        is_custom_timing: Boolean(fullRecord.is_custom_timing),
        is_urgent: Boolean(fullRecord.is_urgent),
        chief_complaint: fullRecord.chief_complaint,
        operatory_chair: fullRecord.operatory_chair,
      }).catch((e) => console.error('Email dispatch error:', e));

      return fullRecord;
    });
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

      const opToken = await generateOPToken();
      const appointmentId = `app_${crypto.randomBytes(8).toString('hex')}`;

      await execute(
        `INSERT INTO appointments (
          id, op_token, patient_id, doctor_id, treatment_id, appointment_date, appointment_time,
          shift, status, booking_source, is_urgent, operatory_chair, chief_complaint
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'checked_in', 'walk_in', ?, ?, ?)`,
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
        ]
      );

      await execute(
        `INSERT INTO appointment_status_history (id, appointment_id, from_status, to_status, changed_by, notes)
         VALUES (?, ?, NULL, 'checked_in', ?, 'Admitted as in-clinic walk-in patient')`,
        [`hist_${crypto.randomBytes(8).toString('hex')}`, appointmentId, adminActor]
      );

      await logAudit('WALK_IN_ADMITTED', adminActor, `Admitted walk-in #${opToken} for ${input.patient_name}`);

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
   * Update Status with full history tracking
   */
  static async updateStatus(
    id: string,
    newStatus: string,
    changedBy: string,
    chair?: string,
    notes?: string
  ): Promise<any> {
    return transaction(async () => {
      const current = await queryOne<{ status: string; op_token: string }>(
        'SELECT status, op_token FROM appointments WHERE id = ?',
        [id]
      );
      if (!current) return null;

      const chairUpdate = chair ? ', operatory_chair = ?' : '';
      const params = chair ? [newStatus, chair, id] : [newStatus, id];

      await execute(
        `UPDATE appointments SET status = ? ${chairUpdate}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        params
      );

      await execute(
        `INSERT INTO appointment_status_history (id, appointment_id, from_status, to_status, changed_by, notes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [`hist_${crypto.randomBytes(8).toString('hex')}`, id, current.status, newStatus, changedBy, notes || null]
      );

      await logAudit('STATUS_UPDATED', changedBy, `Updated #${current.op_token} to ${newStatus}`);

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
