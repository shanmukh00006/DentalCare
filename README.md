# VIJAY'S DENTAL CARE — Addanki, Andhra Pradesh
### Comprehensive Dental Care, Orthodontics & Enterprise Appointment System

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x%20%7C%2022.x-green.svg)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF.svg)](https://vitejs.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-3D%20Hero-black.svg)](https://threejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon%20%7C%20Supabase-336791.svg)](https://www.postgresql.org/)
[![Vitest](https://img.shields.io/badge/Vitest-18%20Passing-green.svg)](https://vitest.dev/)

---

## 🏥 Hospital Overview & Clinic Identity

**VIJAY'S DENTAL CARE** is a trusted dental healthcare facility located in Addanki, Bapatla District, Andhra Pradesh. The clinic is equipped with modern dental operatories and enforces strict autoclave sterilization protocols for every patient.

- **Clinic Name:** VIJAY'S DENTAL CARE
- **Address:** Bunglow Road, Opposite Sri Chaitanya School, NSP Colony, Addanki, Andhra Pradesh 523201, India
- **Emergency / Reception Phone:** `+91 95509 54235`
- **WhatsApp Helpline:** `+91 95509 54235` ([wa.me/919550954235](https://wa.me/919550954235))
- **Public / Doctor Contact Email:** `drjaganmohanvelaga@gmail.com`
- **Administrative Login Email:** `vijaydental2026@gmail.com`
- **Administrative Notification Inbox:** `vijaydental2026@gmail.com`
- **Official Google Maps Navigation:** [Directions to Vijay's Dental Care, Addanki](https://www.google.com/maps/dir/?api=1&destination=Bunglow+road,+opp.+sri+chaitanya+school,+NSP+Colony,+Addanki,+Andhra+Pradesh+523201)
- **Payment Policy:** ₹0 Online Advance — 100% In-Clinic Payment (Cash, UPI, GPay, PhonePe, Cards)

---

## 👨‍⚕️ Resident Dental Specialists

Both resident doctors practice full-time on-site in Addanki and perform all clinical treatments:

1. **Dr. Jaganmohanarao Velaga — MDS (Orthodontics), 14+ Years Clinical Experience**
   - *Specialty:* Orthodontics and Comprehensive Dental Care
   - *Email:* `drjaganmohanvelaga@gmail.com`
   - *Bio:* An experienced dental specialist with more than 14 years of clinical experience in Addanki, providing comprehensive dental care and orthodontic treatment for patients of different age groups.

2. **Dr. Kilaru Gayathri — BDS (Dental Surgeon), 9+ Years Clinical Experience**
   - *Specialty:* Dental Surgery and Comprehensive Dental Care
   - *Bio:* An experienced dental surgeon with more than nine years of dedicated clinical practice at Vijay's Dental Care. Experienced in root canal treatments, prosthetic crown rehabilitation, surgical third molar extractions, preventive periodontal care, orthodontic alignments and family dentistry.

---

## 🦷 Core Dental Treatments

The clinic offers General Consultation as the default booking option plus 6 core treatments:

1. **General Consultation & Oral Health Checkup** *(Default)* — Comprehensive oral examination, tooth chart assessment, and personalized treatment roadmap.
2. **Root Canal Treatment (RCT)** — Painless single-sitting and multi-visit root canal treatment, subject to clinical assessment.
3. **Orthodontic Braces** — Metal braces, ceramic braces and appropriate clear-aligner options.
4. **Crowns and Bridges** — Zirconia and ceramic restorations for damaged or missing teeth.
5. **Dental Implants** — Titanium implant solutions for suitable patients after clinical assessment.
6. **Wisdom Tooth Extraction** — Assessment and surgical removal of impacted or problematic third molars.
7. **Scaling and Root Planing** — Ultrasonic cleaning, plaque/tartar removal, and deep periodontal cleaning.

---

## ⚙️ Key Technical Features

- **Interactive 3D Molar Hero (Three.js):** Custom procedural 3D tooth geometry rendered in real-time with `MeshPhysicalMaterial` clearcoat enamel, studio lighting, teal rim light, sparkle particles, touch/mouse drag rotation, and an automatic fallback for low-power or non-WebGL devices.
- **Hosted PostgreSQL & Local SQLite Dual-Engine:** Dual-driver persistence with hosted PostgreSQL (Neon/Supabase) for Vercel production serverless deployment and SQLite for local development. Includes auto-initialization on cold-start.
- **Hardware-Level Double-Booking Prevention:** Compound partial unique index `idx_unique_active_slot` on `(doctor_id, appointment_date, appointment_time) WHERE status NOT IN ('cancelled', 'rejected')` prevents race-condition double-booking under concurrency.
- **Token Enumeration Protection:** Public OP Slip downloads (`/api/appointments/:token/pdf`) require an unguessable access key (`?key=...`) or verified mobile number (`?mobile=...`), returning HTTP 403 on unauthorized requests.
- **Multi-Channel Confirmation & Calendar Sync:** Instant on-screen OP slip, direct A4 PDF download, one-click `.ics` calendar file download for Google/Apple/Outlook calendars, and automated Nodemailer delivery with attachments.
- **Private Doctor & Staff Command Portal:** Real-time queue manager (`booked` ➔ `waiting_lounge` ➔ `in_chair` ➔ `completed`), walk-in admission, sanitized CSV export with formula injection defense, and custom request approval workflow.
- **Serverless Safe Architecture:** Stateless request flow, database-backed rate limiting, request-ID tracing, and non-blocking notification dispatch with timeout guards.

---

## 🚀 Running Locally

```bash
# 1. Install all dependencies
npm install

# 2. Seed database
npm run db:seed

# 3. Start development servers (Vite client on 5173, Express on 5000)
npm run dev

# 4. Run full test suite (18 tests: unit + integration + concurrency + security)
npm run test

# 5. Typecheck & Build
npm run typecheck
npm run build
```

---

## 🌐 Deploying to Vercel

1. Push code to your GitHub repository (`shanmukh00006/DentalCare`).
2. In the Vercel dashboard:
   - Import the repository.
   - Configure Environment Variables:
     - `DATABASE_URL`: `postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require`
     - `SESSION_SECRET`: `your_random_64_char_secret`
     - `ADMIN_EMAIL`: `vijaydental2026@gmail.com`
     - `ADMIN_INITIAL_PASSWORD`: `your_secure_password`
     - `ADMIN_NOTIFY_EMAIL`: `vijaydental2026@gmail.com`
     - `SMTP_USER`: `your_smtp_email@gmail.com` (optional for live emails)
     - `SMTP_PASS`: `your_smtp_app_password` (optional)
3. Deploy! On cold-start, the server automatically initializes tables and seeds resident doctors, treatments, and op-token counters.
