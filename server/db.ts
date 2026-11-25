import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const APPOINTMENTS_FILE = path.join(DATA_DIR, 'appointments.json');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const BLOCKED_SLOTS_FILE = path.join(DATA_DIR, 'blocked_slots.json');
const AUDIT_LOGS_FILE = path.join(DATA_DIR, 'audit_logs.json');

// Ensure directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export interface AppointmentRecord {
  id: string;
  op_token: string;
  patient_name: string;
  patient_phone: string;
  patient_email?: string;
  age: number;
  gender: string;
  doctor_id: string;
  doctor_name: string;
  treatment_id: string;
  treatment_name: string;
  appointment_date: string;
  appointment_time: string;
  shift: 'morning' | 'evening';
  chief_complaint?: string;
  booking_source: 'online' | 'walk_in';
  booking_status: 'pending_approval' | 'booked' | 'checked_in' | 'waiting_lounge' | 'in_dental_chair' | 'completed' | 'cancelled' | 'rejected';
  custom_request: boolean;
  urgent_request: boolean;
  operatory_chair: string;
  notes?: string;
  email_sent: boolean;
  email_recipient?: string;
  created_at: string;
  updated_at: string;
}

export interface BlockedSlotRecord {
  id: string;
  date: string;
  doctor_id: string;
  slot_time: string;
  reason: string;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  details: string;
}

interface AdminStore {
  email: string;
  salt: string;
  password_hash: string;
  sessions: { [token: string]: { email: string; expires_at: number } };
}

// Password hashing helper
function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

// Initialize Admin
function initAdminStore(): AdminStore {
  if (fs.existsSync(ADMIN_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf-8'));
    } catch {
      // Fall through to re-init
    }
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const initialPassword = 'VijayDental@2026';
  const password_hash = hashPassword(initialPassword, salt);

  const initialStore: AdminStore = {
    email: 'vijaydental2026@gmail.com',
    salt,
    password_hash,
    sessions: {},
  };

  fs.writeFileSync(ADMIN_FILE, JSON.stringify(initialStore, null, 2), 'utf-8');
  return initialStore;
}

// Read / Write helpers
function readJSON<T>(filePath: string, defaultVal: T): T {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultVal, null, 2), 'utf-8');
    return defaultVal;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return defaultVal;
  }
}

function writeJSON<T>(filePath: string, data: T): void {
  const tempPath = `${filePath}.tmp.${Date.now()}`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, filePath);
}

