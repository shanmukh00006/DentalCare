import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../index.js';
import { runMigrations } from '../db/migrate.js';
import { seedDatabase } from '../db/seed.js';
import { generateAppointmentPDF } from '../services/pdf.service.js';
import { execute } from '../db/index.js';

const TEST_ADMIN_PASSWORD = 'TestAdminPassword123!';

beforeAll(async () => {
  process.env.ADMIN_INITIAL_PASSWORD = TEST_ADMIN_PASSWORD;
  await runMigrations();
  await execute("DELETE FROM admin_users WHERE email = 'vijaydental2026@gmail.com'");
  await seedDatabase();
  await execute("DELETE FROM appointments WHERE appointment_date IN ('2026-11-30', '2026-12-15')");
  await execute("DELETE FROM patients WHERE mobile LIKE '%9848012345%' OR mobile LIKE '%9123456789%' OR mobile LIKE '98888%'");
});

describe("Vijay's Dental Care API Suite", () => {
  it('GET /api/health returns 200 and clinic identity', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.hospital).toBe("VIJAY'S DENTAL CARE");
    expect(res.body.location).toBe("Addanki, Andhra Pradesh");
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

  it('POST /api/appointments creates appointment with atomic OP token VDC-YYYY-XXX', async () => {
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
  });

  it('POST /api/appointments rejects duplicate booking for same slot (Concurrency Lock)', async () => {
    const duplicateRes = await request(app)
      .post('/api/appointments')
      .send({
        patient_name: 'Duplicate Seeker',
        mobile: '9123456789',
        age: 28,
        gender: 'Female',
        doctor_id: 'dr-jaganmohanarao',
        treatment_id: 'rct',
        appointment_date: '2026-11-30',
        appointment_time: '10:00 AM',
        shift: 'morning',
        consent_privacy: true,
      });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.success).toBe(false);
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
    // Wrong password
    const failRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'vijaydental2026@gmail.com',
        password: 'WrongPassword!',
      });
    expect(failRes.status).toBe(401);

    // Correct password from environment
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

  it('generateAppointmentPDF produces valid A4 PDF buffer', async () => {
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

  it('SECURITY TEST: Unauthenticated requests to /api/admin/* endpoints are blocked (401)', async () => {
    const resAppointments = await request(app).get('/api/admin/appointments');
    expect(resAppointments.status).toBe(401);

    const resStats = await request(app).get('/api/admin/stats');
    expect(resStats.status).toBe(401);

    const resWalkIn = await request(app).post('/api/admin/walkin').send({});
    expect(resWalkIn.status).toBe(401);
  });

  it('SECURITY TEST: Patient isolation prevents ID enumeration and requires OP Token', async () => {
    // Request without OP token is rejected to prevent phone-based enumeration
    const noTokenRes = await request(app)
      .post('/api/patient/appointments')
      .send({ mobile: '9848012345' });
    expect(noTokenRes.status).toBe(400);

    // Request with mismatched token returns 0 records
    const wrongTokenRes = await request(app)
      .post('/api/patient/appointments')
      .send({ mobile: '9848012345', op_token: 'VDC-2099-999' });
    expect(wrongTokenRes.status).toBe(200);
    expect(wrongTokenRes.body.count).toBe(0);
  });
});
