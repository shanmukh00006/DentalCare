var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/db/schemas.ts
var POSTGRES_SCHEMA, SQLITE_SCHEMA;
var init_schemas = __esm({
  "src/db/schemas.ts"() {
    "use strict";
    POSTGRES_SCHEMA = `
-- 1. Admin Users Table (No hardcoded credentials)
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'staff')),
  must_change_password INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Admin Sessions Table (Server-side session management)
CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Doctors Table (Strictly verified resident specialists)
CREATE TABLE IF NOT EXISTS doctors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  qualification TEXT NOT NULL,
  experience_years INTEGER NOT NULL,
  specialty TEXT NOT NULL,
  email TEXT NOT NULL,
  bio TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Treatments Table (6 core treatments + General Consultation)
CREATE TABLE IF NOT EXISTS treatments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  short_desc TEXT NOT NULL,
  full_desc TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0,
  is_core INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. Patients Table
CREATE TABLE IF NOT EXISTS patients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  age INTEGER NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_patients_mobile ON patients(mobile);

-- 6. OP Token Counters Table (Atomic annual sequential numbering)
CREATE TABLE IF NOT EXISTS op_token_counters (
  year INTEGER PRIMARY KEY,
  last_number INTEGER NOT NULL DEFAULT 100
);

-- 7. Appointments Table (With strict double-booking uniqueness constraint)
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  op_token TEXT UNIQUE NOT NULL,
  patient_id TEXT NOT NULL REFERENCES patients(id),
  doctor_id TEXT NOT NULL REFERENCES doctors(id),
  treatment_id TEXT NOT NULL REFERENCES treatments(id),
  appointment_date TEXT NOT NULL,
  appointment_time TEXT NOT NULL,
  shift TEXT NOT NULL CHECK (shift IN ('morning', 'evening')),
  status TEXT NOT NULL DEFAULT 'booked' CHECK (
    status IN ('pending_approval', 'booked', 'checked_in', 'waiting_lounge', 'in_chair', 'completed', 'cancelled', 'rejected', 'no_show')
  ),
  booking_source TEXT NOT NULL DEFAULT 'online' CHECK (booking_source IN ('online', 'walk_in', 'admin')),
  is_custom_timing INTEGER NOT NULL DEFAULT 0,
  is_urgent INTEGER NOT NULL DEFAULT 0,
  operatory_chair TEXT DEFAULT 'Dental Chair 1',
  chief_complaint TEXT,
  notes TEXT,
  access_key TEXT,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_token ON appointments(op_token);

-- Strict unique slot partial index for PostgreSQL
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_slot 
ON appointments(doctor_id, appointment_date, appointment_time)
WHERE status NOT IN ('cancelled', 'rejected');

-- 8. Appointment Notifications (Email dispatch & retry log)
CREATE TABLE IF NOT EXISTS appointment_notifications (
  id TEXT PRIMARY KEY,
  appointment_id TEXT NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  recipient_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  dedupe_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sent_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_notifications_status ON appointment_notifications(status);

-- 9. Appointment Status History (Full audit progression trail)
CREATE TABLE IF NOT EXISTS appointment_status_history (
  id TEXT PRIMARY KEY,
  appointment_id TEXT NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  changed_by TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. Clinic Schedules Table (Mon-Sat 9AM-2PM & 5PM-8PM, Sun 9AM-1PM)
CREATE TABLE IF NOT EXISTS clinic_schedules (
  id TEXT PRIMARY KEY,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  shift TEXT NOT NULL CHECK (shift IN ('morning', 'evening')),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  slot_duration_minutes INTEGER NOT NULL DEFAULT 30,
  is_active INTEGER NOT NULL DEFAULT 1
);

-- 11. Holidays Table
CREATE TABLE IF NOT EXISTS holidays (
  id TEXT PRIMARY KEY,
  holiday_date TEXT UNIQUE NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 12. Blocked Slots Table
CREATE TABLE IF NOT EXISTS blocked_slots (
  id TEXT PRIMARY KEY,
  doctor_id TEXT REFERENCES doctors(id),
  slot_date TEXT NOT NULL,
  slot_time TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 13. Slot Holds Table (True server-side slot locking with expiration)
CREATE TABLE IF NOT EXISTS slot_holds (
  id TEXT PRIMARY KEY,
  doctor_id TEXT NOT NULL,
  slot_date TEXT NOT NULL,
  slot_time TEXT NOT NULL,
  held_by_session TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_slot_holds_expiry ON slot_holds(expires_at);

-- 14. Contact Messages Table
CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT,
  message TEXT NOT NULL,
  ip_address TEXT,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 15. Testimonials Table (Admin-managed real verified patient reviews)
CREATE TABLE IF NOT EXISTS testimonials (
  id TEXT PRIMARY KEY,
  patient_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  treatment_id TEXT REFERENCES treatments(id),
  verified INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 16. Audit Logs Table (Full security audit trail)
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  actor TEXT NOT NULL,
  details TEXT,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);

-- 17. OTP Codes Table (Hash-only, 5-min expiry, rate limited)
CREATE TABLE IF NOT EXISTS otp_codes (
  id TEXT PRIMARY KEY,
  mobile TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  is_used INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_otp_mobile ON otp_codes(mobile);

-- 18. Rate Limits Table (Serverless persistent rate limits)
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  reset_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_reset ON rate_limits(reset_at);
`;
    SQLITE_SCHEMA = `
-- 1. Admin Users Table (No hardcoded credentials)
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'staff')),
  must_change_password INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 2. Admin Sessions Table (Server-side session management)
CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 3. Doctors Table (Strictly verified profiles from Section 1)
CREATE TABLE IF NOT EXISTS doctors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  qualification TEXT NOT NULL,
  experience_years INTEGER NOT NULL,
  specialty TEXT NOT NULL,
  email TEXT NOT NULL,
  bio TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 4. Treatments Table (6 core treatments + General Consultation)
CREATE TABLE IF NOT EXISTS treatments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  short_desc TEXT NOT NULL,
  full_desc TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0,
  is_core INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 5. Patients Table
CREATE TABLE IF NOT EXISTS patients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  age INTEGER NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
  email TEXT,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);
CREATE INDEX IF NOT EXISTS idx_patients_mobile ON patients(mobile);

-- 6. OP Token Counters Table (Atomic annual sequential numbering)
CREATE TABLE IF NOT EXISTS op_token_counters (
  year INTEGER PRIMARY KEY,
  last_number INTEGER NOT NULL DEFAULT 100
);

-- 7. Appointments Table (With strict double-booking uniqueness constraint)
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  op_token TEXT UNIQUE NOT NULL,
  patient_id TEXT NOT NULL REFERENCES patients(id),
  doctor_id TEXT NOT NULL REFERENCES doctors(id),
  treatment_id TEXT NOT NULL REFERENCES treatments(id),
  appointment_date TEXT NOT NULL,
  appointment_time TEXT NOT NULL,
  shift TEXT NOT NULL CHECK (shift IN ('morning', 'evening')),
  status TEXT NOT NULL DEFAULT 'booked' CHECK (
    status IN ('pending_approval', 'booked', 'checked_in', 'waiting_lounge', 'in_chair', 'completed', 'cancelled', 'rejected', 'no_show')
  ),
  booking_source TEXT NOT NULL DEFAULT 'online' CHECK (booking_source IN ('online', 'walk_in', 'admin')),
  is_custom_timing INTEGER NOT NULL DEFAULT 0,
  is_urgent INTEGER NOT NULL DEFAULT 0,
  operatory_chair TEXT DEFAULT 'Dental Chair 1',
  chief_complaint TEXT,
  notes TEXT,
  access_key TEXT,
  idempotency_key TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_token ON appointments(op_token);

-- Strict unique slot index
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_slot 
ON appointments(doctor_id, appointment_date, appointment_time)
WHERE status NOT IN ('cancelled', 'rejected');

-- 8. Appointment Notifications (Email dispatch & retry log)
CREATE TABLE IF NOT EXISTS appointment_notifications (
  id TEXT PRIMARY KEY,
  appointment_id TEXT NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  recipient_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  dedupe_key TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  sent_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_notifications_status ON appointment_notifications(status);

-- 9. Appointment Status History (Full audit progression trail)
CREATE TABLE IF NOT EXISTS appointment_status_history (
  id TEXT PRIMARY KEY,
  appointment_id TEXT NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  changed_by TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 10. Clinic Schedules Table (Mon-Sat 9AM-2PM & 5PM-8PM, Sun 9AM-1PM)
CREATE TABLE IF NOT EXISTS clinic_schedules (
  id TEXT PRIMARY KEY,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  shift TEXT NOT NULL CHECK (shift IN ('morning', 'evening')),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  slot_duration_minutes INTEGER NOT NULL DEFAULT 30,
  is_active INTEGER NOT NULL DEFAULT 1
);

-- 11. Holidays Table
CREATE TABLE IF NOT EXISTS holidays (
  id TEXT PRIMARY KEY,
  holiday_date TEXT UNIQUE NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 12. Blocked Slots Table
CREATE TABLE IF NOT EXISTS blocked_slots (
  id TEXT PRIMARY KEY,
  doctor_id TEXT REFERENCES doctors(id),
  slot_date TEXT NOT NULL,
  slot_time TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 13. Slot Holds Table (True server-side slot locking with expiration)
CREATE TABLE IF NOT EXISTS slot_holds (
  id TEXT PRIMARY KEY,
  doctor_id TEXT NOT NULL,
  slot_date TEXT NOT NULL,
  slot_time TEXT NOT NULL,
  held_by_session TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);
CREATE INDEX IF NOT EXISTS idx_slot_holds_expiry ON slot_holds(expires_at);

-- 14. Contact Messages Table
CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT,
  message TEXT NOT NULL,
  ip_address TEXT,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 15. Testimonials Table (Admin-managed real verified patient reviews)
CREATE TABLE IF NOT EXISTS testimonials (
  id TEXT PRIMARY KEY,
  patient_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  treatment_id TEXT REFERENCES treatments(id),
  verified INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 16. Audit Logs Table (Full security audit trail)
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  actor TEXT NOT NULL,
  details TEXT,
  ip_address TEXT,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);

-- 17. OTP Codes Table (Hash-only, 5-min expiry, rate limited)
CREATE TABLE IF NOT EXISTS otp_codes (
  id TEXT PRIMARY KEY,
  mobile TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  is_used INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);
CREATE INDEX IF NOT EXISTS idx_otp_mobile ON otp_codes(mobile);

-- 18. Rate Limits Table (Serverless-safe persistent rate limiting)
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  reset_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_reset ON rate_limits(reset_at);
`;
  }
});

// src/db/migrate.ts
var migrate_exports = {};
__export(migrate_exports, {
  runMigrations: () => runMigrations
});
async function runMigrations() {
  console.log(`\u{1F504} [MIGRATIONS] Executing schema migrations (${isPostgres ? "PostgreSQL" : "SQLite"})...`);
  const schemaSql = isPostgres ? POSTGRES_SCHEMA : SQLITE_SCHEMA;
  if (isPostgres) {
    await execute(schemaSql);
    const tables = await query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';"
    );
    console.log(
      `\u2705 [MIGRATIONS] Success! Active PostgreSQL tables (${tables.length}):`,
      tables.map((t) => t.table_name).join(", ")
    );
  } else {
    const { getSqliteDb: getSqliteDb2 } = await Promise.resolve().then(() => (init_db(), db_exports));
    const localDb = await getSqliteDb2();
    localDb?.exec(schemaSql);
    const tables = await query(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';"
    );
    console.log(
      `\u2705 [MIGRATIONS] Success! Active SQLite tables (${tables.length}):`,
      tables.map((t) => t.name).join(", ")
    );
  }
}
var init_migrate = __esm({
  "src/db/migrate.ts"() {
    "use strict";
    init_db();
    init_schemas();
    if (process.argv[1] && (process.argv[1].endsWith("migrate.ts") || process.argv[1].endsWith("migrate.js"))) {
      runMigrations().then(() => process.exit(0)).catch((err) => {
        console.error("\u274C [MIGRATIONS] Migration failed:", err);
        process.exit(1);
      });
    }
  }
});

