import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../index.js';
import { runMigrations } from '../db/migrate.js';
import { seedDatabase } from '../db/seed.js';
import { generateAppointmentPDF } from '../services/pdf.service.js';
import { generateICS } from '../services/calendar.service.js';
import { execute, queryOne, generateOPToken } from '../db/index.js';
import { resolveOPTokenYear } from '../services/appointment.service.js';

const TEST_ADMIN_PASSWORD = 'TestAdminPassword123!';

beforeAll(async () => {
  process.env.ADMIN_INITIAL_PASSWORD = TEST_ADMIN_PASSWORD;
  await runMigrations();
  await execute("DELETE FROM admin_users WHERE email = 'vijaydental2026@gmail.com'");
  await seedDatabase();
  await execute("DELETE FROM appointments WHERE appointment_date IN ('2026-11-30', '2026-12-15', '2026-12-20', '2027-01-05')");
  await execute("DELETE FROM op_token_counters WHERE year = 2027");
  await execute("DELETE FROM patients WHERE mobile LIKE '%9848012345%' OR mobile LIKE '%9123456789%' OR mobile LIKE '%98888%' OR mobile LIKE '%97777%'");
});

describe("Vijay's Dental Care API Suite", () => {
  it('GET /api/health returns 200, clinic identity, and active database connection', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.database.connected).toBe(true);
    expect(res.body.hospital).toBe("VIJAY'S DENTAL CARE");
    expect(res.body.location).toBe("Addanki, Andhra Pradesh");
    expect(res.body.requestId).toBeDefined();
  });

  it('GET /api/clinic/doctors returns 2 verified resident doctors', async () => {
    const res = await request(app).get('/api/clinic/doctors');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(2);
    expect(res.body.doctors.some((d: any) => d.name.includes('Jaganmohanarao'))).toBe(true);
    expect(res.body.doctors.some((d: any) => d.name.includes('Gayathri'))).toBe(true);
  });

  it('GET /api/clinic/treatments returns 7 bookable treatments with consultation first', async () => {
    const res = await request(app).get('/api/clinic/treatments');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(7);
    expect(res.body.treatments[0].slug).toBe('general-consultation');
  });

  let bookedToken = '';
  let bookedAccessKey = '';

  it('POST /api/appointments creates appointment with atomic OP token VDC-YYYY-XXX and secure access_key', async () => {
    const currentYear = new Date().getFullYear();
    const res = await request(app)
      .post('/api/appointments')
      .send({
        patient_name: 'Ravi Teja M',
        mobile: '9848012345',
        age: 32,
        gender: 'Male',
        email: 'ravi.teja@gmail.com',
        doctor_id: 'dr-jaganmohanarao',
        treatment_id: 'consultation',
        appointment_date: '2026-11-30',
        appointment_time: '10:00 AM',
        shift: 'morning',
        consent_privacy: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.appointment.op_token).toMatch(new RegExp(`^VDC-${currentYear}-\\d{3}$`));
    expect(res.body.appointment.status).toBe('booked');
    expect(res.body.appointment.access_key).toBeDefined();

    bookedToken = res.body.appointment.op_token;
    bookedAccessKey = res.body.appointment.access_key;
  });

  it('POST /api/appointments requires valid email address', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .send({
        patient_name: 'No Email User',
        mobile: '9848012345',
        age: 30,
        gender: 'Male',
        doctor_id: 'dr-jaganmohanarao',
        treatment_id: 'consultation',
        appointment_date: '2026-11-30',
        appointment_time: '10:30 AM',
        shift: 'morning',
        consent_privacy: true,
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/appointments rejects duplicate booking for same slot (Concurrency Lock)', async () => {
    const duplicateRes = await request(app)
      .post('/api/appointments')
      .send({
        patient_name: 'Duplicate Seeker',
        mobile: '9123456789',
        age: 28,
        gender: 'Female',
        email: 'duplicate@gmail.com',
        doctor_id: 'dr-jaganmohanarao',
        treatment_id: 'rct',
        appointment_date: '2026-11-30',
        appointment_time: '10:00 AM',
        shift: 'morning',
        consent_privacy: true,
      });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.success).toBe(false);
    expect(duplicateRes.body.code).toBe('SLOT_ALREADY_BOOKED');
  });

  it('CONCURRENCY TEST: 20 simultaneous requests for the exact same slot -> exactly 1 succeeds (201) and 19 fail (409 Conflict)', async () => {
    const slotTarget = {
      doctor_id: 'dr-kilaru-gayathri',
      treatment_id: 'dental-implants',
      appointment_date: '2026-12-15',
      appointment_time: '11:30 AM',
      shift: 'morning',
      consent_privacy: true,
    };

    const requests = Array.from({ length: 20 }, (_, i) => {
      return request(app)
        .post('/api/appointments')
        .send({
          patient_name: `Concurrent Patient ${i + 1}`,
          mobile: `98888${String(10000 + i)}`,
          email: `concurrent${i + 1}@gmail.com`,
          age: 25 + (i % 20),
          gender: i % 2 === 0 ? 'Male' : 'Female',
          ...slotTarget,
        });
    });

    const responses = await Promise.all(requests);

    const successResponses = responses.filter((r) => r.status === 201);
    const conflictResponses = responses.filter((r) => r.status === 409);

    expect(successResponses.length).toBe(1);
    expect(conflictResponses.length).toBe(19);
    expect(successResponses[0].body.success).toBe(true);
    expect(successResponses[0].body.appointment.op_token).toMatch(/^VDC-\d{4}-\d{3}$/);
  });

  it('POST /api/auth/login succeeds with valid credentials and rejects wrong password', async () => {
    const failRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'vijaydental2026@gmail.com',
        password: 'WrongPassword!',
      });
    expect(failRes.status).toBe(401);

    const successRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'vijaydental2026@gmail.com',
        password: TEST_ADMIN_PASSWORD,
      });
    expect(successRes.status).toBe(200);
    expect(successRes.body.token).toBeDefined();
    expect(successRes.body.user.email).toBe('vijaydental2026@gmail.com');
  });

  it('generateAppointmentPDF produces valid A4 PDF buffer with %PDF header', async () => {
    const buffer = await generateAppointmentPDF({
      op_token: 'VDC-2026-101',
      patient_name: 'Test Patient',
      mobile: '+91 95509 54235',
      age: 40,
      gender: 'Male',
      doctor_name: 'Dr. Jaganmohanarao Velaga',
      treatment_name: 'Root Canal Treatment',
      appointment_date: '2026-12-01',
      appointment_time: '11:00 AM',
      shift: 'morning',
      status: 'booked',
      operatory_chair: 'Dental Chair 1',
      created_at: new Date().toISOString(),
    });

    expect(buffer).toBeInstanceOf(Buffer);
    expect(buffer.slice(0, 4).toString('utf-8')).toBe('%PDF');
  });

  it('generateICS produces valid RFC 5545 iCalendar content', () => {
    const ics = generateICS({
      op_token: 'VDC-2026-101',
      patient_name: 'Test Patient',
      doctor_name: 'Dr. Jaganmohanarao Velaga',
      treatment_name: 'Root Canal Treatment',
      appointment_date: '2026-12-01',
      appointment_time: '11:00 AM',
    });

    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain("SUMMARY:Dental Consultation: Root Canal Treatment — Vijay's Dental Care");
    expect(ics).toContain('LOCATION:Vijay\'s Dental Care');
  });

  it('SECURITY TEST: PDF download without key or mobile is blocked with 403 (Token enumeration defense)', async () => {
    // Attempt unauthorized download by just guessing token
    const blockedRes = await request(app).get(`/api/appointments/${bookedToken}/pdf`);
    expect(blockedRes.status).toBe(403);
    expect(blockedRes.body.code).toBe('UNAUTHORIZED_ACCESS');

    // Authorized download with secret access_key succeeds
    const keyRes = await request(app).get(`/api/appointments/${bookedToken}/pdf?key=${bookedAccessKey}`);
    expect(keyRes.status).toBe(200);
    expect(keyRes.headers['content-type']).toBe('application/pdf');

    // Authorized download with matching mobile succeeds
    const mobileRes = await request(app).get(`/api/appointments/${bookedToken}/pdf?mobile=9848012345`);
    expect(mobileRes.status).toBe(200);
    expect(mobileRes.headers['content-type']).toBe('application/pdf');
  });

  it('SECURITY TEST: Unauthenticated requests to /api/admin/* endpoints are blocked (401)', async () => {
    const resAppointments = await request(app).get('/api/admin/appointments');
    expect(resAppointments.status).toBe(401);

    const resStats = await request(app).get('/api/admin/stats');
    expect(resStats.status).toBe(401);

    const resWalkIn = await request(app).post('/api/admin/walkin').send({});
    expect(resWalkIn.status).toBe(401);
  });

  it('RETIRED ENDPOINT TEST: Calling legacy /api/patient/* returns 404', async () => {
    const patientRes = await request(app)
      .post('/api/patient/appointments')
      .send({ mobile: '9848012345' });
    expect(patientRes.status).toBe(404);
    expect(patientRes.body.code).toBe('ENDPOINT_RETIRED');
  });

  it('ADMIN CANCEL FLOW: Cancelling a booked appointment frees the slot for rebooking and records audit trail', async () => {
    // 1. Login as admin
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'vijaydental2026@gmail.com',
        password: TEST_ADMIN_PASSWORD,
      });
    expect(loginRes.status).toBe(200);
    const adminToken = loginRes.body.token;
    expect(adminToken).toBeDefined();

    // 2. Book an appointment for a dedicated slot
    const bookRes = await request(app)
      .post('/api/appointments')
      .send({
        patient_name: 'Cancel Test Patient',
        mobile: '9888877777',
        age: 29,
        gender: 'Female',
        email: 'cancel.test@gmail.com',
        doctor_id: 'dr-jaganmohanarao',
        treatment_id: 'consultation',
        appointment_date: '2026-12-20',
        appointment_time: '06:00 PM',
        shift: 'evening',
        consent_privacy: true,
      });
    expect(bookRes.status).toBe(201);
    const apptId = bookRes.body.appointment.id;
    const apptToken = bookRes.body.appointment.op_token;

    // 3. Verify ICS endpoint works for booked appointment
    const icsRes = await request(app).get(
      `/api/appointments/${apptToken}/ics?key=${bookRes.body.appointment.access_key}`
    );
    expect(icsRes.status).toBe(200);
    expect(icsRes.headers['content-type']).toContain('text/calendar');

    // 4. Verify slot is currently blocked for another patient
    const conflictRes = await request(app)
      .post('/api/appointments')
      .send({
        patient_name: 'Second Patient Blocked',
        mobile: '9888866666',
        age: 34,
        gender: 'Male',
        email: 'second.blocked@gmail.com',
        doctor_id: 'dr-jaganmohanarao',
        treatment_id: 'consultation',
        appointment_date: '2026-12-20',
        appointment_time: '06:00 PM',
        shift: 'evening',
        consent_privacy: true,
      });
    expect(conflictRes.status).toBe(409);

    // 5. Admin cancels the appointment
    const cancelRes = await request(app)
      .patch(`/api/admin/appointments/${apptId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'cancelled',
        notes: 'Patient requested cancellation by phone',
      });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.success).toBe(true);
    expect(cancelRes.body.appointment.status).toBe('cancelled');
    expect(cancelRes.body.appointment.notes).toBe('Patient requested cancellation by phone');

    // 6. Verify audit log & status history recorded cancellation
    const auditEntry = await queryOne<{ action: string; details: string }>(
      "SELECT action, details FROM audit_logs WHERE action = 'APPOINTMENT_CANCELLED' AND details LIKE ? ORDER BY created_at DESC LIMIT 1",
      [`%${apptToken}%`]
    );
    expect(auditEntry).not.toBeNull();
    expect(auditEntry?.action).toBe('APPOINTMENT_CANCELLED');

    // 7. Attempting to cancel an already cancelled appointment is rejected cleanly (400)
    const doubleCancelRes = await request(app)
      .patch(`/api/admin/appointments/${apptId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'cancelled' });
    expect(doubleCancelRes.status).toBe(400);
    expect(doubleCancelRes.body.code).toBe('INVALID_STATUS_TRANSITION');

    // 8. Rebooking the exact same freed slot now succeeds (201)
    const rebookRes = await request(app)
      .post('/api/appointments')
      .send({
        patient_name: 'Rebook Patient Success',
        mobile: '9888855555',
        age: 31,
        gender: 'Male',
        email: 'rebook.success@gmail.com',
        doctor_id: 'dr-jaganmohanarao',
        treatment_id: 'rct',
        appointment_date: '2026-12-20',
        appointment_time: '06:00 PM',
        shift: 'evening',
        consent_privacy: true,
      });
    expect(rebookRes.status).toBe(201);
    expect(rebookRes.body.appointment.status).toBe('booked');

    // 9. Admin Check-In -> To Chair -> Complete flow with operatory_chair preservation
    const newId = rebookRes.body.appointment.id;
    const checkInRes = await request(app)
      .patch(`/api/admin/appointments/${newId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'waiting_lounge' });
    expect(checkInRes.status).toBe(200);
    expect(checkInRes.body.appointment.status).toBe('waiting_lounge');

    const toChairRes = await request(app)
      .patch(`/api/admin/appointments/${newId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'in_chair', operatory_chair: 'Dental Chair 2' });
    expect(toChairRes.status).toBe(200);
    expect(toChairRes.body.appointment.status).toBe('in_chair');
    expect(toChairRes.body.appointment.operatory_chair).toBe('Dental Chair 2');

    const completeRes = await request(app)
      .patch(`/api/admin/appointments/${newId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'completed' });
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.appointment.status).toBe('completed');
  });

  it('ADMIN AUTH & SEED INTEGRITY: Password change persists across re-seeding', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'vijaydental2026@gmail.com',
        password: TEST_ADMIN_PASSWORD,
      });
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.token;

    const updatedPassword = 'UpdatedSecurePassword@2026';
    const changeRes = await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        current_password: TEST_ADMIN_PASSWORD,
        new_password: updatedPassword,
      });
    expect(changeRes.status).toBe(200);
    expect(changeRes.body.success).toBe(true);

    // Re-running seedDatabase (like a serverless cold start) must NOT overwrite rotated password
    await seedDatabase();

    const oldPassLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'vijaydental2026@gmail.com',
        password: TEST_ADMIN_PASSWORD,
      });
    expect(oldPassLogin.status).toBe(401);

    const newPassLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'vijaydental2026@gmail.com',
        password: updatedPassword,
      });
    expect(newPassLogin.status).toBe(200);
    expect(newPassLogin.body.user.must_change_password).toBe(false);
  });

  it('OP TOKEN YEAR ROLLOVER & BOOKING DATE: Uses future appointment year (e.g. 2027) cleanly', async () => {
    expect(resolveOPTokenYear('2027-01-05')).toBe(2027);
    const directToken = await generateOPToken(2027);
    expect(directToken).toBe('VDC-2027-101');

    const res2027 = await request(app)
      .post('/api/appointments')
      .send({
        patient_name: 'New Year Patient',
        mobile: '9777712345',
        age: 30,
        gender: 'Female',
        email: 'newyear.2027@gmail.com',
        doctor_id: 'dr-kilaru-gayathri',
        treatment_id: 'consultation',
        appointment_date: '2027-01-05',
        appointment_time: '10:00 AM',
        shift: 'morning',
        consent_privacy: true,
      });

    expect(res2027.status).toBe(201);
    expect(res2027.body.appointment.op_token).toBe('VDC-2027-102');
    expect(res2027.body.appointment.created_at).toBeDefined();
  });
});
