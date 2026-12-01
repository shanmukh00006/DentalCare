import { Appointment, AvailableSlot, AdminStats, AdminUser, BookingFormData } from '../types';

const API_BASE = '/api';

/**
 * Helper to execute JSON requests
 */
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Attach stored bearer token for serverless resilience
  const authToken = typeof window !== 'undefined' ? localStorage.getItem('vdc_auth_token') : null;
  if (authToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  // Include credentials for HttpOnly session cookie
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    const errorMsg = data.error || `HTTP ${response.status}: Failed to process request`;
    const err: any = new Error(errorMsg);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data as T;
}

// ---------------- PUBLIC CLINIC APIS ----------------

export async function bookAppointment(formData: BookingFormData): Promise<{
  success: boolean;
  message: string;
  appointment: Appointment;
}> {
  return request('/appointments', {
    method: 'POST',
    body: JSON.stringify({
      ...formData,
      age: Number(formData.age),
      appointment_time: formData.is_custom_timing && formData.custom_time_input
        ? formData.custom_time_input
        : formData.appointment_time,
    }),
  });
}

export async function fetchAvailableSlots(doctorId: string, date: string, dayOfWeek: number): Promise<AvailableSlot[]> {
  const query = new URLSearchParams({
    doctor_id: doctorId,
    date,
    day_of_week: String(dayOfWeek),
  });
  const res = await request<{ success: boolean; slots: AvailableSlot[] }>(`/appointments/slots?${query}`);
  return res.slots || [];
}

export async function fetchAppointmentByToken(token: string): Promise<Appointment> {
  const res = await request<{ success: boolean; appointment: Appointment }>(`/appointments/${token}`);
  return res.appointment;
}

export function getPDFDownloadUrl(token: string, key?: string, mobile?: string): string {
  const params = new URLSearchParams();
  if (key) params.set('key', key);
  if (mobile) params.set('mobile', mobile);
  const query = params.toString();
  return `${API_BASE}/appointments/${encodeURIComponent(token)}/pdf${query ? `?${query}` : ''}`;
}

/**
 * Generate standard RFC 5545 .ics content in the client
 */
export function generateClientICS(appointment: Appointment): string {
  const d = new Date(appointment.appointment_date);
  const baseDate = isNaN(d.getTime()) ? new Date() : d;

  const match = (appointment.appointment_time || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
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
  const endDate = new Date(startDate.getTime() + 30 * 60 * 1000);

  const formatUTC = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const uid = `VDC-${appointment.op_token.replace(/\s+/g, '')}@vijaysdentalcare.com`;
  const summary = `Dental Consultation: ${appointment.treatment_name} — Vijay's Dental Care`;
  const description = [
    `Outpatient Appointment #${appointment.op_token}`,
    `Specialist: ${appointment.doctor_name}`,
    `Procedure: ${appointment.treatment_name}`,
    `Time: ${appointment.appointment_time}`,
    `Clinic: Vijay's Dental Care, Addanki, AP`,
    `Helpline: +91 95509 54235`,
    `Please arrive 10 minutes prior to your slot.`,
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
    `DTSTAMP:${formatUTC(new Date())}`,
    `DTSTART:${formatUTC(startDate)}`,
    `DTEND:${formatUTC(endDate)}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/**
 * Trigger client-side download of the appointment calendar (.ics) file
 */
export function downloadICSFile(appointment: Appointment): void {
  const ics = generateClientICS(appointment);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `VijayDental-Appointment-${appointment.op_token}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function submitContactForm(data: {
  name: string;
  mobile: string;
  email?: string;
  message: string;
  website_url_hp?: string;
}): Promise<{ success: boolean; message: string }> {
  return request('/contact', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ---------------- ADMIN COMMAND APIS ----------------

export async function loginAdmin(email: string, password: string): Promise<{
  success: boolean;
  token: string;
  user: AdminUser;
}> {
  const res = await request<{ success: boolean; token: string; user: AdminUser }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (res.token && typeof window !== 'undefined') {
    localStorage.setItem('vdc_auth_token', res.token);
  }
  return res;
}

export async function logoutAdmin(): Promise<{ success: boolean }> {
  try {
    return await request('/auth/logout', { method: 'POST' });
  } finally {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('vdc_auth_token');
    }
  }
}

export async function checkAdminSession(): Promise<{
  success: boolean;
  authenticated: boolean;
  user: AdminUser;
}> {
  return request('/auth/session');
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  return request('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({
      current_password: currentPassword,
      new_password: newPassword,
    }),
  });
}

export async function fetchAdminAppointments(filters: {
  search?: string;
  status?: string;
  doctor_id?: string;
  date?: string;
  is_custom?: boolean;
} = {}): Promise<{ count: number; appointments: Appointment[] }> {
  const query = new URLSearchParams();
  if (filters.search) query.set('search', filters.search);
  if (filters.status) query.set('status', filters.status);
  if (filters.doctor_id) query.set('doctor_id', filters.doctor_id);
  if (filters.date) query.set('date', filters.date);
  if (filters.is_custom) query.set('is_custom', 'true');

  return request(`/admin/appointments?${query.toString()}`);
}

export async function fetchAdminKPIStats(): Promise<AdminStats> {
  const res = await request<{ success: boolean; stats: AdminStats }>('/admin/stats');
  return res.stats;
}

export async function updateAppointmentStatus(
  id: string,
  status: string,
  chair?: string,
  notes?: string
): Promise<{ success: boolean; appointment: Appointment }> {
  return request(`/admin/appointments/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, operatory_chair: chair, notes }),
  });
}

export async function createWalkInAppointment(data: any): Promise<{
  success: boolean;
  appointment: Appointment;
}> {
  return request('/admin/walkin', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function approveCustomRequest(
  id: string,
  data: {
    appointment_date: string;
    appointment_time: string;
    shift: 'morning' | 'evening';
    operatory_chair?: string;
    doctor_id?: string;
    notes?: string;
  }
): Promise<{ success: boolean; appointment: Appointment }> {
  return request(`/admin/appointments/${id}/approve`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function rejectCustomRequest(
  id: string,
  notes?: string
): Promise<{ success: boolean; appointment: Appointment }> {
  return request(`/admin/appointments/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ notes }),
  });
}

export function getCSVExportUrl(): string {
  return `${API_BASE}/admin/export-csv`;
}

export async function downloadAdminCSV(): Promise<void> {
  const headers = new Headers();
  const authToken = typeof window !== 'undefined' ? localStorage.getItem('vdc_auth_token') : null;
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  const response = await fetch(`${API_BASE}/admin/export-csv`, {
    method: 'GET',
    headers,
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: Failed to export appointments CSV`);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  a.href = url;
  a.download = `VDC_Appointments_${dateStr}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