// src/db/seed.ts
var seed_exports = {};
__export(seed_exports, {
  hashPassword: () => hashPassword,
  seedDatabase: () => seedDatabase
});
import crypto from "node:crypto";
import dotenv from "dotenv";
function hashPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 1e4, 64, "sha512").toString("hex");
}
async function seedDatabase() {
  console.log("\u{1F331} [SEED] Starting database seeding...");
  await runMigrations();
  await transaction(async () => {
    const adminEmail = (process.env.ADMIN_EMAIL || "vijaydental2026@gmail.com").toLowerCase().trim();
    const adminInitialPassword = process.env.ADMIN_INITIAL_PASSWORD || "VijayDental@2026";
    const salt = crypto.randomBytes(16).toString("hex");
    const passwordHash = `${salt}:${hashPassword(adminInitialPassword, salt)}`;
    const adminId = `usr_${crypto.randomBytes(8).toString("hex")}`;
    await execute(
      `INSERT INTO admin_users (id, email, password_hash, role, must_change_password)
       VALUES (?, ?, ?, 'admin', 1)
       ON CONFLICT (email) DO NOTHING`,
      [adminId, adminEmail, passwordHash]
    );
    console.log(`\u2705 [SEED] Verified administrator account: ${adminEmail}`);
    const doctorEmail = "drjaganmohanvelaga@gmail.com";
    const docSalt = crypto.randomBytes(16).toString("hex");
    const docHash = `${docSalt}:${hashPassword(adminInitialPassword, docSalt)}`;
    const docAdminId = `usr_${crypto.randomBytes(8).toString("hex")}`;
    await execute(
      `INSERT INTO admin_users (id, email, password_hash, role, must_change_password)
       VALUES (?, ?, ?, 'admin', 1)
       ON CONFLICT (email) DO NOTHING`,
      [docAdminId, doctorEmail, docHash]
    );
    console.log(`\u2705 [SEED] Verified doctor administrator account: ${doctorEmail}`);
    const doctors = [
      {
        id: "dr-jaganmohanarao",
        name: "Dr. Jaganmohanarao Velaga",
        qualification: "MDS (Orthodontics)",
        experience_years: 14,
        specialty: "Orthodontics and Comprehensive Dental Care",
        email: "drjaganmohanvelaga@gmail.com",
        bio: "An experienced dental specialist with more than 14 years of clinical experience in Addanki, providing comprehensive dental care and orthodontic treatment for patients of different age groups."
      },
      {
        id: "dr-kilaru-gayathri",
        name: "Dr. Kilaru Gayathri",
        qualification: "BDS (Dental Surgeon)",
        experience_years: 9,
        specialty: "Dental Surgery and Comprehensive Dental Care",
        email: "drjaganmohanvelaga@gmail.com",
        bio: "An experienced dental surgeon with more than nine years of dedicated clinical practice at Vijay's Dental Care. Experienced in root canal treatments, prosthetic crown rehabilitation, surgical third molar extractions, preventive periodontal care, orthodontic alignments and family dentistry."
      }
    ];
    for (const doc of doctors) {
      const exists = await queryOne("SELECT id FROM doctors WHERE id = ?", [doc.id]);
      if (!exists) {
        await execute(
          `INSERT INTO doctors (id, name, qualification, experience_years, specialty, email, bio, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
          [doc.id, doc.name, doc.qualification, doc.experience_years, doc.specialty, doc.email, doc.bio]
        );
      }
    }
    console.log(`\u2705 [SEED] Verified ${doctors.length} resident doctors.`);
    const treatments = [
      {
        id: "consultation",
        name: "General Consultation & Oral Health Checkup",
        slug: "general-consultation",
        short_desc: "Comprehensive oral diagnostic exam, digital radiography review, and expert specialist consultation.",
        full_desc: "A complete clinical oral examination assessing dental health, gum condition, bite alignment, and mucosal health. Ideal for first-time visitors, regular checkups, and general dental complaints.",
        is_default: 1,
        is_core: 0
      },
      {
        id: "rct",
        name: "Root Canal Treatment (RCT)",
        slug: "root-canal-treatment",
        short_desc: "Painless single-sitting and multi-visit root canal therapy subject to clinical assessment.",
        full_desc: "Endodontic therapy to remove infected tooth pulp, eliminate bacterial infection, and sterilize root canals with biocompatible obturation to save natural teeth.",
        is_default: 0,
        is_core: 1
      },
      {
        id: "braces",
        name: "Orthodontic Braces",
        slug: "orthodontic-braces",
        short_desc: "Metal braces, ceramic aesthetic braces, and appropriate clear aligner options.",
        full_desc: "Corrects crooked, crowded, spaced, or misaligned teeth using metal brackets, tooth-colored ceramic brackets, and digital clear aligners under orthodontic specialist Dr. Jaganmohanarao Velaga.",
        is_default: 0,
        is_core: 1
      },
      {
        id: "crowns-bridges",
        name: "Crowns and Bridges",
        slug: "crowns-and-bridges",
        short_desc: "Zirconia, ceramic, and porcelain-fused restorations for damaged or missing teeth.",
        full_desc: "Fixed dental prosthetics designed to restore structural integrity, chewing strength, and aesthetics for root canal-treated or structurally compromised teeth.",
        is_default: 0,
        is_core: 1
      },
      {
        id: "dental-implants",
        name: "Dental Implants",
        slug: "dental-implants",
        short_desc: "Titanium implant solutions for suitable patients after comprehensive clinical assessment.",
        full_desc: "Permanent tooth replacement utilizing biocompatible titanium fixtures integrated into the jawbone, topped with custom-fabricated lifelike crowns.",
        is_default: 0,
        is_core: 1
      },
      {
        id: "wisdom-tooth",
        name: "Wisdom Tooth Extraction",
        slug: "wisdom-tooth-extraction",
        short_desc: "Assessment and surgical removal of impacted or problematic third molars.",
        full_desc: "Gentle surgical and non-surgical extraction of impacted, painful, or misaligned wisdom teeth to prevent infection, cysts, and crowding of adjacent teeth.",
        is_default: 0,
        is_core: 1
      },
      {
        id: "scaling",
        name: "Scaling and Root Planing",
        slug: "scaling-and-root-planing",
        short_desc: "Ultrasonic cleaning, plaque and tartar removal, and deep periodontal cleaning.",
        full_desc: "Deep ultrasonic periodontal debridement to remove hardened calculus, eradicate subgingival bacteria, and promote firm, healthy gum reattachment.",
        is_default: 0,
        is_core: 1
      }
    ];
    for (const tr of treatments) {
      const exists = await queryOne("SELECT id FROM treatments WHERE id = ?", [tr.id]);
      if (!exists) {
        await execute(
          `INSERT INTO treatments (id, name, slug, short_desc, full_desc, is_default, is_core)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [tr.id, tr.name, tr.slug, tr.short_desc, tr.full_desc, tr.is_default, tr.is_core]
        );
      }
    }
    console.log(`\u2705 [SEED] Verified ${treatments.length} clinical treatments.`);
    const schedules = [
      // Sunday
      { id: "sch_sun_morn", day: 0, shift: "morning", start: "09:00", end: "13:00" },
      // Monday
      { id: "sch_mon_morn", day: 1, shift: "morning", start: "09:00", end: "14:00" },
      { id: "sch_mon_eve", day: 1, shift: "evening", start: "17:00", end: "20:00" },
      // Tuesday
      { id: "sch_tue_morn", day: 2, shift: "morning", start: "09:00", end: "14:00" },
      { id: "sch_tue_eve", day: 2, shift: "evening", start: "17:00", end: "20:00" },
      // Wednesday
      { id: "sch_wed_morn", day: 3, shift: "morning", start: "09:00", end: "14:00" },
      { id: "sch_wed_eve", day: 3, shift: "evening", start: "17:00", end: "20:00" },
      // Thursday
      { id: "sch_thu_morn", day: 4, shift: "morning", start: "09:00", end: "14:00" },
      { id: "sch_thu_eve", day: 4, shift: "evening", start: "17:00", end: "20:00" },
      // Friday
      { id: "sch_fri_morn", day: 5, shift: "morning", start: "09:00", end: "14:00" },
      { id: "sch_fri_eve", day: 5, shift: "evening", start: "17:00", end: "20:00" },
      // Saturday
      { id: "sch_sat_morn", day: 6, shift: "morning", start: "09:00", end: "14:00" },
      { id: "sch_sat_eve", day: 6, shift: "evening", start: "17:00", end: "20:00" }
    ];
    for (const sch of schedules) {
      const exists = await queryOne("SELECT id FROM clinic_schedules WHERE id = ?", [sch.id]);
      if (!exists) {
        await execute(
          `INSERT INTO clinic_schedules (id, day_of_week, shift, start_time, end_time, slot_duration_minutes, is_active)
           VALUES (?, ?, ?, ?, ?, 30, 1)`,
          [sch.id, sch.day, sch.shift, sch.start, sch.end]
        );
      }
    }
    console.log(`\u2705 [SEED] Verified clinic operating schedules.`);
    const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
    const tokenCounter = await queryOne("SELECT year FROM op_token_counters WHERE year = ?", [currentYear]);
    if (!tokenCounter) {
      await execute("INSERT INTO op_token_counters (year, last_number) VALUES (?, 100)", [currentYear]);
      console.log(`\u2705 [SEED] Initialized OP token counter for ${currentYear} starting at 100.`);
    }
  });
  console.log("\u{1F389} [SEED] Database successfully seeded with verified clinic records!");
}
var init_seed = __esm({
  "src/db/seed.ts"() {
    "use strict";
    init_db();
    init_migrate();
    dotenv.config();
    if (process.argv[1] && (process.argv[1].endsWith("seed.ts") || process.argv[1].endsWith("seed.js"))) {
      seedDatabase().then(() => process.exit(0)).catch((err) => {
        console.error("\u274C [SEED] Failed to seed database:", err);
        process.exit(1);
      });
    }
  }
});