// Initial default appointments
function initAppointments(): AppointmentRecord[] {
  const existing = readJSON<AppointmentRecord[]>(APPOINTMENTS_FILE, []);
  if (existing.length > 0) return existing;

  const currentYear = new Date().getFullYear();
  const sampleData: AppointmentRecord[] = [
    {
      id: 'app-seed-1',
      op_token: `VDC-${currentYear}-101`,
      patient_name: 'Venkata Rao K.',
      patient_phone: '+91 95509 54235',
      patient_email: 'patient1@gmail.com',
      age: 48,
      gender: 'Male',
      doctor_id: 'dr-jaganmohanarao',
      doctor_name: 'Dr. Jaganmohanarao Velaga',
      treatment_id: 'rct',
      treatment_name: 'Root Canal Treatment',
      appointment_date: 'Mon, 24 Nov',
      appointment_time: '10:00 AM',
      shift: 'morning',
      chief_complaint: 'Severe throbbing molar pain on lower left jaw',
      booking_source: 'online',
      booking_status: 'in_dental_chair',
      custom_request: false,
      urgent_request: false,
      operatory_chair: 'Dental Chair 1 (Operatory A)',
      email_sent: true,
      email_recipient: 'vijaydental2026@gmail.com',
      created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'app-seed-2',
      op_token: `VDC-${currentYear}-102`,
      patient_name: 'Ananya Sharma',
      patient_phone: '+91 98480 22334',
      age: 22,
      gender: 'Female',
      doctor_id: 'dr-kilaru-gayathri',
      doctor_name: 'Dr. Kilaru Gayathri',
      treatment_id: 'braces',
      treatment_name: 'Orthodontic Braces',
      appointment_date: 'Mon, 24 Nov',
      appointment_time: '10:30 AM',
      shift: 'morning',
      chief_complaint: 'Routine bracket wire adjustment and bite evaluation',
      booking_source: 'online',
      booking_status: 'waiting_lounge',
      custom_request: false,
      urgent_request: false,
      operatory_chair: 'Orthodontic Suite 2',
      email_sent: true,
      email_recipient: 'vijaydental2026@gmail.com',
      created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'app-seed-3',
      op_token: `VDC-${currentYear}-103`,
      patient_name: 'Suresh Kumar P.',
      patient_phone: '+91 94401 55667',
      age: 55,
      gender: 'Male',
      doctor_id: 'dr-jaganmohanarao',
      doctor_name: 'Dr. Jaganmohanarao Velaga',
      treatment_id: 'implants',
      treatment_name: 'Dental Implants',
      appointment_date: 'Mon, 24 Nov',
      appointment_time: '11:30 AM',
      shift: 'morning',
      chief_complaint: 'Titanium implant review & bone osteointegration check',
      booking_source: 'online',
      booking_status: 'booked',
      custom_request: false,
      urgent_request: false,
      operatory_chair: 'Surgical Suite 3',
      email_sent: true,
      email_recipient: 'vijaydental2026@gmail.com',
      created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'app-seed-4',
      op_token: `VDC-${currentYear}-104`,
      patient_name: 'Lakshmi Devi M.',
      patient_phone: '+91 91778 33445',
      age: 62,
      gender: 'Female',
      doctor_id: 'dr-kilaru-gayathri',
      doctor_name: 'Dr. Kilaru Gayathri',
      treatment_id: 'crowns_bridges',
      treatment_name: 'Crowns and Bridges',
      appointment_date: 'Mon, 24 Nov',
      appointment_time: '09:00 AM',
      shift: 'morning',
      chief_complaint: 'Zirconia bridge permanent cementation completed',
      booking_source: 'walk_in',
      booking_status: 'completed',
      custom_request: false,
      urgent_request: false,
      operatory_chair: 'Dental Chair 1 (Operatory A)',
      email_sent: true,
      email_recipient: 'vijaydental2026@gmail.com',
      created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'app-seed-5',
      op_token: `VDC-${currentYear}-105`,
      patient_name: 'K. Ramesh Reddy',
      patient_phone: '+91 98850 11223',
      age: 34,
      gender: 'Male',
      doctor_id: 'dr-jaganmohanarao',
      doctor_name: 'Dr. Jaganmohanarao Velaga',
      treatment_id: 'consultation',
      treatment_name: 'General Consultation',
      appointment_date: 'Tue, 25 Nov',
      appointment_time: '06:15 PM',
      shift: 'evening',
      chief_complaint: 'Requesting urgent slot after work for acute tooth sensitivity',
      booking_source: 'online',
      booking_status: 'pending_approval',
      custom_request: true,
      urgent_request: true,
      operatory_chair: 'Unassigned',
      notes: 'Custom time requested: 06:15 PM (Urgent review needed)',
      email_sent: true,
      email_recipient: 'vijaydental2026@gmail.com',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  ];

  writeJSON(APPOINTMENTS_FILE, sampleData);
  return sampleData;
}

// Initialise DB stores on load
initAdminStore();
initAppointments();

// Generate unique sequential OP Token
export function generateOPToken(): string {
  const currentYear = new Date().getFullYear();
  const appointments = readJSON<AppointmentRecord[]>(APPOINTMENTS_FILE, []);
  
  // Find highest token index for current year
  let maxSeq = 100;
  const yearPrefix = `VDC-${currentYear}-`;
  for (const app of appointments) {
    if (app.op_token && app.op_token.startsWith(yearPrefix)) {
      const numPart = parseInt(app.op_token.replace(yearPrefix, ''), 10);
      if (!isNaN(numPart) && numPart > maxSeq) {
        maxSeq = numPart;
      }
    }
  }

  const nextSeq = maxSeq + 1;
  return `VDC-${currentYear}-${nextSeq.toString().padStart(3, '0')}`;
}

// Audit logger
export function logAudit(action: string, user: string, details: string): void {
  const logs = readJSON<AuditLogRecord[]>(AUDIT_LOGS_FILE, []);
  logs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    action,
    user,
    details,
  });
  // Keep last 500 audit logs
  writeJSON(AUDIT_LOGS_FILE, logs.slice(0, 500));
}

// ----------------- DB OPERATIONS -----------------

export function getAppointments(filters?: {
  doctor_id?: string;
  status?: string;
  search?: string;
  date?: string;
}): AppointmentRecord[] {
  let list = readJSON<AppointmentRecord[]>(APPOINTMENTS_FILE, []);
  if (!filters) return list;

  if (filters.doctor_id && filters.doctor_id !== 'all') {
    list = list.filter(a => a.doctor_id === filters.doctor_id);
  }

  if (filters.status && filters.status !== 'all') {
    list = list.filter(a => a.booking_status === filters.status);
  }

  if (filters.date && filters.date !== 'all') {
    list = list.filter(a => a.appointment_date.toLowerCase().includes(filters.date!.toLowerCase()));
  }

  if (filters.search && filters.search.trim()) {
    const q = filters.search.toLowerCase().trim();
    list = list.filter(a => 
      a.patient_name.toLowerCase().includes(q) ||
      a.op_token.toLowerCase().includes(q) ||
      a.patient_phone.replace(/\D/g, '').includes(q.replace(/\D/g, '')) ||
      a.treatment_name.toLowerCase().includes(q)
    );
  }

  return list;
}

