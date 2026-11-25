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

export function getPDFDownloadUrl(token: string): string {
  return `${API_BASE}/appointments/${encodeURIComponent(token)}/pdf`;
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

// ---------------- PATIENT PORTAL APIS ----------------

export async function fetchPatientAppointments(mobile: string, opToken?: string): Promise<Appointment[]> {
  const res = await request<{ success: boolean; appointments: Appointment[] }>('/patient/appointments', {
    method: 'POST',
    body: JSON.stringify({ mobile, op_token: opToken }),
  });
  return res.appointments || [];
}

export async function fetchVerificationStatus(): Promise<{
  smsAvailable: boolean;
  alternativeAvailable: boolean;
  message: string;
}> {
  return request('/patient/status');
}

// ---------------- ADMIN COMMAND APIS ----------------

export async function loginAdmin(email: string, password: string): Promise<{
  success: boolean;
  token: string;
  user: AdminUser;
}> {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function logoutAdmin(): Promise<{ success: boolean }> {
  return request('/auth/logout', { method: 'POST' });
}

export async function checkAdminSession(): Promise<{
  success: boolean;
  authenticated: boolean;
  user: AdminUser;
}> {
  return request('/auth/session');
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