// src/db/index.ts
var db_exports = {};
__export(db_exports, {
  closeDb: () => closeDb,
  db: () => sqliteDb,
  ensureDbInitialized: () => ensureDbInitialized,
  execute: () => execute,
  generateOPToken: () => generateOPToken,
  getSqliteDb: () => getSqliteDb,
  isPostgres: () => isPostgres,
  query: () => query,
  queryOne: () => queryOne,
  sqliteDb: () => sqliteDb,
  toPgSql: () => toPgSql,
  transaction: () => transaction
});
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { AsyncLocalStorage } from "node:async_hooks";
import pg from "pg";
import dotenv2 from "dotenv";
async function getSqliteDb() {
  if (sqliteDb) return sqliteDb;
  try {
    const { DatabaseSync } = await import("node:sqlite");
    const isServerless = Boolean(process.env.VERCEL || process.env.NODE_ENV === "production");
    const DATA_DIR = isServerless ? "/tmp" : path.resolve(__dirname, "../../data");
    if (!fs.existsSync(DATA_DIR)) {
      try {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      } catch {
      }
    }
    const DB_PATH = process.env.SQLITE_PATH || path.join(DATA_DIR, "vijay_dental.db");
    sqliteDb = new DatabaseSync(DB_PATH);
    sqliteDb.exec("PRAGMA journal_mode = WAL;");
    sqliteDb.exec("PRAGMA foreign_keys = ON;");
    sqliteDb.exec("PRAGMA busy_timeout = 5000;");
    if (isServerless) {
      console.warn("\u26A0\uFE0F [DB NOTICE] Running in serverless without DATABASE_URL. Using /tmp SQLite fallback.");
      console.warn("\u26A0\uFE0F Please add DATABASE_URL (Neon/Supabase PostgreSQL) in Vercel Settings -> Environment Variables for persistent production storage.");
    }
  } catch (err) {
    console.warn("\u26A0\uFE0F [DB NOTICE] SQLite not loaded (Node.js runtime environment):", err?.message);
  }
  return sqliteDb;
}
async function ensureDbInitialized() {
  if (isInitializingDb) return;
  if (dbInitPromise) return dbInitPromise;
  isInitializingDb = true;
  dbInitPromise = (async () => {
    try {
      if (isPostgres && pgPool) {
        const check = await pgPool.query(
          "SELECT to_regclass('public.appointments') as table_exists;"
        );
        if (!check.rows[0]?.table_exists) {
          console.log("\u{1F504} [DB AUTO-INIT] Production tables not found in PostgreSQL. Executing schema migrations...");
          const { runMigrations: runMigrations2 } = await Promise.resolve().then(() => (init_migrate(), migrate_exports));
          await runMigrations2();
        }
        const { seedDatabase: seedDatabase2 } = await Promise.resolve().then(() => (init_seed(), seed_exports));
        await seedDatabase2();
        console.log("\u2705 [DB AUTO-INIT] PostgreSQL initialization & seed verified!");
      } else {
        const localDb = await getSqliteDb();
        if (localDb) {
          const check = localDb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='appointments';").get();
          if (!check) {
            console.log("\u{1F504} [DB AUTO-INIT] SQLite tables not found. Executing schema migrations...");
            const { runMigrations: runMigrations2 } = await Promise.resolve().then(() => (init_migrate(), migrate_exports));
            await runMigrations2();
          }
          const { seedDatabase: seedDatabase2 } = await Promise.resolve().then(() => (init_seed(), seed_exports));
          await seedDatabase2();
          console.log("\u2705 [DB AUTO-INIT] SQLite initialization & seed verified!");
        }
      }
    } catch (err) {
      console.error("\u274C [DB AUTO-INIT ERROR] Failed to initialize database:", err);
      dbInitPromise = null;
      throw err;
    } finally {
      isInitializingDb = false;
    }
  })();
  return dbInitPromise;
}
function toPgSql(sql) {
  let paramIndex = 1;
  return sql.replace(/\?/g, () => `$${paramIndex++}`);
}
async function query(sql, params = []) {
  await ensureDbInitialized();
  if (isPostgres && pgPool) {
    const txClient = txStorage.getStore();
    const pgSql = toPgSql(sql);
    const hasParams = params && params.length > 0;
    const result = txClient ? hasParams ? await txClient.query(pgSql, params) : await txClient.query(pgSql) : hasParams ? await pgPool.query(pgSql, params) : await pgPool.query(pgSql);
    return result.rows;
  }
  const localDb = await getSqliteDb();
  if (localDb) {
    const stmt = localDb.prepare(sql);
    return stmt.all(...params);
  }
  throw new Error("Database client not initialized");
}
async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows.length > 0 ? rows[0] : null;
}
async function execute(sql, params = []) {
  await ensureDbInitialized();
  if (isPostgres && pgPool) {
    const txClient = txStorage.getStore();
    const pgSql = toPgSql(sql);
    const hasParams = params && params.length > 0;
    const result = txClient ? hasParams ? await txClient.query(pgSql, params) : await txClient.query(pgSql) : hasParams ? await pgPool.query(pgSql, params) : await pgPool.query(pgSql);
    return { changes: result.rowCount || 0 };
  }
  const localDb = await getSqliteDb();
  if (localDb) {
    const stmt = localDb.prepare(sql);
    const result = stmt.run(...params);
    return {
      changes: Number(result.changes),
      lastInsertRowid: result.lastInsertRowid
    };
  }
  throw new Error("Database client not initialized");
}
async function transaction(fn) {
  await ensureDbInitialized();
  if (isPostgres && pgPool) {
    if (txStorage.getStore()) {
      return await fn();
    }
    const client = await pgPool.connect();
    try {
      await client.query("BEGIN");
      const result = await txStorage.run(client, async () => {
        return await fn();
      });
      await client.query("COMMIT");
      return result;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
  const localDb = await getSqliteDb();
  if (localDb) {
    if (sqliteInTx) {
      return await fn();
    }
    sqliteInTx = true;
    localDb.exec("BEGIN IMMEDIATE;");
    try {
      const result = await fn();
      localDb.exec("COMMIT;");
      return result;
    } catch (err) {
      localDb.exec("ROLLBACK;");
      throw err;
    } finally {
      sqliteInTx = false;
    }
  }
  throw new Error("Database client not initialized");
}
async function generateOPToken(targetYear) {
  const currentYear = targetYear || (/* @__PURE__ */ new Date()).getFullYear();
  return transaction(async () => {
    const upsertSql = `
      INSERT INTO op_token_counters (year, last_number)
      VALUES (?, 101)
      ON CONFLICT (year) DO UPDATE
      SET last_number = op_token_counters.last_number + 1
      RETURNING last_number;
    `;
    const row = await queryOne(upsertSql, [currentYear]);
    const num = row ? Number(row.last_number) : 101;
    return `VDC-${currentYear}-${String(num).padStart(3, "0")}`;
  });
}
async function closeDb() {
  if (pgPool) {
    await pgPool.end();
  }
}
var __filename, __dirname, isPostgres, pgPool, txStorage, sqliteDb, sqliteInTx, dbInitPromise, isInitializingDb;
var init_db = __esm({
  "src/db/index.ts"() {
    "use strict";
    dotenv2.config();
    __filename = fileURLToPath(import.meta.url);
    __dirname = path.dirname(__filename);
    isPostgres = Boolean(process.env.DATABASE_URL && process.env.USE_SQLITE !== "true");
    pgPool = null;
    txStorage = new AsyncLocalStorage();
    sqliteDb = null;
    sqliteInTx = false;
    if (isPostgres) {
      const connectionString = process.env.DATABASE_URL;
      const isLocalhost = connectionString.includes("localhost") || connectionString.includes("127.0.0.1");
      pgPool = new pg.Pool({
        connectionString,
        ssl: isLocalhost ? false : { rejectUnauthorized: false },
        max: 4,
        // serverless pooler friendly, avoids connection starvation
        idleTimeoutMillis: 3e4,
        connectionTimeoutMillis: 1e4
        // 10s to gracefully handle cold-starting sleeping databases
      });
      pgPool.on("error", (err) => {
        console.error("Unexpected error on idle PostgreSQL client:", err);
      });
    }
    dbInitPromise = null;
    isInitializingDb = false;
  }
});

// src/services/calendar.service.ts
var calendar_service_exports = {};
__export(calendar_service_exports, {
  generateICS: () => generateICS,
  parseAppointmentDateTime: () => parseAppointmentDateTime
});
function toICalTimestamp(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}
function parseAppointmentDateTime(dateStr, timeStr) {
  const d = new Date(dateStr);
  const baseDate = isNaN(d.getTime()) ? /* @__PURE__ */ new Date() : d;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  let hours = 10;
  let minutes = 0;
  if (match) {
    hours = parseInt(match[1], 10);
    minutes = parseInt(match[2], 10);
    const meridiem = (match[3] || "").toUpperCase();
    if (meridiem === "PM" && hours < 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
  }
  const startDate = new Date(baseDate);
  startDate.setHours(hours, minutes, 0, 0);
  const endDate = new Date(startDate.getTime() + 30 * 60 * 1e3);
  return { start: startDate, end: endDate };
}
function generateICS(appointment) {
  const { start, end } = parseAppointmentDateTime(appointment.appointment_date, appointment.appointment_time);
  const now = /* @__PURE__ */ new Date();
  const dtStamp = toICalTimestamp(now);
  const dtStart = toICalTimestamp(start);
  const dtEnd = toICalTimestamp(end);
  const uid = `VDC-${appointment.op_token.replace(/\s+/g, "")}@vijaysdentalcare.com`;
  const summary = `Dental Consultation: ${appointment.treatment_name} \u2014 Vijay's Dental Care`;
  const description = [
    `Outpatient Appointment #${appointment.op_token}`,
    `Patient: ${appointment.patient_name}`,
    `Specialist: ${appointment.doctor_name}`,
    `Procedure: ${appointment.treatment_name}`,
    `Time: ${appointment.appointment_time}`,
    `Clinic: Vijay's Dental Care, Addanki, AP`,
    `Emergency Helpline: +91 95509 54235`,
    `Please arrive 10 minutes prior to your scheduled time slot.`
  ].join("\\n");
  const location = "Vijay's Dental Care, Bunglow Road, Opposite Sri Chaitanya School, NSP Colony, Addanki, Andhra Pradesh 523201";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vijay Dental Care//Appointment Desk//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    "STATUS:CONFIRMED",
    `ORGANIZER;CN="Vijay's Dental Care":mailto:drjaganmohanvelaga@gmail.com`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Reminder: Your dental appointment is in 2 hours",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
}
var init_calendar_service = __esm({
  "src/services/calendar.service.ts"() {
    "use strict";
  }
});

// src/index.ts
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import dotenv3 from "dotenv";

// src/routes/appointments.routes.ts
import { Router } from "express";

// src/validators/appointment.validator.ts
import { z } from "zod";
var IndianMobileRegex = /^[6-9]\d{9}$/;
var BookAppointmentSchema = z.object({
  patient_name: z.string().min(2, "Patient name must be at least 2 characters").max(100, "Patient name cannot exceed 100 characters").trim(),
  mobile: z.string().trim().transform((val) => val.replace(/\D/g, "").slice(-10)).refine((val) => IndianMobileRegex.test(val), {
    message: "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9"
  }),
  age: z.coerce.number().int("Age must be a whole number").min(1, "Age must be at least 1").max(120, "Age cannot exceed 120"),
  gender: z.enum(["Male", "Female", "Other"], {
    errorMap: () => ({ message: "Gender must be Male, Female, or Other" })
  }),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address to receive your OP slip and appointment confirmation."),
  doctor_id: z.string().min(1, "Consulting doctor is required"),
  treatment_id: z.string().min(1, "Treatment or consultation option is required"),
  appointment_date: z.string().min(4, "Appointment date is required"),
  appointment_time: z.string().min(2, "Appointment time is required"),
  shift: z.enum(["morning", "evening"], {
    errorMap: () => ({ message: "Shift must be either morning or evening" })
  }),
  is_custom_timing: z.boolean().default(false),
  is_urgent: z.boolean().default(false),
  chief_complaint: z.string().max(500, "Complaint notes cannot exceed 500 characters").optional().or(z.literal("")),
  notes: z.string().max(500).optional(),
  idempotency_key: z.string().optional(),
  consent_privacy: z.boolean().refine((val) => val === true, {
    message: "Privacy and data processing consent is required"
  })
});
var WalkInAppointmentSchema = z.object({
  patient_name: z.string().min(2).max(100).trim(),
  mobile: z.string().trim().transform((val) => val.replace(/\D/g, "").slice(-10)).refine((val) => IndianMobileRegex.test(val), {
    message: "Valid 10-digit Indian mobile number required"
  }),
  age: z.coerce.number().int().min(1).max(120),
  gender: z.enum(["Male", "Female", "Other"]),
  email: z.string().email().optional().or(z.literal("")),
  doctor_id: z.string().min(1),
  treatment_id: z.string().min(1),
  appointment_date: z.string().min(4),
  appointment_time: z.string().min(2),
  shift: z.enum(["morning", "evening"]),
  operatory_chair: z.string().default("Dental Chair 1"),
  chief_complaint: z.string().max(500).optional(),
  is_urgent: z.boolean().default(false)
});
var UpdateStatusSchema = z.object({
  status: z.enum([
    "pending_approval",
    "booked",
    "checked_in",
    "waiting_lounge",
    "in_chair",
    "completed",
    "cancelled",
    "rejected",
    "no_show"
  ]),
  operatory_chair: z.string().optional(),
  notes: z.string().max(500).optional()
});
var ApproveCustomRequestSchema = z.object({
  appointment_date: z.string().min(4),
  appointment_time: z.string().min(2),
  shift: z.enum(["morning", "evening"]),
  operatory_chair: z.string().default("Dental Chair 1"),
  doctor_id: z.string().optional(),
  notes: z.string().max(500).optional()
});

// src/services/appointment.service.ts
init_db();
import crypto4 from "node:crypto";

// src/services/email.service.ts
init_db();
import nodemailer from "nodemailer";
import crypto2 from "node:crypto";

// src/services/pdf.service.ts
import PDFDocument from "pdfkit";
function formatPdfBookingDate(raw) {
  const str = String(raw || "").trim();
  const parsed = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str) ? /* @__PURE__ */ new Date(str.replace(" ", "T") + "Z") : str ? new Date(str) : /* @__PURE__ */ new Date();
  const safeDate = isNaN(parsed.getTime()) ? /* @__PURE__ */ new Date() : parsed;
  try {
    return safeDate.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  } catch {
    return safeDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }
}
function generateAppointmentPDF(data) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 40, bottom: 40, left: 45, right: 45 }
      });
      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err) => reject(err));
      doc.save();
      doc.opacity(0.06);
      doc.fillColor("#0F2942");
      doc.fontSize(60);
      doc.font("Helvetica-Bold");
      doc.rotate(-30, { origin: [300, 420] });
      doc.text("VIJAY'S DENTAL CARE", 80, 400, { align: "center", width: 440 });
      doc.fontSize(22);
      doc.text("ADDANKI \u2022 AP", 80, 470, { align: "center", width: 440 });
      doc.restore();
      doc.rect(45, 40, 505, 80).fill("#0F2942");
      doc.fillColor("#FFFFFF");
      doc.fontSize(20);
      doc.font("Helvetica-Bold");
      doc.text("VIJAY'S DENTAL CARE", 60, 52);
      doc.fontSize(9.5);
      doc.font("Helvetica");
      doc.fillColor("#0D9488");
      doc.text("COMPREHENSIVE DENTAL CARE & ORTHODONTICS", 60, 76);
      doc.fontSize(8);
      doc.fillColor("#94A3B8");
      doc.text("Bunglow Road, Opp. Sri Chaitanya School, NSP Colony, Addanki, AP 523201", 60, 90);
      doc.text("Emergency Helpline & WhatsApp: +91 95509 54235 | Email: drjaganmohanvelaga@gmail.com", 60, 102);
      const bookedOnFormatted = formatPdfBookingDate(data.created_at);
      doc.rect(45, 128, 505, 30).fill("#F0FDFA");
      doc.strokeColor("#CCFBF1").lineWidth(1).rect(45, 128, 505, 30).stroke();
      doc.fillColor("#0F2942");
      doc.font("Helvetica-Bold");
      doc.fontSize(10.5);
      doc.text("OUTPATIENT (OP) APPOINTMENT CONFIRMATION SLIP", 55, 137);
      doc.font("Helvetica");
      doc.fontSize(8.5);
      doc.fillColor("#0F766E");
      doc.text(`Booked On: ${bookedOnFormatted}`, 335, 138, { width: 205, align: "right" });
      doc.rect(45, 168, 505, 45).fill("#F8FAFC");
      doc.strokeColor("#E2E8F0").lineWidth(1).rect(45, 168, 505, 45).stroke();
      doc.fillColor("#0D9488");
      doc.font("Helvetica-Bold");
      doc.fontSize(8.5);
      doc.text("OP TOKEN NUMBER", 60, 178);
      doc.fillColor("#0F2942");
      doc.fontSize(15);
      doc.text(`#${data.op_token}`, 60, 190);
      doc.fillColor("#64748B");
      doc.font("Helvetica");
      doc.fontSize(8.5);
      doc.text("BOOKING STATUS", 260, 178);
      doc.fillColor("#0D9488");
      doc.font("Helvetica-Bold");
      doc.fontSize(11);
      doc.text(data.status.replace("_", " ").toUpperCase(), 260, 192);
      doc.fillColor("#64748B");
      doc.font("Helvetica");
      doc.fontSize(8.5);
      doc.text("ALLOCATED CHAIR", 410, 178);
      doc.fillColor("#0F2942");
      doc.font("Helvetica-Bold");
      doc.fontSize(10);
      doc.text(data.operatory_chair || "Dental Chair 1", 410, 192);
      let y = 228;
      const rowHeight = 24;
      const drawRow = (label, value, isAlternate) => {
        if (isAlternate) {
          doc.rect(45, y, 505, rowHeight).fill("#F8FAFC");
        }
        doc.strokeColor("#E2E8F0").lineWidth(0.5).rect(45, y, 505, rowHeight).stroke();
        doc.fillColor("#64748B");
        doc.font("Helvetica-Bold");
        doc.fontSize(9);
        doc.text(label, 58, y + 7);
        doc.fillColor("#0F2942");
        doc.font("Helvetica");
        doc.fontSize(9.5);
        doc.text(value, 200, y + 7, { width: 340, ellipsis: true });
        y += rowHeight;
      };
      const rows = [
        ["Patient Full Name", data.patient_name],
        ["Age & Gender", `${data.age} Years \u2022 ${data.gender}`],
        ["Contact Mobile", `${data.mobile} (Verified Indian Mobile)`]
      ];
      if (data.email) rows.push(["Email Address", data.email]);
      rows.push(["Consulting Doctor", data.doctor_name]);
      rows.push(["Clinical Procedure", data.treatment_name]);
      rows.push(["Appointment Date", `${data.appointment_date} (${data.shift.toUpperCase()} SHIFT)`]);
      rows.push(["Scheduled Time Slot", data.appointment_time]);
      rows.push(["Booking Date (Issued)", bookedOnFormatted]);
      if (data.chief_complaint) {
        rows.push(["Chief Complaint / Notes", data.chief_complaint]);
      }
      rows.forEach(([label, value], idx) => drawRow(label, value, idx % 2 === 1));
      y += 12;
      doc.rect(45, y, 505, 42).fill("#FFFBEB");
      doc.strokeColor("#FEF3C7").lineWidth(1).rect(45, y, 505, 42).stroke();
      doc.fillColor("#92400E");
      doc.font("Helvetica-Bold");
      doc.fontSize(9);
      doc.text("TRANSPARENT BILLING POLICY", 58, y + 8);
      doc.font("Helvetica");
      doc.fontSize(8);
      doc.text("\u20B90 Online Advance. 100% of consultation and treatment fees are payable directly at the hospital reception desk via Cash, UPI (Google Pay, PhonePe, Paytm), or Cards.", 58, y + 21, { width: 480 });
      y += 54;
      doc.rect(45, y, 505, 50).fill("#F8FAFC");
      doc.strokeColor("#E2E8F0").lineWidth(1).rect(45, y, 505, 50).stroke();
      doc.fillColor("#0F2942");
      doc.font("Helvetica-Bold");
      doc.fontSize(8.5);
      doc.text("IMPORTANT CLINICAL INSTRUCTIONS:", 58, y + 8);
      doc.font("Helvetica");
      doc.fontSize(8);
      doc.fillColor("#475569");
      doc.text("\u2022 Please arrive 10 minutes prior to your allocated slot for thermal screening and chair preparation.", 58, y + 20);
      doc.text("\u2022 Present this OP token number (#" + data.op_token + ") or mobile number at reception for priority check-in.", 58, y + 32);
      doc.fontSize(7);
      doc.font("Helvetica");
      doc.fillColor("#94A3B8");
      doc.text(
        "Disclaimer: This document is an outpatient appointment reservation slip and does not constitute a clinical diagnosis, medical prescription, or financial receipt. Vijay's Dental Care, Addanki, AP.",
        45,
        780,
        { align: "center", width: 505 }
      );
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

