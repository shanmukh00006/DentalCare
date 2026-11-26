export interface Appointment {
  id: string;
  op_token: string;
  patient_id: string;
  patient_name: string;
  mobile: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  email: string;
  doctor_id: string;
  doctor_name: string;
  treatment_id: string;
  treatment_name: string;
  appointment_date: string;
  appointment_time: string;
  shift: 'morning' | 'evening';
  status: 'pending_approval' | 'booked' | 'checked_in' | 'waiting_lounge' | 'in_chair' | 'completed' | 'cancelled' | 'rejected' | 'no_show';
  booking_source: 'online' | 'walk_in' | 'admin';
  is_custom_timing: boolean;
  is_urgent: boolean;
  operatory_chair?: string;
  chief_complaint?: string;
  notes?: string;
  access_key?: string;
  created_at: string;
  updated_at: string;
}

export interface AvailableSlot {
  shift: 'morning' | 'evening';
  time: string;
  available: boolean;
}

export interface AdminStats {
  todayTotal: number;
  totalUpcoming: number;
  waitingLounge: number;
  inDentalChair: number;
  completed: number;
  pendingRequests: number;
  totalRecords: number;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin' | 'staff';
  must_change_password: boolean;
}

export interface BookingFormData {
  patient_name: string;
  mobile: string;
  age: number | '';
  gender: 'Male' | 'Female' | 'Other';
  email: string;
  doctor_id: string;
  treatment_id: string;
  appointment_date: string;
  appointment_time: string;
  shift: 'morning' | 'evening';
  is_custom_timing: boolean;
  custom_time_input?: string;
  is_urgent: boolean;
  chief_complaint?: string;
  consent_privacy: boolean;
}
