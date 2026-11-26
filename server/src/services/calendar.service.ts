export interface CalendarAppointmentInput {
  op_token: string;
  patient_name: string;
  doctor_name: string;
  treatment_name: string;
  appointment_date: string; // e.g. "2026-11-28" or "Fri, 28 Nov 2026"
  appointment_time: string; // e.g. "10:00 AM" or "05:30 PM"
}

/**
 * Format a Date object to iCalendar UTC timestamp format (YYYYMMDDTHHMMSSZ)
 */
function toICalTimestamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/**
 * Parse appointment date and time into a Date object
 */
export function parseAppointmentDateTime(dateStr: string, timeStr: string): { start: Date; end: Date } {
  const d = new Date(dateStr);
  const baseDate = isNaN(d.getTime()) ? new Date() : d;

  // Parse time: "10:30 AM" or "05:15 PM"
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  let hours = 10;
  let minutes = 0;

  if (match) {
    hours = parseInt(match[1], 10);
    minutes = parseInt(match[2], 10);
    const meridiem = (match[3] || '').toUpperCase();
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
  }

  const startDate = new Date(baseDate);
  startDate.setHours(hours, minutes, 0, 0);

  // Default appointment duration is 30 minutes
  const endDate = new Date(startDate.getTime() + 30 * 60 * 1000);

  return { start: startDate, end: endDate };
}

/**
 * Generate standard RFC 5545 iCalendar (.ics) string
 */
export function generateICS(appointment: CalendarAppointmentInput): string {
  const { start, end } = parseAppointmentDateTime(appointment.appointment_date, appointment.appointment_time);
  const now = new Date();

  const dtStamp = toICalTimestamp(now);
  const dtStart = toICalTimestamp(start);
  const dtEnd = toICalTimestamp(end);

  const uid = `VDC-${appointment.op_token.replace(/\s+/g, '')}@vijaysdentalcare.com`;
  const summary = `Dental Consultation: ${appointment.treatment_name} — Vijay's Dental Care`;
  const description = [
    `Outpatient Appointment #${appointment.op_token}`,
    `Patient: ${appointment.patient_name}`,
    `Specialist: ${appointment.doctor_name}`,
    `Procedure: ${appointment.treatment_name}`,
    `Time: ${appointment.appointment_time}`,
    `Clinic: Vijay's Dental Care, Addanki, AP`,
    `Emergency Helpline: +91 95509 54235`,
    `Please arrive 10 minutes prior to your scheduled time slot.`,
  ].join('\\n');

  const location = "Vijay's Dental Care, Bunglow Road, Opposite Sri Chaitanya School, NSP Colony, Addanki, Andhra Pradesh 523201";

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vijay Dental Care//Appointment Desk//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'STATUS:CONFIRMED',
    'ORGANIZER;CN="Vijay\'s Dental Care":mailto:drjaganmohanvelaga@gmail.com',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Reminder: Your dental appointment is in 2 hours',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
