import { describe, it, expect } from 'vitest';
import {
  CLINIC_DETAILS,
  CLINIC_TIMINGS,
  DOCTORS,
  TREATMENTS,
  sanitizeIndianMobileInput,
  toIsoDateKey,
  formatBookingDate,
} from '../constants/clinic';
import { generateClientICS } from '../services/api';

describe("Vijay's Dental Care Client Test Suite", () => {
  it('verifies exact clinic identity constants', () => {
    expect(CLINIC_DETAILS.name).toBe("VIJAY'S DENTAL CARE");
    expect(CLINIC_DETAILS.address).toContain('Addanki, Andhra Pradesh 523201');
    expect(CLINIC_DETAILS.phone).toBe('+91 95509 54235');
    expect(CLINIC_DETAILS.whatsappNumber).toBe('9550954235');
    expect(CLINIC_DETAILS.publicEmail).toBe('drjaganmohanvelaga@gmail.com');
    expect(CLINIC_DETAILS.adminEmail).toBe('vijaydental2026@gmail.com');
  });

  it('verifies two resident doctors with MDS & BDS credentials', () => {
    expect(DOCTORS).toHaveLength(2);
    
    const drVelaga = DOCTORS.find((d) => d.id === 'dr-jaganmohanarao');
    expect(drVelaga).toBeDefined();
    expect(drVelaga?.qualification).toContain('MDS');
    expect(drVelaga?.experienceYears).toBeGreaterThanOrEqual(14);

    const drGayathri = DOCTORS.find((d) => d.id === 'dr-kilaru-gayathri');
    expect(drGayathri).toBeDefined();
    expect(drGayathri?.qualification).toContain('BDS');
    expect(drGayathri?.experienceYears).toBeGreaterThanOrEqual(9);
  });

  it('verifies General Consultation + 6 core treatments (total 7 treatments)', () => {
    expect(TREATMENTS).toHaveLength(7);
    expect(TREATMENTS[0].id).toBe('consultation');
    expect(TREATMENTS[0].name).toContain('General Consultation');

    const treatmentIds = TREATMENTS.map((t) => t.id);
    expect(treatmentIds).toContain('rct');
    expect(treatmentIds).toContain('braces');
    expect(treatmentIds).toContain('crowns-bridges');
    expect(treatmentIds).toContain('dental-implants');
    expect(treatmentIds).toContain('wisdom-tooth');
    expect(treatmentIds).toContain('scaling');
  });

  it('verifies standard clinic timings and shifts', () => {
    expect(CLINIC_TIMINGS.weekdayMorning).toBe('09:00 AM – 02:00 PM');
    expect(CLINIC_TIMINGS.weekdayEvening).toBe('05:00 PM – 08:00 PM');
    expect(CLINIC_TIMINGS.sundayMorning).toBe('09:00 AM – 01:00 PM');
    expect(CLINIC_TIMINGS.sundayEvening).toBe('CLOSED');
  });

  it('generateClientICS produces valid RFC 5545 iCalendar content', () => {
    const ics = generateClientICS({
      id: 'app_123',
      op_token: 'VDC-2026-101',
      patient_id: 'pat_1',
      patient_name: 'Suresh Kumar',
      mobile: '+919550954235',
      age: 38,
      gender: 'Male',
      email: 'suresh@gmail.com',
      doctor_id: 'dr-jaganmohanarao',
      doctor_name: 'Dr. Jaganmohanarao Velaga',
      treatment_id: 'rct',
      treatment_name: 'Root Canal Treatment',
      appointment_date: '2026-12-05',
      appointment_time: '10:30 AM',
      shift: 'morning',
      status: 'booked',
      booking_source: 'online',
      is_custom_timing: false,
      is_urgent: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('VDC-VDC-2026-101');
    expect(ics).toContain('Root Canal Treatment');
  });

  it('verifies doctor booking names use Gayathri and Jaganmohanarao', () => {
    const drVelaga = DOCTORS.find((d) => d.id === 'dr-jaganmohanarao');
    const drGayathri = DOCTORS.find((d) => d.id === 'dr-kilaru-gayathri');
    expect(drVelaga?.bookingName).toBe('Jaganmohanarao');
    expect(drGayathri?.bookingName).toBe('Gayathri');
  });

  it('sanitizeIndianMobileInput strips letters a-z and non-digits strictly', () => {
    expect(sanitizeIndianMobileInput('abc9848xyz012345!')).toBe('9848012345');
    expect(sanitizeIndianMobileInput('+91 95509-54235')).toBe('9550954235');
    expect(sanitizeIndianMobileInput('98765432101234')).toBe('9876543210');
  });

  it('toIsoDateKey and formatBookingDate normalize locale and DB timestamps cleanly', () => {
    expect(toIsoDateKey('Thu, 03 Dec 2026')).toBe('2026-12-03');
    expect(toIsoDateKey('2026-12-10')).toBe('2026-12-10');
    const formatted = formatBookingDate('2026-12-03 10:30:00');
    expect(formatted).toContain('2026');
    expect(formatted).toContain('Dec');
  });
});
