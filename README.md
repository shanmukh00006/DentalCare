# VIJAY'S DENTAL CARE — Advanced Dental Care & Implant Centre
### Enterprise Clinical Suite & Multi-Doctor Appointment Management System

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x%20%7C%2022.x-green.svg)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF.svg)](https://vitejs.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-WAL%20Mode-003B57.svg)](https://sqlite.org/)
[![Vitest](https://img.shields.io/badge/Vitest-Passing-green.svg)](https://vitest.dev/)

---

## 🏥 Hospital Overview & Clinic Identity

**VIJAY'S DENTAL CARE** is a premier dental healthcare facility and advanced implant centre located in Addanki, Bapatla District, Andhra Pradesh. The clinic is equipped with state-of-the-art diagnostic operatory chairs, digital radiograph imaging, and strict Class-B autoclave sterilization protocols.

- **Clinic Name:** VIJAY'S DENTAL CARE
- **Address:** Bunglow Road, Opposite Sri Chaitanya School, NSP Colony, Addanki, Andhra Pradesh 523201, India
- **Emergency / Reception Phone:** `+91 95509 54235`
- **WhatsApp Support:** `+91 95509 54235` ([wa.me/919550954235](https://wa.me/919550954235))
- **Public / Doctor Contact Email:** `drjaganmohanvelaga@gmail.com`
- **Administrative Login Email:** `vijaydental2026@gmail.com`
- **Administrative Notification Inbox:** `vijaydental2026@gmail.com`
- **Official Google Maps Navigation:** [Directions to Vijay's Dental Care, Addanki](https://www.google.com/maps/dir/?api=1&destination=Bunglow+road,+opp.+sri+chaitanya+school,+NSP+Colony,+Addanki,+Andhra+Pradesh+523201)
- **Payment Policy:** ₹0 Online Advance — 100% In-Clinic Payment (Cash, UPI, GPay, PhonePe, Cards)

---

## 👨‍⚕️ Resident Dental Specialists

Both resident doctors practice on-site and perform all clinical treatments:

1. **Dr. Jaganmohanarao Velaga — MDS (Orthodontics), 14+ Years Clinical Experience**
   - *Specialty:* Orthodontics and Comprehensive Dental Care
   - *Email:* `drjaganmohanvelaga@gmail.com`
   - *Bio:* An experienced dental specialist with more than 14 years of dedicated clinical practice in Addanki, providing comprehensive dental care, orthodontic corrections, and full mouth rehabilitations.

2. **Dr. Kilaru Gayathri — BDS (Dental Surgeon), 9+ Years Clinical Experience**
   - *Specialty:* Dental Surgery and Comprehensive Family Dentistry
   - *Bio:* An experienced dental surgeon with over nine years of dedicated clinical care at Vijay's Dental Care, specializing in root canal treatments, prosthetic crown rehabilitation, third molar surgical extractions, and preventative periodontal therapy.

---

## 🦷 Core Dental Treatments

The clinical catalog offers General Consultation as the default booking procedure plus 6 core treatments:

1. **General Consultation & Oral Health Checkup** *(Default Selection)* — Comprehensive oral examination, tooth chart assessment, and personalized treatment roadmap.
2. **Root Canal Treatment (RCT)** — Painless single-sitting and multi-visit endodontic root canal therapy.
3. **Orthodontic Braces** — Metal braces, tooth-colored ceramic brackets, and clear aligner options.
4. **Crowns and Bridges** — Monolithic zirconia and layered ceramic restorations for damaged or missing teeth.
5. **Dental Implants** — Medical-grade titanium implant solutions with permanent bio-integration.
6. **Wisdom Tooth Extraction** — Atraumatic surgical removal of impacted or painful third molars.
7. **Scaling and Root Planing** — Ultrasonic plaque/tartar cavitation and periodontal therapy.

---

## ⚙️ Architectural Highlights

- **100% Real Relational SQL Layer:** Supports hosted PostgreSQL (Neon, Supabase) for Vercel production serverless deployment, plus SQLite with WAL mode for offline local development. Zero JSON file storage.
- **Atomic Annual OP Token Counter:** Generates hospital-grade outpatient tokens formatted as `VDC-{YEAR}-{COUNTER}` (e.g. `VDC-2026-101`), incremented atomically with zero risk of collision.
- **Hardware-Level Concurrency Protection:** Unique compound SQL partial index `UNIQUE(doctor_id, appointment_date, appointment_time)` prevents double-booking under high parallel loads (verified with 20-request parallel load tests).
- **Watermarked Outpatient (OP) Slip:** Official A4 hospital consultation slip featuring dual micro-watermarks, clinic barcode, QR navigation code, preparation instructions, and PDF download powered by PDFKit.
- **Strict Indian Mobile Validation:** Enforces exact 10-digit mobile numbers starting with 6, 7, 8, or 9.
- **Enterprise Security Middleware:** HTTP-only SameSite session cookies, database-backed rate-limiting on sensitive auth and booking endpoints, Helmet HTTP security headers, and structured audit logs.
- **Private Doctor & Staff Command Portal:** Real-time queue manager (`booked` ➔ `waiting_lounge` ➔ `in_chair` ➔ `completed`), walk-in admission form, instant CSV export, and urgent timing approvals.

---

## 📁 Repository Structure (Monorepo)

```
DentalCare-/
├── client/                     # Frontend Application (React 18 + Vite + Tailwind)
│   ├── public/                 # Static assets (favicons, hospital emblems)
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── booking/        # 4-Step Booking Engine & Slot Matrix
│   │   │   ├── home/           # 10 Strictly ordered homepage sections
│   │   │   ├── layout/         # Header, Footer, MobileStickyBar, ScrollToTop
│   │   │   └── shared/         # Watermarked OP Slip & Modal overlays
│   │   ├── constants/          # Fixed clinic identity, doctors & treatments
│   │   ├── pages/              # 12 Patient & Admin application pages
│   │   ├── services/           # Axios/Fetch API client layer
│   │   ├── types/              # Unified TypeScript definitions
│   │   ├── App.tsx             # Main router & modal state manager
│   │   └── main.tsx            # Entry point with HelmetProvider
│   └── package.json
│
├── server/                     # Backend REST API (Node.js LTS + Express + SQLite)
│   ├── src/
│   │   ├── controllers/        # Express route handlers
│   │   ├── db/                 # SQL Schema, migrations & seed engine
│   │   ├── middleware/         # Auth, RateLimiter, Audit & Error handling
│   │   ├── routes/             # REST API endpoints
│   │   ├── services/           # Business logic (Appointments, PDFKit, Auth, Mail)
│   │   ├── validators/         # Zod request payload schemas
│   │   ├── __tests__/          # Vitest integration and concurrency suite
│   │   └── index.ts            # Application bootstrap & port binding
│   └── package.json
│
├── docs/                       # Comprehensive Technical Documentation
│   ├── DEPLOYMENT.md           # Production PM2, Nginx & SSL setup
│   ├── ENV.md                  # Complete environment variable dictionary
│   └── MAINTENANCE.md          # Backup, restore & operational runbooks
│
├── package.json                # Root npm workspaces manifest
└── README.md                   # Project overview & quickstart
```

---

## 🚀 Quickstart & Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Initialize Database & Seed Baseline Records
```bash
npm run db:seed
```

### 3. Start Development Servers
Runs both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) concurrently:
```bash
npm run dev
```

### 4. Run Automated Test Suite
Executes unit tests, validation tests, and 20-thread concurrency simulations:
```bash
npm run test
```

### 5. Build for Production
```bash
npm run build
```

---

## 🔒 Administrative Access

- **Login URL:** `/admin/login`
- **Default Login Email:** `vijaydental2026@gmail.com`
- **Initial Password:** Set via `ADMIN_INITIAL_PASSWORD` environment variable prior to running `npm run db:seed`. Password change is strictly enforced upon first authentication.

---

## 📄 License & Attribution

Official software system engineered for **VIJAY'S DENTAL CARE**, Addanki, Andhra Pradesh. All clinical branding, doctor credentials, and treatment methodologies are verified clinic assets.