export function getAppointmentsByPhone(rawPhone: string): AppointmentRecord[] {
  const clean = rawPhone.replace(/\D/g, '').slice(-10);
  if (!clean || clean.length < 10) return [];
  const list = readJSON<AppointmentRecord[]>(APPOINTMENTS_FILE, []);
  return list.filter(a => a.patient_phone.replace(/\D/g, '').endsWith(clean));
}

export function getAppointmentById(id: string): AppointmentRecord | undefined {
  const list = readJSON<AppointmentRecord[]>(APPOINTMENTS_FILE, []);
  return list.find(a => a.id === id || a.op_token === id);
}

// Transactional booking creation
export function createAppointment(data: Omit<AppointmentRecord, 'id' | 'op_token' | 'created_at' | 'updated_at'>): {
  success: boolean;
  appointment?: AppointmentRecord;
  error?: string;
} {
  const appointments = readJSON<AppointmentRecord[]>(APPOINTMENTS_FILE, []);

  // Server-side transactional conflict check: prevent double booking the same doctor and slot
  if (!data.custom_request && data.booking_status === 'booked' && data.doctor_id !== 'first-available') {
    const conflict = appointments.find(
      a => 
        a.doctor_id === data.doctor_id &&
        a.appointment_date === data.appointment_date &&
        a.appointment_time === data.appointment_time &&
        a.booking_status !== 'cancelled' &&
        a.booking_status !== 'rejected'
    );

    if (conflict) {
      return {
        success: false,
        error: `Slot ${data.appointment_time} on ${data.appointment_date} with ${data.doctor_name} is already reserved. Please select another time or doctor.`
      };
    }
  }

  const op_token = generateOPToken();
  const newRecord: AppointmentRecord = {
    ...data,
    id: `app-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    op_token,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  appointments.unshift(newRecord);
  writeJSON(APPOINTMENTS_FILE, appointments);

  logAudit(
    data.booking_source === 'walk_in' ? 'WALK_IN_CREATED' : 'APPOINTMENT_BOOKED',
    data.patient_name,
    `OP Token #${op_token} booked for ${data.treatment_name} with ${data.doctor_name} on ${data.appointment_date} @ ${data.appointment_time} (${newRecord.booking_status})`
  );

  return { success: true, appointment: newRecord };
}

// Update appointment
export function updateAppointment(id: string, updates: Partial<AppointmentRecord>, actor = 'Admin'): AppointmentRecord | null {
  const appointments = readJSON<AppointmentRecord[]>(APPOINTMENTS_FILE, []);
  const idx = appointments.findIndex(a => a.id === id || a.op_token === id);
  if (idx === -1) return null;

  const current = appointments[idx];
  const updated: AppointmentRecord = {
    ...current,
    ...updates,
    updated_at: new Date().toISOString(),
  };

  appointments[idx] = updated;
  writeJSON(APPOINTMENTS_FILE, appointments);

  logAudit(
    'APPOINTMENT_UPDATED',
    actor,
    `OP #${updated.op_token} status changed to ${updated.booking_status} (Chair: ${updated.operatory_chair})`
  );

  return updated;
}

// Admin KPIs
export function getAdminKPIs() {
  const appointments = readJSON<AppointmentRecord[]>(APPOINTMENTS_FILE, []);
  const todayStr = 'Mon, 24 Nov'; // Current clinical date anchor

  const todayAppointments = appointments.filter(a => a.appointment_date.includes(todayStr) || a.appointment_date.toLowerCase().includes('today'));
  const waitingLounge = appointments.filter(a => a.booking_status === 'waiting_lounge' || a.booking_status === 'checked_in');
  const inDentalChair = appointments.filter(a => a.booking_status === 'in_dental_chair');
  const completed = appointments.filter(a => a.booking_status === 'completed');
  const pendingRequests = appointments.filter(a => a.booking_status === 'pending_approval' || a.custom_request);
  const totalUpcoming = appointments.filter(a => a.booking_status === 'booked' || a.booking_status === 'pending_approval');

  return {
    todayTotal: todayAppointments.length,
    totalUpcoming: totalUpcoming.length,
    waitingLounge: waitingLounge.length,
    inDentalChair: inDentalChair.length,
    completed: completed.length,
    pendingRequests: pendingRequests.length,
    totalRecords: appointments.length,
  };
}

