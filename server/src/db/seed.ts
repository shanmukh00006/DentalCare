import crypto from 'node:crypto';
import dotenv from 'dotenv';
import { execute, queryOne, transaction } from './index.js';
import { runMigrations } from './migrate.js';

dotenv.config();

// Hash password with salt
export function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
}

export async function seedDatabase(): Promise<void> {
  console.log('🌱 [SEED] Starting database seeding...');

  // Ensure migrations are executed first
  await runMigrations();

  await transaction(async () => {
    // 1. Seed Admin User (Reads from env; falls back to initial setup password requiring immediate rotation)
    const adminEmail = (process.env.ADMIN_EMAIL || 'vijaydental2026@gmail.com').toLowerCase().trim();
    const adminInitialPassword = process.env.ADMIN_INITIAL_PASSWORD || 'VijayDental@2026';

    const existingAdmin = await queryOne<{ id: string; must_change_password: number }>(
      'SELECT id, must_change_password FROM admin_users WHERE email = ?',
      [adminEmail]
    );

    if (!existingAdmin) {
      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = `${salt}:${hashPassword(adminInitialPassword, salt)}`;
      const adminId = `usr_${crypto.randomBytes(8).toString('hex')}`;

      await execute(
        `INSERT INTO admin_users (id, email, password_hash, role, must_change_password)
         VALUES (?, ?, ?, 'admin', 1)`,
        [adminId, adminEmail, passwordHash]
      );
      console.log(`✅ [SEED] Initialized administrator account: ${adminEmail} (must change password on 1st login)`);
    } else if (existingAdmin.must_change_password === 1) {
      // If admin has not yet changed initial password, sync to current setup password
      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = `${salt}:${hashPassword(adminInitialPassword, salt)}`;
      await execute('UPDATE admin_users SET password_hash = ? WHERE id = ?', [passwordHash, existingAdmin.id]);
      console.log(`✅ [SEED] Synced setup password for: ${adminEmail}`);
    }

    // Seed Doctor account if not present
    const doctorEmail = 'drjaganmohanvelaga@gmail.com';
    const existingDoctor = await queryOne<{ id: string; must_change_password: number }>(
      'SELECT id, must_change_password FROM admin_users WHERE email = ?',
      [doctorEmail]
    );
    if (!existingDoctor) {
      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = `${salt}:${hashPassword(adminInitialPassword, salt)}`;
      const docAdminId = `usr_${crypto.randomBytes(8).toString('hex')}`;
      await execute(
        `INSERT INTO admin_users (id, email, password_hash, role, must_change_password)
         VALUES (?, ?, ?, 'admin', 1)`,
        [docAdminId, doctorEmail, passwordHash]
      );
      console.log(`✅ [SEED] Initialized doctor administrator account: ${doctorEmail}`);
    } else if (existingDoctor.must_change_password === 1) {
      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = `${salt}:${hashPassword(adminInitialPassword, salt)}`;
      await execute('UPDATE admin_users SET password_hash = ? WHERE id = ?', [passwordHash, existingDoctor.id]);
    }

    // 2. Seed Resident Doctors (Strict clinic credentials from Section 1)
    const doctors = [
      {
        id: 'dr-jaganmohanarao',
        name: 'Dr. Jaganmohanarao Velaga',
        qualification: 'MDS (Orthodontics)',
        experience_years: 14,
        specialty: 'Orthodontics and Comprehensive Dental Care',
        email: 'drjaganmohanvelaga@gmail.com',
        bio: 'An experienced dental specialist with more than 14 years of clinical experience in Addanki, providing comprehensive dental care and orthodontic treatment for patients of different age groups.',
      },
      {
        id: 'dr-kilaru-gayathri',
        name: 'Dr. Kilaru Gayathri',
        qualification: 'BDS (Dental Surgeon)',
        experience_years: 9,
        specialty: 'Dental Surgery and Comprehensive Dental Care',
        email: 'drjaganmohanvelaga@gmail.com',
        bio: "An experienced dental surgeon with more than nine years of dedicated clinical practice at Vijay's Dental Care. Experienced in root canal treatments, prosthetic crown rehabilitation, surgical third molar extractions, preventive periodontal care, orthodontic alignments and family dentistry.",
      },
    ];

    for (const doc of doctors) {
      const exists = await queryOne('SELECT id FROM doctors WHERE id = ?', [doc.id]);
      if (!exists) {
        await execute(
          `INSERT INTO doctors (id, name, qualification, experience_years, specialty, email, bio, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
          [doc.id, doc.name, doc.qualification, doc.experience_years, doc.specialty, doc.email, doc.bio]
        );
      }
    }
    console.log(`✅ [SEED] Verified ${doctors.length} resident doctors.`);

    // 3. Seed Treatments (General Consultation default + 6 Core Treatments)
    const treatments = [
      {
        id: 'consultation',
        name: 'General Consultation & Oral Health Checkup',
        slug: 'general-consultation',
        short_desc: 'Comprehensive oral diagnostic exam, digital radiography review, and expert specialist consultation.',
        full_desc: 'A complete clinical oral examination assessing dental health, gum condition, bite alignment, and mucosal health. Ideal for first-time visitors, regular checkups, and general dental complaints.',
        is_default: 1,
        is_core: 0,
      },
      {
        id: 'rct',
        name: 'Root Canal Treatment (RCT)',
        slug: 'root-canal-treatment',
        short_desc: 'Painless single-sitting and multi-visit root canal therapy subject to clinical assessment.',
        full_desc: 'Endodontic therapy to remove infected tooth pulp, eliminate bacterial infection, and sterilize root canals with biocompatible obturation to save natural teeth.',
        is_default: 0,
        is_core: 1,
      },
      {
        id: 'braces',
        name: 'Orthodontic Braces',
        slug: 'orthodontic-braces',
        short_desc: 'Metal braces, ceramic aesthetic braces, and appropriate clear aligner options.',
        full_desc: 'Corrects crooked, crowded, spaced, or misaligned teeth using metal brackets, tooth-colored ceramic brackets, and digital clear aligners under orthodontic specialist Dr. Jaganmohanarao Velaga.',
        is_default: 0,
        is_core: 1,
      },
      {
        id: 'crowns-bridges',
        name: 'Crowns and Bridges',
        slug: 'crowns-and-bridges',
        short_desc: 'Zirconia, ceramic, and porcelain-fused restorations for damaged or missing teeth.',
        full_desc: 'Fixed dental prosthetics designed to restore structural integrity, chewing strength, and aesthetics for root canal-treated or structurally compromised teeth.',
        is_default: 0,
        is_core: 1,
      },
      {
        id: 'dental-implants',
        name: 'Dental Implants',
        slug: 'dental-implants',
        short_desc: 'Titanium implant solutions for suitable patients after comprehensive clinical assessment.',
        full_desc: 'Permanent tooth replacement utilizing biocompatible titanium fixtures integrated into the jawbone, topped with custom-fabricated lifelike crowns.',
        is_default: 0,
        is_core: 1,
      },
      {
        id: 'wisdom-tooth',
        name: 'Wisdom Tooth Extraction',
        slug: 'wisdom-tooth-extraction',
        short_desc: 'Assessment and surgical removal of impacted or problematic third molars.',
        full_desc: 'Gentle surgical and non-surgical extraction of impacted, painful, or misaligned wisdom teeth to prevent infection, cysts, and crowding of adjacent teeth.',
        is_default: 0,
        is_core: 1,
      },
      {
        id: 'scaling',
        name: 'Scaling and Root Planing',
        slug: 'scaling-and-root-planing',
        short_desc: 'Ultrasonic cleaning, plaque and tartar removal, and deep periodontal cleaning.',
        full_desc: 'Deep ultrasonic periodontal debridement to remove hardened calculus, eradicate subgingival bacteria, and promote firm, healthy gum reattachment.',
        is_default: 0,
        is_core: 1,
      },
    ];

    for (const tr of treatments) {
      const exists = await queryOne('SELECT id FROM treatments WHERE id = ?', [tr.id]);
      if (!exists) {
        await execute(
          `INSERT INTO treatments (id, name, slug, short_desc, full_desc, is_default, is_core)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [tr.id, tr.name, tr.slug, tr.short_desc, tr.full_desc, tr.is_default, tr.is_core]
        );
      }
    }
    console.log(`✅ [SEED] Verified ${treatments.length} clinical treatments.`);

    // 4. Seed Clinic Schedules (Operating shifts strictly per Section 1)
    // Mon-Sat (days 1-6): Morning 09:00 - 14:00, Evening 17:00 - 20:00
    // Sun (day 0): Morning 09:00 - 13:00, Evening CLOSED
    const schedules = [
      // Sunday
      { id: 'sch_sun_morn', day: 0, shift: 'morning', start: '09:00', end: '13:00' },
      // Monday
      { id: 'sch_mon_morn', day: 1, shift: 'morning', start: '09:00', end: '14:00' },
      { id: 'sch_mon_eve',  day: 1, shift: 'evening', start: '17:00', end: '20:00' },
      // Tuesday
      { id: 'sch_tue_morn', day: 2, shift: 'morning', start: '09:00', end: '14:00' },
      { id: 'sch_tue_eve',  day: 2, shift: 'evening', start: '17:00', end: '20:00' },
      // Wednesday
      { id: 'sch_wed_morn', day: 3, shift: 'morning', start: '09:00', end: '14:00' },
      { id: 'sch_wed_eve',  day: 3, shift: 'evening', start: '17:00', end: '20:00' },
      // Thursday
      { id: 'sch_thu_morn', day: 4, shift: 'morning', start: '09:00', end: '14:00' },
      { id: 'sch_thu_eve',  day: 4, shift: 'evening', start: '17:00', end: '20:00' },
      // Friday
      { id: 'sch_fri_morn', day: 5, shift: 'morning', start: '09:00', end: '14:00' },
      { id: 'sch_fri_eve',  day: 5, shift: 'evening', start: '17:00', end: '20:00' },
      // Saturday
      { id: 'sch_sat_morn', day: 6, shift: 'morning', start: '09:00', end: '14:00' },
      { id: 'sch_sat_eve',  day: 6, shift: 'evening', start: '17:00', end: '20:00' },
    ];

    for (const sch of schedules) {
      const exists = await queryOne('SELECT id FROM clinic_schedules WHERE id = ?', [sch.id]);
      if (!exists) {
        await execute(
          `INSERT INTO clinic_schedules (id, day_of_week, shift, start_time, end_time, slot_duration_minutes, is_active)
           VALUES (?, ?, ?, ?, ?, 30, 1)`,
          [sch.id, sch.day, sch.shift, sch.start, sch.end]
        );
      }
    }
    console.log(`✅ [SEED] Verified clinic operating schedules.`);

    // 5. Ensure OP Token counter for current year
    const currentYear = new Date().getFullYear();
    const tokenCounter = await queryOne('SELECT year FROM op_token_counters WHERE year = ?', [currentYear]);
    if (!tokenCounter) {
      await execute('INSERT INTO op_token_counters (year, last_number) VALUES (?, 100)', [currentYear]);
      console.log(`✅ [SEED] Initialized OP token counter for ${currentYear} starting at 100.`);
    }
  });

  console.log('🎉 [SEED] Database successfully seeded with verified clinic records!');
}

// Direct execution support
if (process.argv[1] && (process.argv[1].endsWith('seed.ts') || process.argv[1].endsWith('seed.js'))) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ [SEED] Failed to seed database:', err);
      process.exit(1);
    });
}