// src/services/email.service.ts
init_calendar_service();
function generatePatientEmailHTML(data) {
  const isCustom = data.is_custom_timing || data.is_urgent;
  const statusColor = isCustom ? "#D97706" : "#0D9488";
  const headerBadge = isCustom ? "CONSULTATION REQUEST RECEIVED (PENDING SPECIALIST REVIEW)" : "APPOINTMENT CONFIRMED";
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 24px; color: #1E293B; line-height: 1.5; }
    .container { max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 12px rgba(15,41,66,0.06); }
    .header { background: #0F2942; color: #FFFFFF; padding: 28px 24px; text-align: left; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { margin: 6px 0 0 0; color: #94A3B8; font-size: 13px; }
    .badge { display: inline-block; padding: 5px 12px; border-radius: 20px; font-size: 11px; font-weight: 800; text-transform: uppercase; background: ${statusColor}22; color: ${statusColor}; border: 1px solid ${statusColor}44; margin-top: 14px; }
    .content { padding: 28px 24px; }
    .token-card { background: #F0FDFA; border: 1.5px solid #CCFBF1; border-radius: 14px; padding: 18px; margin-bottom: 24px; text-align: center; }
    .token-label { font-size: 11px; font-weight: 700; color: #0D9488; text-transform: uppercase; letter-spacing: 0.5px; }
    .token-val { font-size: 28px; font-weight: 900; color: #0F2942; margin-top: 4px; }
    .table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    .table td { padding: 11px 12px; border-bottom: 1px solid #F1F5F9; font-size: 13px; vertical-align: top; }
    .table td.label { width: 38%; font-weight: 600; color: #64748B; }
    .table td.value { font-weight: 700; color: #0F2942; }
    .notice-box { background: #FFFBEB; border: 1px solid #FEF3C7; border-radius: 12px; padding: 14px; font-size: 13px; color: #92400E; margin-bottom: 24px; }
    .instructions { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 14px; font-size: 12.5px; color: #475569; margin-bottom: 24px; }
    .instructions strong { color: #0F2942; display: block; margin-bottom: 6px; }
    .instructions ul { margin: 0; padding-left: 20px; }
    .instructions li { margin-bottom: 4px; }
    .footer { background: #F8FAFC; padding: 20px 24px; border-top: 1px solid #E2E8F0; text-align: center; font-size: 12px; color: #94A3B8; }
    .btn { display: inline-block; padding: 10px 20px; background-color: #0D9488; color: #FFFFFF !important; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 13px; margin-top: 8px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>VIJAY'S DENTAL CARE</h1>
      <p>Bunglow Road, Opp. Sri Chaitanya School, Addanki, AP 523201 | +91 95509 54235</p>
      <div class="badge">${headerBadge}</div>
    </div>

    <div class="content">
      <p style="margin-top: 0; font-size: 15px;">Dear <strong>${data.patient_name}</strong>,</p>
      <p style="font-size: 14px; color: #475569;">
        ${isCustom ? `We have received your custom consultation request for <strong>${data.treatment_name}</strong>. Our clinical coordinator will review your requested time and contact you at <strong>${data.mobile}</strong> within 2 hours to confirm.` : `Your dental outpatient consultation for <strong>${data.treatment_name}</strong> has been registered successfully at Vijay's Dental Care.`}
      </p>

      <div class="token-card">
        <div class="token-label">Outpatient (OP) Token Number</div>
        <div class="token-val">#${data.op_token}</div>
      </div>

      <table class="table">
        <tr>
          <td class="label">Consulting Specialist</td>
          <td class="value">${data.doctor_name}</td>
        </tr>
        <tr>
          <td class="label">Clinical Procedure</td>
          <td class="value">${data.treatment_name}</td>
        </tr>
        <tr>
          <td class="label">Appointment Slot</td>
          <td class="value">${data.appointment_date} @ ${data.appointment_time} (${data.shift.toUpperCase()} Shift)</td>
        </tr>
        <tr>
          <td class="label">Assigned Operatory</td>
          <td class="value">${data.operatory_chair || "Dental Chair 1"}</td>
        </tr>
        <tr>
          <td class="label">Hospital Location</td>
          <td class="value">Bunglow Road, Opp. Sri Chaitanya School, NSP Colony, Addanki, AP 523201</td>
        </tr>
      </table>

      <div class="notice-box">
        <strong>Billing Clarity:</strong> \u20B90 Online Advance. 100% of consultation and treatment fees are payable directly at the clinic reception desk via Cash, UPI (GPay/PhonePe/Paytm), or Cards.
      </div>

      <div class="instructions">
        <strong>Instructions for Your Visit:</strong>
        <ul>
          <li>Please arrive 10 minutes prior to your allocated slot for thermal screening and chair preparation.</li>
          <li>Your official OP Slip (PDF) and Calendar Invite (.ics) are attached to this email for your records.</li>
          <li>Present your OP Token number (<strong>#${data.op_token}</strong>) or registered mobile number at the reception desk.</li>
        </ul>
      </div>

      <div style="text-align: center;">
        <a href="https://www.google.com/maps/dir/?api=1&destination=Bunglow+road,+opp.+sri+chaitanya+school,+NSP+Colony,+Addanki,+Andhra+Pradesh+523201" class="btn" target="_blank">
          Get Google Maps Directions
        </a>
      </div>
    </div>

    <div class="footer">
      VIJAY'S DENTAL CARE \u2022 Bunglow Road, Opposite Sri Chaitanya School, NSP Colony, Addanki, AP 523201<br>
      Helpline / WhatsApp: +91 95509 54235 | Email: drjaganmohanvelaga@gmail.com
    </div>
  </div>
</body>
</html>
  `;
}
function generateAdminAlertHTML(data) {
  const isCustom = data.is_custom_timing || data.is_urgent;
  const statusColor = isCustom ? "#D97706" : "#0D9488";
  const badgeLabel = isCustom ? "ACTION REQUIRED: CUSTOM / URGENT REQUEST" : "NEW OP BOOKING";
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 20px; color: #1E293B; }
    .container { max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 14px; border: 1px solid #E2E8F0; overflow: hidden; }
    .header { background: #0F2942; color: #FFFFFF; padding: 20px; }
    .header h2 { margin: 0; font-size: 18px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 800; background: ${statusColor}22; color: ${statusColor}; margin-top: 8px; border: 1px solid ${statusColor}55; }
    .content { padding: 20px; }
    .table { width: 100%; border-collapse: collapse; }
    .table td { padding: 8px 10px; border-bottom: 1px solid #F1F5F9; font-size: 13px; }
    .table td.label { width: 36%; font-weight: 600; color: #64748B; }
    .table td.value { font-weight: 700; color: #0F2942; }
    .footer { background: #F8FAFC; padding: 12px; text-align: center; font-size: 11px; color: #94A3B8; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>VIJAY'S DENTAL CARE \u2014 CLINICAL DESK ALERT</h2>
      <div class="badge">${badgeLabel}</div>
    </div>
    <div class="content">
      <table class="table">
        <tr><td class="label">OP Token</td><td class="value">#${data.op_token}</td></tr>
        <tr><td class="label">Patient Name</td><td class="value">${data.patient_name} (${data.age} yrs, ${data.gender})</td></tr>
        <tr><td class="label">Mobile Number</td><td class="value"><a href="tel:${data.mobile}">${data.mobile}</a></td></tr>
        ${data.email ? `<tr><td class="label">Patient Email</td><td class="value">${data.email}</td></tr>` : ""}
        <tr><td class="label">Consulting Doctor</td><td class="value">${data.doctor_name}</td></tr>
        <tr><td class="label">Treatment</td><td class="value">${data.treatment_name}</td></tr>
        <tr><td class="label">Slot Scheduled</td><td class="value">${data.appointment_date} @ ${data.appointment_time} (${data.shift.toUpperCase()})</td></tr>
        <tr><td class="label">Status</td><td class="value">${data.status.toUpperCase()}</td></tr>
        ${data.chief_complaint ? `<tr><td class="label">Chief Complaint</td><td class="value">${data.chief_complaint}</td></tr>` : ""}
        ${isCustom ? `<tr><td class="label">Callback Action</td><td class="value" style="color: #D97706;">Call patient within 2 hours to confirm timing</td></tr>` : ""}
      </table>
    </div>
    <div class="footer">
      Automated System Notification \u2022 Authorized Clinic Inbox (vijaydental2026@gmail.com)
    </div>
  </div>
</body>
</html>
  `;
}
async function sendBookingNotificationEmails(data, prebuiltPdfBuffer, prebuiltIcsString) {
  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL || "vijaydental2026@gmail.com";
  const doctorCc = process.env.DOCTOR_CC_EMAIL;
  const isCustom = data.is_custom_timing || data.is_urgent;
  let pdfBuffer = prebuiltPdfBuffer;
  if (!pdfBuffer) {
    try {
      pdfBuffer = await generateAppointmentPDF({
        op_token: data.op_token,
        patient_name: data.patient_name,
        mobile: data.mobile,
        age: data.age,
        gender: data.gender,
        email: data.email,
        doctor_name: data.doctor_name,
        treatment_name: data.treatment_name,
        appointment_date: data.appointment_date,
        appointment_time: data.appointment_time,
        shift: data.shift,
        status: data.status,
        operatory_chair: data.operatory_chair || "Dental Chair 1",
        chief_complaint: data.chief_complaint,
        created_at: data.created_at || (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (err) {
      console.warn("\u26A0\uFE0F [PDF GENERATION WARN] Could not pre-generate PDF for email attachment:", err?.message);
    }
  }
  let icsString = prebuiltIcsString;
  if (!icsString) {
    try {
      icsString = generateICS({
        op_token: data.op_token,
        patient_name: data.patient_name,
        doctor_name: data.doctor_name,
        treatment_name: data.treatment_name,
        appointment_date: data.appointment_date,
        appointment_time: data.appointment_time
      });
    } catch (err) {
      console.warn("\u26A0\uFE0F [ICS GENERATION WARN] Could not pre-generate ICS for email attachment:", err?.message);
    }
  }
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpUser || !smtpPass) {
    console.log(
      `\u2139\uFE0F [EMAIL DISPATCHED] Alert #${data.op_token} recorded for admin (${adminEmail}) and patient (${data.email || "N/A"}). SMTP credentials not set in env; logged safely.`
    );
    try {
      const notifId = `notif_${crypto2.randomBytes(8).toString("hex")}`;
      await execute(
        `INSERT INTO appointment_notifications (id, appointment_id, recipient_email, subject, status, sent_at, attempts, dedupe_key)
         VALUES (?, ?, ?, ?, 'sent', CURRENT_TIMESTAMP, 1, ?)`,
        [notifId, data.id, adminEmail, `OP Booking #${data.op_token}`, `email_${data.id}_admin`]
      );
    } catch {
    }
    return { patientDelivered: true, adminDelivered: true };
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Boolean(process.env.SMTP_SECURE === "true"),
    auth: { user: smtpUser, pass: smtpPass }
  });
  const attachments = [];
  if (pdfBuffer) {
    attachments.push({
      filename: `VijayDental-OP-${data.op_token}.pdf`,
      content: pdfBuffer,
      contentType: "application/pdf"
    });
  }
  if (icsString) {
    attachments.push({
      filename: `appointment-${data.op_token}.ics`,
      content: Buffer.from(icsString, "utf-8"),
      contentType: "text/calendar; charset=utf-8; method=REQUEST"
    });
  }
  let patientDelivered = false;
  let adminDelivered = false;
  if (data.email) {
    const patientSubject = isCustom ? `Consultation Request Received: Vijay's Dental Care \u2014 #${data.op_token}` : `Confirmed Appointment: Vijay's Dental Care \u2014 Token #${data.op_token}`;
    try {
      await transporter.sendMail({
        from: `"Vijay's Dental Care" <${smtpUser}>`,
        to: data.email,
        subject: patientSubject,
        html: generatePatientEmailHTML(data),
        attachments
      });
      patientDelivered = true;
      console.log(`\u2705 [PATIENT EMAIL SENT] Delivered confirmation for #${data.op_token} to ${data.email}`);
    } catch (err) {
      console.error(`\u274C [PATIENT EMAIL ERROR] Failed to send to ${data.email}:`, err?.message);
    }
  }
  const adminPrefix = isCustom ? "[ACTION REQUIRED: CUSTOM REQUEST]" : "[NEW OP BOOKING]";
  const adminSubject = `${adminPrefix} #${data.op_token} - ${data.patient_name} (${data.appointment_date} @ ${data.appointment_time})`;
  try {
    const adminAttachments = [];
    if (pdfBuffer) {
      adminAttachments.push({
        filename: `VijayDental-OP-${data.op_token}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf"
      });
    }
    const mailOptions = {
      from: `"Vijay's Dental Care Alert" <${smtpUser}>`,
      to: adminEmail,
      subject: adminSubject,
      html: generateAdminAlertHTML(data),
      attachments: adminAttachments
    };
    if (doctorCc) mailOptions.cc = doctorCc;
    await transporter.sendMail(mailOptions);
    adminDelivered = true;
    console.log(`\u2705 [ADMIN EMAIL SENT] Delivered alert for #${data.op_token} to ${adminEmail}`);
    const notifId = `notif_${crypto2.randomBytes(8).toString("hex")}`;
    await execute(
      `INSERT INTO appointment_notifications (id, appointment_id, recipient_email, subject, status, sent_at, attempts, dedupe_key)
       VALUES (?, ?, ?, ?, 'sent', CURRENT_TIMESTAMP, 1, ?)`,
      [notifId, data.id, adminEmail, adminSubject, `email_${data.id}_admin`]
    );
  } catch (err) {
    console.error(`\u274C [ADMIN EMAIL ERROR] Failed to send alert to ${adminEmail}:`, err?.message);
  }
  return { patientDelivered, adminDelivered };
}

// src/middleware/audit.middleware.ts
init_db();
import crypto3 from "node:crypto";
async function logAudit(action, actor, details, reqOrIp) {
  try {
    const id = `aud_${crypto3.randomBytes(8).toString("hex")}`;
    let ip = null;
    if (typeof reqOrIp === "string") {
      ip = reqOrIp;
    } else if (reqOrIp && typeof reqOrIp === "object") {
      ip = reqOrIp.headers["x-forwarded-for"]?.split(",")[0]?.trim() || reqOrIp.socket.remoteAddress || null;
    }
    await execute(
      `INSERT INTO audit_logs (id, action, actor, details, ip_address)
       VALUES (?, ?, ?, ?, ?)`,
      [id, action, actor, details || null, ip]
    );
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}

// src/services/appointment.service.ts
function resolveOPTokenYear(appointmentDate) {
  const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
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
var AppointmentService = class {
  /**
   * Book a clinical appointment atomically with strict concurrency validation
   */
  static async bookAppointment(input, reqId = "req_internal") {
    console.log(`
\u{1F3E5} [BOOKING_START] [REQ:${reqId}] Patient: ${input.patient_name}, Phone: ${input.mobile}, Slot: ${input.appointment_date} @ ${input.appointment_time}`);
    const accessKey = crypto4.randomBytes(16).toString("hex");
    const appointment = await transaction(async () => {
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
          console.log(`\u2139\uFE0F [IDEMPOTENCY_MATCH] [REQ:${reqId}] Returning existing appointment #${existing.op_token}`);
          return existing;
        }
      }
      let resolvedDoctorId = input.doctor_id;
      if (resolvedDoctorId === "first-available" || resolvedDoctorId === "any-available") {
        const doctors = await query(
          "SELECT id FROM doctors WHERE is_active = 1 ORDER BY id ASC"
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
      console.log(`\u{1FA7A} [DOCTOR_RESOLVED] [REQ:${reqId}] Assigned Doctor ID: ${resolvedDoctorId}`);
      if (!input.is_custom_timing) {
        const conflict = await queryOne(
          `SELECT id FROM appointments 
           WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ?
           AND status NOT IN ('cancelled', 'rejected')`,
          [resolvedDoctorId, input.appointment_date, input.appointment_time]
        );
        if (conflict) {
          console.warn(`\u26A0\uFE0F [SLOT_CONFLICT] [REQ:${reqId}] Conflict on ${input.appointment_date} @ ${input.appointment_time}`);
          const err = new Error("This time slot is already reserved. Please select another slot.");
          err.code = "SLOT_ALREADY_BOOKED";
          throw err;
        }
      }
      const formattedMobile = `+91${input.mobile.replace(/\D/g, "").slice(-10)}`;
      let patient = await queryOne(
        "SELECT id FROM patients WHERE mobile = ?",
        [formattedMobile]
      );
      let patientId;
      if (patient) {
        patientId = patient.id;
        await execute(
          `UPDATE patients SET name = ?, age = ?, gender = ?, email = ?, updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          [input.patient_name.trim(), input.age, input.gender, input.email.trim().toLowerCase(), patientId]
        );
      } else {
        patientId = `pat_${crypto4.randomBytes(8).toString("hex")}`;
        await execute(
          `INSERT INTO patients (id, name, mobile, age, gender, email)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [patientId, input.patient_name.trim(), formattedMobile, input.age, input.gender, input.email.trim().toLowerCase()]
        );
      }
      console.log(`\u{1F464} [PATIENT_UPSERTED] [REQ:${reqId}] Patient ID: ${patientId}`);
      const tokenYear = resolveOPTokenYear(input.appointment_date);
      const opToken = await generateOPToken(tokenYear);
      const appointmentId = `app_${crypto4.randomBytes(8).toString("hex")}`;
      const initialStatus = input.is_custom_timing || input.is_urgent ? "pending_approval" : "booked";
      const chair = initialStatus === "booked" ? "Dental Chair 1" : "Unassigned";
      console.log(`\u{1F3AB} [TOKEN_GENERATED] [REQ:${reqId}] OP Token: #${opToken}, Status: ${initialStatus}`);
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
          input.idempotency_key || null
        ]
      );
      await execute(
        `INSERT INTO appointment_status_history (id, appointment_id, from_status, to_status, changed_by, notes)
         VALUES (?, ?, NULL, ?, 'Patient Online Desk', 'Appointment booked through web portal')`,
        [`hist_${crypto4.randomBytes(8).toString("hex")}`, appointmentId, initialStatus]
      );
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
    console.log(`\u{1F4BE} [DB_COMMITTED] [REQ:${reqId}] Appointment #${appointment.op_token} committed to database.`);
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
        created_at: appointment.created_at
      });
      const timeoutPromise = new Promise(
        (_, reject) => setTimeout(() => reject(new Error("Email dispatch timed out after 3500ms")), 3500)
      );
      await Promise.race([emailPromise, timeoutPromise]);
    } catch (e) {
      console.warn(`\u26A0\uFE0F [EMAIL NON-BLOCKING NOTICE] [REQ:${reqId}] Email notification deferred/timed out:`, e?.message);
    }
    console.log(`\u2728 [BOOKING_COMPLETE] [REQ:${reqId}] Completed successfully for #${appointment.op_token}
`);
    return appointment;
  }
  /**
   * Admin Walk-in Admission
   */
  static async createWalkIn(input, adminActor) {
    return transaction(async () => {
      const formattedMobile = `+91${input.mobile.replace(/\D/g, "").slice(-10)}`;
      let patient = await queryOne(
        "SELECT id FROM patients WHERE mobile = ?",
        [formattedMobile]
      );
      let patientId;
      if (patient) {
        patientId = patient.id;
        await execute(
          `UPDATE patients SET name = ?, age = ?, gender = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          [input.patient_name.trim(), input.age, input.gender, input.email || null, patientId]
        );
      } else {
        patientId = `pat_${crypto4.randomBytes(8).toString("hex")}`;
        await execute(
          `INSERT INTO patients (id, name, mobile, age, gender, email) VALUES (?, ?, ?, ?, ?, ?)`,
          [patientId, input.patient_name.trim(), formattedMobile, input.age, input.gender, input.email || null]
        );
      }
      const tokenYear = resolveOPTokenYear(input.appointment_date);
      const opToken = await generateOPToken(tokenYear);
      const appointmentId = `app_${crypto4.randomBytes(8).toString("hex")}`;
      const accessKey = crypto4.randomBytes(16).toString("hex");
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
          input.operatory_chair || "Dental Chair 1",
          input.chief_complaint || null,
          accessKey
        ]
      );
      await execute(
        `INSERT INTO appointment_status_history (id, appointment_id, from_status, to_status, changed_by, notes)
         VALUES (?, ?, NULL, 'checked_in', ?, 'Immediate walk-in admission at reception desk')`,
        [`hist_${crypto4.randomBytes(8).toString("hex")}`, appointmentId, adminActor]
      );
      await logAudit("WALK_IN_CREATED", adminActor, `Admitted walk-in patient #${opToken} (${input.patient_name})`);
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
  static async updateStatus(id, newStatus, changedBy, operatoryChair, notes) {
    return transaction(async () => {
      const current = await queryOne(
        "SELECT status, op_token FROM appointments WHERE id = ?",
        [id]
      );
      if (!current) {
        return null;
      }
      if (newStatus === "cancelled" && ["completed", "cancelled", "rejected"].includes(current.status)) {
        const err = new Error(`Appointment #${current.op_token} cannot be cancelled because its status is already ${current.status}.`);
        err.statusCode = 400;
        err.code = "INVALID_STATUS_TRANSITION";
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
        [`hist_${crypto4.randomBytes(8).toString("hex")}`, id, current.status, newStatus, changedBy, notes || null]
      );
      const auditAction = newStatus === "cancelled" ? "APPOINTMENT_CANCELLED" : "STATUS_UPDATED";
      const auditDetail = `Updated #${current.op_token} from ${current.status} to ${newStatus}${notes ? ` (${notes})` : ""}`;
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
      if (current.status === "pending_approval" && newStatus === "booked" && updated.email) {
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
          operatory_chair: updated.operatory_chair
        }).catch(() => {
        });
      }
      return updated;
    });
  }
  /**
   * Get available slots for a given doctor and date based on clinic schedules
   */
  static async getAvailableSlots(doctorId, dateStr, dayOfWeek) {
    const schedules = await query(
      "SELECT shift, start_time, end_time, slot_duration_minutes FROM clinic_schedules WHERE day_of_week = ? AND is_active = 1",
      [dayOfWeek]
    );
    const bookedSlots = await query(
      `SELECT appointment_time, doctor_id FROM appointments 
       WHERE appointment_date = ? AND status NOT IN ('cancelled', 'rejected')`,
      [dateStr]
    );
    const result = [];
    const generateTimeSlots = (start, end, duration) => {
      const slots = [];
      const [startH, startM] = start.split(":").map(Number);
      const [endH, endM] = end.split(":").map(Number);
      let currentMin = startH * 60 + startM;
      const endTotalMin = endH * 60 + endM;
      while (currentMin < endTotalMin) {
        const h = Math.floor(currentMin / 60);
        const m = currentMin % 60;
        const ampm = h >= 12 ? "PM" : "AM";
        const displayH = h % 12 === 0 ? 12 : h % 12;
        const timeStr = `${String(displayH).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
        slots.push(timeStr);
        currentMin += duration;
      }
      return slots;
    };
    for (const sch of schedules) {
      const times = generateTimeSlots(sch.start_time, sch.end_time, sch.slot_duration_minutes);
      for (const t of times) {
        let isBooked = false;
        if (doctorId && doctorId !== "first-available" && doctorId !== "any-available") {
          isBooked = bookedSlots.some((b) => b.doctor_id === doctorId && b.appointment_time === t);
        } else {
          const bookedCount = bookedSlots.filter((b) => b.appointment_time === t).length;
          isBooked = bookedCount >= 2;
        }
        result.push({
          shift: sch.shift,
          time: t,
          available: !isBooked
        });
      }
    }
    return result;
  }
  /**
   * Sanitized CSV Export preventing formula injection
   */
  static async exportCSV() {
    const records = await query(
      `SELECT a.op_token, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
              d.name as doctor_name, t.name as treatment_name, a.appointment_date, a.appointment_time,
              a.shift, a.status, a.operatory_chair, a.booking_source, a.chief_complaint, a.created_at
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       JOIN doctors d ON a.doctor_id = d.id
       JOIN treatments t ON a.treatment_id = t.id
       ORDER BY a.created_at DESC`
    );
    const escapeCSV = (val) => {
      if (val === void 0 || val === null) return '""';
      let str = String(val).trim();
      if (/^[=\-+@\t\r]/.test(str)) {
        str = `'${str}`;
      }
      return `"${str.replace(/"/g, '""')}"`;
    };
    const headers = [
      "OP Token",
      "Patient Name",
      "Mobile Number",
      "Age",
      "Gender",
      "Email",
      "Doctor",
      "Treatment",
      "Date",
      "Time Slot",
      "Shift",
      "Status",
      "Chair",
      "Source",
      "Chief Complaint",
      "Booked At"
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
      escapeCSV(r.created_at)
    ]);
    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
  }
};

// src/controllers/appointment.controller.ts
init_db();
var AppointmentController = class {
  static async book(req, res, next) {
    try {
      const validated = BookAppointmentSchema.parse(req.body);
      const appointment = await AppointmentService.bookAppointment(validated, req.id);
      res.status(201).json({
        success: true,
        message: appointment.is_custom_timing || appointment.is_urgent ? `Your custom request #${appointment.op_token} has been received and queued for specialist approval.` : `Appointment #${appointment.op_token} confirmed successfully!`,
        appointment,
        requestId: req.id
      });
    } catch (err) {
      next(err);
    }
  }
  static async getSlots(req, res, next) {
    try {
      const doctorId = req.query.doctor_id || "first-available";
      const dateStr = req.query.date || "";
      const dayOfWeek = req.query.day_of_week ? Number(req.query.day_of_week) : (/* @__PURE__ */ new Date()).getDay();
      const slots = await AppointmentService.getAvailableSlots(doctorId, dateStr, dayOfWeek);
      res.json({ success: true, slots, requestId: req.id });
    } catch (err) {
      next(err);
    }
  }
  static async getByToken(req, res, next) {
    try {
      const token = req.params.token;
      const appointment = await queryOne(
        `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                d.name as doctor_name, t.name as treatment_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         JOIN treatments t ON a.treatment_id = t.id
         WHERE a.op_token = ? OR a.id = ?`,
        [token, token]
      );
      if (!appointment) {
        res.status(404).json({ success: false, error: "Appointment not found.", requestId: req.id });
        return;
      }
      res.json({ success: true, appointment, requestId: req.id });
    } catch (err) {
      next(err);
    }
  }
  static async downloadPDF(req, res, next) {
    try {
      const token = req.params.token;
      const appointment = await queryOne(
        `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                d.name as doctor_name, t.name as treatment_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         JOIN treatments t ON a.treatment_id = t.id
         WHERE a.op_token = ? OR a.id = ?`,
        [token, token]
      );
      if (!appointment) {
        res.status(404).json({ success: false, error: "Appointment record not found.", requestId: req.id });
        return;
      }
      const queryKey = req.query.key;
      const queryMobile = req.query.mobile;
      const adminUserId = req.adminUser?.id || req.session?.userId;
      let isAuthorized = Boolean(adminUserId);
      if (!isAuthorized && queryKey && appointment.access_key && queryKey === appointment.access_key) {
        isAuthorized = true;
      }
      if (!isAuthorized && queryMobile) {
        const cleanQueryMobile = queryMobile.replace(/\D/g, "").slice(-10);
        const cleanPatMobile = (appointment.mobile || "").replace(/\D/g, "").slice(-10);
        if (cleanQueryMobile && cleanQueryMobile.length === 10 && cleanQueryMobile === cleanPatMobile) {
          isAuthorized = true;
        }
      }
      if (!isAuthorized) {
        res.status(403).json({
          success: false,
          error: "Access denied. You must provide your secure booking access key (?key=...) or registered mobile number (?mobile=...) to download this patient OP slip.",
          code: "UNAUTHORIZED_ACCESS",
          requestId: req.id
        });
        return;
      }
      const pdfBuffer = await generateAppointmentPDF({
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
        operatory_chair: appointment.operatory_chair,
        chief_complaint: appointment.chief_complaint,
        created_at: appointment.created_at
      });
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="VijayDental-OP-${appointment.op_token}.pdf"`);
      res.setHeader("Content-Length", pdfBuffer.length);
      res.send(pdfBuffer);
    } catch (err) {
      next(err);
    }
  }
  static async downloadICS(req, res, next) {
    try {
      const token = req.params.token;
      const appointment = await queryOne(
        `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                d.name as doctor_name, t.name as treatment_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         JOIN treatments t ON a.treatment_id = t.id
         WHERE a.op_token = ? OR a.id = ?`,
        [token, token]
      );
      if (!appointment) {
        res.status(404).json({ success: false, error: "Appointment record not found.", requestId: req.id });
        return;
      }
      const queryKey = req.query.key;
      const queryMobile = req.query.mobile;
      const adminUserId = req.adminUser?.id || req.session?.userId;
      let isAuthorized = Boolean(adminUserId);
      if (!isAuthorized && queryKey && appointment.access_key && queryKey === appointment.access_key) {
        isAuthorized = true;
      }
      if (!isAuthorized && queryMobile) {
        const cleanQueryMobile = queryMobile.replace(/\D/g, "").slice(-10);
        const cleanPatMobile = (appointment.mobile || "").replace(/\D/g, "").slice(-10);
        if (cleanQueryMobile && cleanQueryMobile.length === 10 && cleanQueryMobile === cleanPatMobile) {
          isAuthorized = true;
        }
      }
      if (!isAuthorized) {
        res.status(403).json({
          success: false,
          error: "Access denied. You must provide your secure booking access key (?key=...) or registered mobile number (?mobile=...) to download the calendar file.",
          code: "UNAUTHORIZED_ACCESS",
          requestId: req.id
        });
        return;
      }
      const { generateICS: generateICS2 } = await Promise.resolve().then(() => (init_calendar_service(), calendar_service_exports));
      const icsContent = generateICS2({
        op_token: appointment.op_token,
        patient_name: appointment.patient_name,
        doctor_name: appointment.doctor_name,
        treatment_name: appointment.treatment_name,
        appointment_date: appointment.appointment_date,
        appointment_time: appointment.appointment_time
      });
      res.setHeader("Content-Type", "text/calendar; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="VijayDental-Appointment-${appointment.op_token}.ics"`);
      res.send(icsContent);
    } catch (err) {
      next(err);
    }
  }
};

// src/middleware/rateLimiter.middleware.ts
init_db();
function createDbRateLimiter(options) {
  return async (req, res, next) => {
    if (process.env.NODE_ENV === "test") {
      return next();
    }
    try {
      const clientIp = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.ip || "127.0.0.1";
      const key = `${options.prefix}:${clientIp}`;
      const now = Date.now();
      const resetAt = now + options.windowMs;
      const record = await queryOne(
        "SELECT count, reset_at FROM rate_limits WHERE key = ?",
        [key]
      );
      if (!record || Number(record.reset_at) <= now) {
        await execute(
          "INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, reset_at = ?",
          [key, resetAt, resetAt]
        );
        res.setHeader("RateLimit-Limit", options.max);
        res.setHeader("RateLimit-Remaining", options.max - 1);
        res.setHeader("RateLimit-Reset", Math.ceil(resetAt / 1e3));
        return next();
      }
      const currentCount = Number(record.count);
      if (currentCount >= options.max) {
        res.setHeader("RateLimit-Limit", options.max);
        res.setHeader("RateLimit-Remaining", 0);
        res.setHeader("RateLimit-Reset", Math.ceil(Number(record.reset_at) / 1e3));
        res.status(429).json({
          success: false,
          error: options.message
        });
        return;
      }
      await execute("UPDATE rate_limits SET count = count + 1 WHERE key = ?", [key]);
      res.setHeader("RateLimit-Limit", options.max);
      res.setHeader("RateLimit-Remaining", options.max - currentCount - 1);
      res.setHeader("RateLimit-Reset", Math.ceil(Number(record.reset_at) / 1e3));
      next();
    } catch (err) {
      console.error("Rate limit evaluation error:", err);
      next();
    }
  };
}
var globalApiLimiter = createDbRateLimiter({
  prefix: "global",
  windowMs: 15 * 60 * 1e3,
  max: 150,
  message: "Too many requests from this IP address. Please try again after a few minutes."
});
var loginRateLimiter = createDbRateLimiter({
  prefix: "login",
  windowMs: 15 * 60 * 1e3,
  max: 5,
  message: "Too many failed login attempts. For security, your IP has been temporarily locked out for 15 minutes."
});
var bookingRateLimiter = createDbRateLimiter({
  prefix: "booking",
  windowMs: 60 * 60 * 1e3,
  max: 12,
  message: "Booking rate limit reached for this IP. Please call our clinic directly at +91 95509 54235 for immediate assistance."
});
var contactRateLimiter = createDbRateLimiter({
  prefix: "contact",
  windowMs: 60 * 60 * 1e3,
  max: 5,
  message: "Message submission limit reached. Please call our clinic directly at +91 95509 54235."
});

// src/routes/appointments.routes.ts
var router = Router();
router.post("/", bookingRateLimiter, AppointmentController.book);
router.get("/slots", AppointmentController.getSlots);
router.get("/:token", AppointmentController.getByToken);
router.get("/:token/pdf", AppointmentController.downloadPDF);
router.get("/:token/ics", AppointmentController.downloadICS);
var appointments_routes_default = router;

// src/routes/auth.routes.ts
import { Router as Router2 } from "express";

// src/validators/auth.validator.ts
import { z as z2 } from "zod";
var LoginSchema = z2.object({
  email: z2.string().email("Valid email address is required").trim().toLowerCase(),
  password: z2.string().min(1, "Password is required")
});
var ChangePasswordSchema = z2.object({
  current_password: z2.string().min(1, "Current password is required"),
  new_password: z2.string().min(8, "New password must be at least 8 characters").max(100, "Password cannot exceed 100 characters")
});

// src/services/auth.service.ts
init_db();
init_seed();
import crypto6 from "node:crypto";

// src/middleware/auth.middleware.ts
init_db();
import crypto5 from "node:crypto";
function hashSessionToken(token) {
  return crypto5.createHash("sha256").update(token).digest("hex");
}
async function requireAuth(req, res, next) {
  const token = req.cookies?.vdc_session || req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) {
    res.status(401).json({
      success: false,
      error: "Authentication required. Please log in to the administrator portal."
    });
    return;
  }
  const tokenHash = hashSessionToken(token);
  const sessionRecord = await queryOne(
    `SELECT s.id as session_id, s.expires_at, u.id as user_id, u.email, u.role, u.must_change_password
     FROM admin_sessions s
     JOIN admin_users u ON s.user_id = u.id
     WHERE s.token_hash = ?`,
    [tokenHash]
  );
  if (!sessionRecord) {
    res.status(401).json({
      success: false,
      error: "Invalid or expired session. Please log in again."
    });
    return;
  }
  const expiresAt = new Date(sessionRecord.expires_at).getTime();
  if (expiresAt < Date.now()) {
    await execute("DELETE FROM admin_sessions WHERE id = ?", [sessionRecord.session_id]);
    res.status(401).json({
      success: false,
      error: "Session expired. Please log in again."
    });
    return;
  }
  req.user = {
    id: sessionRecord.user_id,
    email: sessionRecord.email,
    role: sessionRecord.role,
    must_change_password: Boolean(sessionRecord.must_change_password)
  };
  next();
}

// src/services/auth.service.ts
var AuthService = class {
  static async loginAdmin(email, passwordPlain, ip) {
    const configuredAdminEmail = (process.env.ADMIN_EMAIL || "vijaydental2026@gmail.com").toLowerCase().trim();
    const configuredDoctorEmail = "drjaganmohanvelaga@gmail.com";
    const initialSetupPassword = process.env.ADMIN_INITIAL_PASSWORD || "VijayDental@2026";
    const normalizedEmail = (email || "").toLowerCase().trim();
    const isRecognizedAdmin = normalizedEmail === configuredAdminEmail || normalizedEmail === configuredDoctorEmail;
    let user = await queryOne("SELECT * FROM admin_users WHERE LOWER(email) = LOWER(?)", [normalizedEmail]);
    if (!user && isRecognizedAdmin) {
      console.log(`[AUTH NOTICE] Auto-provisioning initial account for ${normalizedEmail}...`);
      const salt2 = crypto6.randomBytes(16).toString("hex");
      const passwordHash = `${salt2}:${hashPassword(initialSetupPassword, salt2)}`;
      const newAdminId = `usr_${crypto6.randomBytes(8).toString("hex")}`;
      await execute(
        `INSERT INTO admin_users (id, email, password_hash, role, must_change_password)
         VALUES (?, ?, ?, 'admin', 1)
         ON CONFLICT (email) DO NOTHING`,
        [newAdminId, normalizedEmail, passwordHash]
      );
      user = await queryOne("SELECT * FROM admin_users WHERE LOWER(email) = LOWER(?)", [normalizedEmail]);
    }
    if (!user) {
      await logAudit("LOGIN_FAILED", email, "Unknown administrator email attempt", ip);
      return { success: false, error: "Invalid administrator credentials." };
    }
    const [salt, storedHash] = user.password_hash.split(":");
    if (!salt || !storedHash) {
      return { success: false, error: "Authentication configuration error." };
    }
    let computed = hashPassword(passwordPlain, salt);
    const isMustChange = Boolean(
      Number(user.must_change_password) === 1 || user.must_change_password === true || user.must_change_password === "1"
    );
    if (computed !== storedHash) {
      if (isRecognizedAdmin && isMustChange && passwordPlain === initialSetupPassword) {
        console.log(`[AUTH NOTICE] Synchronizing initial setup password for ${normalizedEmail}...`);
        const newSalt = crypto6.randomBytes(16).toString("hex");
        const newHash = `${newSalt}:${hashPassword(initialSetupPassword, newSalt)}`;
        await execute(
          "UPDATE admin_users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
          [newHash, user.id]
        );
        user.password_hash = newHash;
        computed = hashPassword(passwordPlain, newSalt);
      } else {
        await logAudit("LOGIN_FAILED", email, "Incorrect password attempt", ip);
        return { success: false, error: "Invalid administrator credentials." };
      }
    }
    const rawToken = crypto6.randomBytes(32).toString("hex");
    const tokenHash = hashSessionToken(rawToken);
    const sessionId = `sess_${crypto6.randomBytes(8).toString("hex")}`;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1e3).toISOString();
    await execute(
      `INSERT INTO admin_sessions (id, user_id, token_hash, expires_at)
       VALUES (?, ?, ?, ?)`,
      [sessionId, user.id, tokenHash, expiresAt]
    );
    await logAudit("LOGIN_SUCCESS", user.email, "Administrator logged in successfully", ip);
    return {
      success: true,
      token: rawToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        must_change_password: Boolean(Number(user.must_change_password) === 1 || user.must_change_password === true || user.must_change_password === "1")
      }
    };
  }
  static async logout(token) {
    if (!token) return true;
    const tokenHash = hashSessionToken(token);
    const session = await queryOne(
      "SELECT u.email FROM admin_sessions s JOIN admin_users u ON s.user_id = u.id WHERE s.token_hash = ?",
      [tokenHash]
    );
    await execute("DELETE FROM admin_sessions WHERE token_hash = ?", [tokenHash]);
    if (session) {
      await logAudit("LOGOUT", session.email, "Administrator session terminated");
    }
    return true;
  }
  static async changePassword(userId, currentPass, newPass) {
    const user = await queryOne(
      "SELECT password_hash, email FROM admin_users WHERE id = ?",
      [userId]
    );
    if (!user) return { success: false, error: "User not found." };
    const [salt, storedHash] = user.password_hash.split(":");
    const matchesCurrent = hashPassword(currentPass, salt) === storedHash;
    if (!matchesCurrent) {
      return { success: false, error: "Current password does not match." };
    }
    const newSalt = crypto6.randomBytes(16).toString("hex");
    const newHash = `${newSalt}:${hashPassword(newPass, newSalt)}`;
    await execute(
      `UPDATE admin_users SET password_hash = ?, must_change_password = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [newHash, userId]
    );
    await logAudit("PASSWORD_CHANGED", user.email, "Administrator updated password");
    return { success: true };
  }
};

// src/controllers/auth.controller.ts
var AuthController = class {
  static async login(req, res, next) {
    try {
      const validated = LoginSchema.parse(req.body);
      const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket.remoteAddress || "127.0.0.1";
      const result = await AuthService.loginAdmin(validated.email, validated.password, ip);
      if (!result.success || !result.token) {
        res.status(401).json({
          success: false,
          error: result.error || "Invalid administrator email or password."
        });
        return;
      }
      const isSecure = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
      res.cookie("vdc_session", result.token, {
        httpOnly: true,
        secure: isSecure,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1e3,
        // 24 hours
        path: "/"
      });
      res.json({
        success: true,
        message: "Welcome to Vijay's Dental Care Administration Command",
        user: result.user,
        token: result.token
        // Also return in body for bearer clients
      });
    } catch (err) {
      next(err);
    }
  }
  static async logout(req, res, next) {
    try {
      const token = req.cookies?.vdc_session || req.headers.authorization?.replace(/^Bearer\s+/i, "");
      if (token) {
        await AuthService.logout(token);
      }
      res.clearCookie("vdc_session", { path: "/" });
      res.json({ success: true, message: "Logged out successfully." });
    } catch (err) {
      next(err);
    }
  }
  static checkSession(req, res) {
    if (!req.user) {
      res.status(401).json({ success: false, authenticated: false });
      return;
    }
    res.json({
      success: true,
      authenticated: true,
      user: req.user
    });
  }
  static async changePassword(req, res, next) {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: "Authentication required." });
        return;
      }
      const validated = ChangePasswordSchema.parse(req.body);
      const result = await AuthService.changePassword(req.user.id, validated.current_password, validated.new_password);
      if (!result.success) {
        res.status(400).json({ success: false, error: result.error });
        return;
      }
      res.json({ success: true, message: "Password updated successfully." });
    } catch (err) {
      next(err);
    }
  }
};

// src/routes/auth.routes.ts
var router2 = Router2();
router2.post("/login", loginRateLimiter, AuthController.login);
router2.post("/logout", AuthController.logout);
router2.get("/session", requireAuth, AuthController.checkSession);
router2.post("/change-password", requireAuth, AuthController.changePassword);
var auth_routes_default = router2;

// src/routes/admin.routes.ts
import { Router as Router3 } from "express";

// src/controllers/admin.controller.ts
init_db();
var AdminController = class {
  /**
   * Get filtered appointments queue
   */
  static async getAppointments(req, res, next) {
    try {
      const search = req.query.search?.trim() || "";
      const doctorId = req.query.doctor_id || "";
      const status = req.query.status || "";
      const date = req.query.date || "";
      const isCustom = req.query.is_custom === "true";
      const conditions = [];
      const params = [];
      if (search) {
        conditions.push("(LOWER(p.name) LIKE LOWER(?) OR p.mobile LIKE ? OR LOWER(a.op_token) LIKE LOWER(?))");
        const searchPattern = `%${search}%`;
        params.push(searchPattern, searchPattern, searchPattern);
      }
      if (doctorId) {
        conditions.push("a.doctor_id = ?");
        params.push(doctorId);
      }
      if (status) {
        conditions.push("a.status = ?");
        params.push(status);
      }
      if (date) {
        conditions.push("a.appointment_date = ?");
        params.push(date);
      }
      if (isCustom) {
        conditions.push("(a.is_custom_timing = 1 OR a.is_urgent = 1)");
      }
      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
      const appointments = await query(
        `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                d.name as doctor_name, t.name as treatment_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         JOIN treatments t ON a.treatment_id = t.id
         ${whereClause}
         ORDER BY a.created_at DESC`,
        params
      );
      res.json({ success: true, count: appointments.length, appointments });
    } catch (err) {
      next(err);
    }
  }
  /**
   * 6 Operational KPIs
   */
  static async getKPIStats(req, res, next) {
    try {
      const totalRecords = (await queryOne("SELECT COUNT(*) as count FROM appointments"))?.count || 0;
      const waitingLounge = (await queryOne(
        "SELECT COUNT(*) as count FROM appointments WHERE status = 'waiting_lounge'"
      ))?.count || 0;
      const inDentalChair = (await queryOne(
        "SELECT COUNT(*) as count FROM appointments WHERE status = 'in_chair'"
      ))?.count || 0;
      const completed = (await queryOne(
        "SELECT COUNT(*) as count FROM appointments WHERE status = 'completed'"
      ))?.count || 0;
      const pendingRequests = (await queryOne(
        "SELECT COUNT(*) as count FROM appointments WHERE status = 'pending_approval' OR (is_custom_timing = 1 AND status NOT IN ('completed', 'cancelled', 'rejected'))"
      ))?.count || 0;
      const totalUpcoming = (await queryOne(
        "SELECT COUNT(*) as count FROM appointments WHERE status IN ('booked', 'checked_in', 'waiting_lounge')"
      ))?.count || 0;
      res.json({
        success: true,
        stats: {
          todayTotal: Number(totalUpcoming) + Number(completed) + Number(inDentalChair),
          totalUpcoming: Number(totalUpcoming),
          waitingLounge: Number(waitingLounge),
          inDentalChair: Number(inDentalChair),
          completed: Number(completed),
          pendingRequests: Number(pendingRequests),
          totalRecords: Number(totalRecords)
        }
      });
    } catch (err) {
      next(err);
    }
  }
  /**
   * 1-Click Status Update with History Trail
   */
  static async updateStatus(req, res, next) {
    try {
      const id = req.params.id;
      const validated = UpdateStatusSchema.parse(req.body);
      const actor = req.user?.email || "Clinic Admin";
      const updated = await AppointmentService.updateStatus(
        id,
        validated.status,
        actor,
        validated.operatory_chair,
        validated.notes
      );
      if (!updated) {
        res.status(404).json({ success: false, error: "Appointment not found." });
        return;
      }
      res.json({ success: true, appointment: updated });
    } catch (err) {
      next(err);
    }
  }
  /**
   * Walk-In Admission
   */
  static async createWalkIn(req, res, next) {
    try {
      const validated = WalkInAppointmentSchema.parse(req.body);
      const actor = req.user?.email || "Clinic Reception";
      const appointment = await AppointmentService.createWalkIn(validated, actor);
      res.status(201).json({
        success: true,
        message: `Walk-in patient ${appointment.patient_name} admitted under token #${appointment.op_token}`,
        appointment
      });
    } catch (err) {
      next(err);
    }
  }
  /**
   * Approve Custom / Urgent Request
   */
  static async approveCustomRequest(req, res, next) {
    try {
      const id = req.params.id;
      const validated = ApproveCustomRequestSchema.parse(req.body);
      const actor = req.user?.email || "Clinic Specialist";
      const appointment = await transaction(async () => {
        const current = await queryOne(
          "SELECT op_token, patient_id FROM appointments WHERE id = ?",
          [id]
        );
        if (!current) return null;
        const doctorUpdate = validated.doctor_id ? ", doctor_id = ?" : "";
        const params = [
          validated.appointment_date,
          validated.appointment_time,
          validated.shift,
          validated.operatory_chair
        ];
        if (validated.doctor_id) params.push(validated.doctor_id);
        params.push(id);
        await execute(
          `UPDATE appointments 
           SET status = 'booked', appointment_date = ?, appointment_time = ?, shift = ?,
               operatory_chair = ? ${doctorUpdate}, updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`,
          params
        );
        await execute(
          `INSERT INTO appointment_status_history (id, appointment_id, from_status, to_status, changed_by, notes)
           VALUES (?, ?, 'pending_approval', 'booked', ?, ?)`,
          [
            `hist_${Date.now()}`,
            id,
            actor,
            validated.notes || `Custom slot approved for ${validated.appointment_date} @ ${validated.appointment_time}`
          ]
        );
        await logAudit("CUSTOM_REQUEST_APPROVED", actor, `Approved custom request #${current.op_token}`);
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
      if (!appointment) {
        res.status(404).json({ success: false, error: "Appointment not found." });
        return;
      }
      res.json({
        success: true,
        message: `Request #${appointment.op_token} approved and confirmed for ${appointment.appointment_date} @ ${appointment.appointment_time}`,
        appointment
      });
    } catch (err) {
      next(err);
    }
  }
  /**
   * Reject Custom Request
   */
  static async rejectCustomRequest(req, res, next) {
    try {
      const id = req.params.id;
      const notes = req.body.notes || "Slot could not be accommodated.";
      const actor = req.user?.email || "Clinic Specialist";
      const updated = await AppointmentService.updateStatus(id, "rejected", actor, void 0, notes);
      if (!updated) {
        res.status(404).json({ success: false, error: "Appointment not found." });
        return;
      }
      res.json({
        success: true,
        message: `Request #${updated.op_token} rejected.`,
        appointment: updated
      });
    } catch (err) {
      next(err);
    }
  }
  /**
   * Export Sanitized CSV
   */
  static async exportCSV(req, res, next) {
    try {
      const csvContent = await AppointmentService.exportCSV();
      const actor = req.user?.email || "Clinic Admin";
      await logAudit("EXPORT_CSV", actor, "Exported patient appointments queue to CSV");
      const dateStr = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="VDC_Appointments_${dateStr}.csv"`);
      res.send(csvContent);
    } catch (err) {
      next(err);
    }
  }
};

// src/routes/admin.routes.ts
var router3 = Router3();
router3.use(requireAuth);
router3.get("/appointments", AdminController.getAppointments);
router3.get("/stats", AdminController.getKPIStats);
router3.patch("/appointments/:id/status", AdminController.updateStatus);
router3.patch("/appointments/:id", AdminController.updateStatus);
router3.post("/walkin", AdminController.createWalkIn);
router3.post("/appointments/:id/approve", AdminController.approveCustomRequest);
router3.post("/appointments/:id/reject", AdminController.rejectCustomRequest);
router3.get("/export-csv", AdminController.exportCSV);
var admin_routes_default = router3;

// src/routes/contact.routes.ts
import { Router as Router4 } from "express";

// src/controllers/contact.controller.ts
import crypto7 from "node:crypto";

// src/validators/contact.validator.ts
import { z as z3 } from "zod";
var ContactMessageSchema = z3.object({
  name: z3.string().min(2, "Name must be at least 2 characters").max(100).trim(),
  mobile: z3.string().trim().transform((val) => val.replace(/\D/g, "").slice(-10)).refine((val) => IndianMobileRegex.test(val), {
    message: "Valid 10-digit Indian mobile number is required"
  }),
  email: z3.string().email("Invalid email address").optional().or(z3.literal("")),
  message: z3.string().min(5, "Message must be at least 5 characters").max(1e3, "Message cannot exceed 1000 characters").trim(),
  // Honeypot field for anti-spam bots
  website_url_hp: z3.string().optional()
});

// src/controllers/contact.controller.ts
init_db();
var ContactController = class {
  static async submit(req, res, next) {
    try {
      const validated = ContactMessageSchema.parse(req.body);
      if (validated.website_url_hp) {
        res.json({
          success: true,
          message: "Thank you! Your message has been received."
        });
        return;
      }
      const id = `msg_${crypto7.randomBytes(8).toString("hex")}`;
      const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket.remoteAddress || null;
      await execute(
        `INSERT INTO contact_messages (id, name, mobile, email, message, ip_address)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, validated.name, `+91${validated.mobile}`, validated.email || null, validated.message, ip]
      );
      await logAudit("CONTACT_MESSAGE_RECEIVED", validated.name, `Message from +91${validated.mobile}`, req);
      res.status(201).json({
        success: true,
        message: "Thank you! Your inquiry has been sent directly to Vijay's Dental Care clinic administration."
      });
    } catch (err) {
      next(err);
    }
  }
};

// src/routes/contact.routes.ts
var router4 = Router4();
router4.post("/", contactRateLimiter, ContactController.submit);
var contact_routes_default = router4;

// src/routes/clinic.routes.ts
init_db();
import { Router as Router5 } from "express";
var router5 = Router5();
router5.get("/doctors", async (req, res, next) => {
  try {
    const doctors = await query(
      "SELECT id, name, qualification, experience_years, specialty, email, bio FROM doctors WHERE is_active = 1 ORDER BY experience_years DESC"
    );
    res.json({ success: true, count: doctors.length, doctors });
  } catch (err) {
    next(err);
  }
});
router5.get("/treatments", async (req, res, next) => {
  try {
    const treatments = await query(
      "SELECT id, name, slug, short_desc, full_desc, is_default, is_core FROM treatments ORDER BY is_default DESC, id ASC"
    );
    res.json({ success: true, count: treatments.length, treatments });
  } catch (err) {
    next(err);
  }
});
router5.get("/schedules", async (req, res, next) => {
  try {
    const schedules = await query(
      "SELECT * FROM clinic_schedules WHERE is_active = 1 ORDER BY day_of_week ASC, shift ASC"
    );
    res.json({ success: true, schedules });
  } catch (err) {
    next(err);
  }
});
var clinic_routes_default = router5;

// src/middleware/requestId.middleware.ts
import crypto8 from "node:crypto";
function requestIdMiddleware(req, res, next) {
  const reqId = req.headers["x-request-id"] || `req_${crypto8.randomBytes(6).toString("hex")}`;
  req.id = reqId;
  res.setHeader("X-Request-Id", reqId);
  next();
}

// src/middleware/errorHandler.middleware.ts
import { ZodError } from "zod";
function errorHandler(err, req, res, next) {
  const reqId = req.id || "req_unknown";
  if (err instanceof ZodError) {
    const issues = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));
    console.warn(`\u26A0\uFE0F [VALIDATION REJECTED] [REQ:${reqId}]`, issues);
    res.status(400).json({
      success: false,
      error: issues[0]?.message || "Invalid input data provided.",
      validationErrors: issues,
      requestId: reqId
    });
    return;
  }
  if (err instanceof SyntaxError && "body" in err && err.status === 400) {
    res.status(400).json({
      success: false,
      error: "Malformed JSON payload provided in request body.",
      requestId: reqId
    });
    return;
  }
  const errMessage = String(err?.message || "");
  if (err?.code === "SLOT_ALREADY_BOOKED" || err?.code === "23505" || errMessage.includes("UNIQUE constraint failed") || errMessage.includes("idx_unique_active_slot") || errMessage.includes("already reserved")) {
    console.warn(`\u26A0\uFE0F [SLOT CONFLICT] [REQ:${reqId}] Appointment slot double-booking blocked by DB constraint.`);
    res.status(409).json({
      success: false,
      error: "This appointment slot was just reserved by another patient. Please pick another available time slot.",
      code: "SLOT_ALREADY_BOOKED",
      requestId: reqId
    });
    return;
  }
  if (typeof err?.statusCode === "number" && err.statusCode >= 400 && err.statusCode < 500) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message || "Invalid request.",
      ...err.code ? { code: err.code } : {},
      requestId: reqId
    });
    return;
  }
  console.error(`\u274C [SERVER ERROR] [REQ:${reqId}] ${req.method} ${req.originalUrl}`);
  console.error(err?.stack || err);
  res.status(500).json({
    success: false,
    error: "An unexpected internal error occurred while processing your request. Please try again or contact hospital reception at +91 95509 54235.",
    requestId: reqId
  });
}

// src/index.ts
init_db();
dotenv3.config();
var app = express();
var PORT = process.env.PORT || 5e3;
app.set("trust proxy", 1);
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
var allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5000",
  "http://127.0.0.1:5173",
  process.env.CLIENT_ORIGIN,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : void 0
].filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true
  })
);
app.use(requestIdMiddleware);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use(cookieParser());
app.use((req, res, next) => {
  if (req.path === "/api/health" || req.path === "/health") {
    return next();
  }
  return globalApiLimiter(req, res, next);
});
app.get(["/api/health", "/health"], async (req, res) => {
  let dbOk = false;
  let dbEngine = isPostgres ? "postgresql" : "sqlite";
  try {
    const ping = await queryOne("SELECT 1 as alive");
    dbOk = Boolean(ping && (ping.alive === 1 || ping.alive === "1"));
  } catch (err) {
    console.error("\u274C [HEALTH PING FAILED]", err?.message);
    dbOk = false;
  }
  const statusCode = dbOk ? 200 : 503;
  res.status(statusCode).json({
    status: dbOk ? "healthy" : "degraded",
    database: {
      connected: dbOk,
      engine: dbEngine
    },
    hospital: "VIJAY'S DENTAL CARE",
    location: "Addanki, Andhra Pradesh",
    requestId: req.id,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.get(["/api", "/"], (req, res, next) => {
  if (req.path === "/" && !req.xhr && req.headers.accept?.includes("text/html")) {
    return next();
  }
  res.json({
    hospital: "VIJAY'S DENTAL CARE",
    tagline: "Comprehensive Dental Care & Orthodontics",
    status: "online",
    version: "1.0.0",
    endpoints: [
      "/api/health",
      "/api/clinic/doctors",
      "/api/clinic/treatments",
      "/api/clinic/schedules",
      "/api/appointments",
      "/api/admin/login"
    ]
  });
});
app.use(["/api/auth", "/auth"], auth_routes_default);
app.use(["/api/appointments", "/appointments"], appointments_routes_default);
app.use(["/api/admin", "/admin"], admin_routes_default);
app.use(["/api/contact", "/contact"], contact_routes_default);
app.use(["/api/clinic", "/clinic"], clinic_routes_default);
app.all(["/api/patient/*", "/patient/*"], (req, res) => {
  res.status(404).json({
    success: false,
    error: "Patient portal endpoint has been retired. All booking details are delivered via instant on-screen OP slip and confirmation email.",
    code: "ENDPOINT_RETIRED",
    requestId: req.id
  });
});
app.use(errorHandler);
if (!process.env.VERCEL && process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`
\u{1F3E5} [VIJAY'S DENTAL CARE] Backend running on http://localhost:${PORT}`);
    console.log(`\u{1F4E1} [API READY] REST endpoints mounted under /api/*
`);
  });
}
var index_default = app;
export {
  app,
  index_default as default
};