// Blocked slots management
export function getBlockedSlots(date?: string, doctor_id?: string): BlockedSlotRecord[] {
  let list = readJSON<BlockedSlotRecord[]>(BLOCKED_SLOTS_FILE, []);
  if (date) list = list.filter(b => b.date === date);
  if (doctor_id && doctor_id !== 'all') list = list.filter(b => b.doctor_id === doctor_id);
  return list;
}

export function blockSlot(date: string, doctor_id: string, slot_time: string, reason: string): BlockedSlotRecord {
  const list = readJSON<BlockedSlotRecord[]>(BLOCKED_SLOTS_FILE, []);
  const newBlocked: BlockedSlotRecord = {
    id: `block-${Date.now()}`,
    date,
    doctor_id,
    slot_time,
    reason: reason || 'Clinic Holiday / Doctor Unavailable',
    created_at: new Date().toISOString(),
  };
  list.push(newBlocked);
  writeJSON(BLOCKED_SLOTS_FILE, list);
  logAudit('SLOT_BLOCKED', 'Admin', `Blocked ${slot_time} on ${date} for ${doctor_id} (${reason})`);
  return newBlocked;
}

// Admin Authentication & Session Management
export function authenticateAdmin(email: string, password: string): { success: boolean; token?: string; error?: string } {
  const store = initAdminStore();

  if (email.trim().toLowerCase() !== store.email.toLowerCase()) {
    logAudit('LOGIN_FAILED', email, 'Unknown administrator email address');
    return { success: false, error: 'Invalid administrator email or password.' };
  }

  const computedHash = hashPassword(password, store.salt);
  if (computedHash !== store.password_hash) {
    logAudit('LOGIN_FAILED', email, 'Incorrect password attempt');
    return { success: false, error: 'Invalid administrator email or password.' };
  }

  // Generate secure session token
  const token = `vdsess_${crypto.randomBytes(32).toString('hex')}`;
  const expires_at = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

  store.sessions[token] = {
    email: store.email,
    expires_at,
  };

  // Clean expired sessions
  for (const [sToken, session] of Object.entries(store.sessions)) {
    if (session.expires_at < Date.now()) {
      delete store.sessions[sToken];
    }
  }

  fs.writeFileSync(ADMIN_FILE, JSON.stringify(store, null, 2), 'utf-8');
  logAudit('LOGIN_SUCCESS', store.email, 'Administrator logged in successfully');

  return { success: true, token };
}

export function validateSession(token: string): boolean {
  if (!token) return false;
  const store = initAdminStore();
  const session = store.sessions[token];
  if (!session) return false;
  if (session.expires_at < Date.now()) {
    delete store.sessions[token];
    fs.writeFileSync(ADMIN_FILE, JSON.stringify(store, null, 2), 'utf-8');
    return false;
  }
  return true;
}

export function destroySession(token: string): void {
  if (!token) return;
  const store = initAdminStore();
  if (store.sessions[token]) {
    delete store.sessions[token];
    fs.writeFileSync(ADMIN_FILE, JSON.stringify(store, null, 2), 'utf-8');
    logAudit('LOGOUT', store.email, 'Admin logged out');
  }
}

// CSV Export generator
export function exportAppointmentsCSV(): string {
  const list = readJSON<AppointmentRecord[]>(APPOINTMENTS_FILE, []);
  const headers = [
    'OP Token',
    'Patient Name',
    'Phone',
    'Email',
    'Age',
    'Gender',
    'Doctor',
    'Treatment',
    'Date',
    'Time',
    'Shift',
    'Status',
    'Chair',
    'Booking Source',
    'Custom/Urgent Request',
    'Chief Complaint',
    'Created At'
  ];

  const escapeCSV = (val: any) => {
    if (val === undefined || val === null) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = list.map(a => [
    escapeCSV(a.op_token),
    escapeCSV(a.patient_name),
    escapeCSV(a.patient_phone),
    escapeCSV(a.patient_email || 'N/A'),
    escapeCSV(a.age),
    escapeCSV(a.gender),
    escapeCSV(a.doctor_name),
    escapeCSV(a.treatment_name),
    escapeCSV(a.appointment_date),
    escapeCSV(a.appointment_time),
    escapeCSV(a.shift),
    escapeCSV(a.booking_status),
    escapeCSV(a.operatory_chair),
    escapeCSV(a.booking_source),
    escapeCSV(a.custom_request ? 'Yes' : 'No'),
    escapeCSV(a.chief_complaint || 'None'),
    escapeCSV(a.created_at)
  ].join(','));

  return [headers.join(','), ...rows].join('\r\n');
}
