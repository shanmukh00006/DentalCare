# 🦷 VIJAY'S DENTAL CARE — Advanced Dental Care & Implant Centre

> **Premium Clinical Web Suite & Live Appointment Management Platform**  
> Serving Addanki and surrounding regions in Andhra Pradesh with verified clinical excellence, pain-free dental procedures, and modern healthcare workflows.

[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](LICENSE)

---

## 🏥 Hospital Overview

* **Clinic Name:** VIJAY'S DENTAL CARE
* **Address:** Bunglow Road, Opposite Sri Chaitanya School, NSP Colony, Addanki, Andhra Pradesh – 523201
* **Helpline & Emergency:** `+91 95509 54235`
* **WhatsApp Chat:** `+91 95509 54235`
* **Operating Hours:**
  * **Monday to Saturday (Morning):** `09:00 AM – 02:00 PM`
  * **Monday to Saturday (Evening):** `05:00 PM – 08:00 PM`
  * **Sunday:** `09:00 AM – 01:00 PM` *(Evening closed)*
* **Billing Policy:** ₹0 Online Advance — 100% In-Clinic Payment (Cash, UPI, Card) at Reception.

---

## 👨‍⚕️ Resident Dental Specialists

Both resident doctors perform all core procedures and lead consultation chairs:

1. **Dr. Jaganmohanarao Velaga**
   * **Qualification:** MDS (Orthodontics)
   * **Clinical Experience:** 14+ Years in Addanki
   * **Specialties:** Orthodontic Braces, Smile Alignment, Comprehensive Dental Surgery, Root Canal Treatment.
   * **Public / Doctor Email:** `drjaganmohanvelaga@gmail.com`

2. **Dr. Kilaru Gayathri**
   * **Qualification:** BDS (Dental Surgeon)
   * **Clinical Experience:** 9+ Years of dedicated practice
   * **Specialties:** Endodontic Root Canal Therapy, Aesthetic Crowns & Bridges, Periodontal Scaling, Family Dentistry.

---

## 🚀 Key Platform Features

### 1. Dual-Experience Architecture
* **Public Patient Portal:** Modern, WCAG-compliant responsive website inspired by high-trust clinical design standards (`/`, `/about`, `/doctors`, `/treatments`, `/contact`, `/book-appointment`).
* **Private Doctor & Staff Command Portal:** Secure admin session (`/admin/login` & `/admin/dashboard`) with real-time operational statistics, queue progression, and walk-in admissions.

### 2. Smart Slot-Based Booking Engine
* **General Consultation as Default:** Patients are never forced to self-diagnose before consulting a doctor.
* **Clinic Shift Synchronization:** Automated slot generation matching clinic hours (Mon–Sat 9AM–2PM & 5PM–8PM; Sun 9AM–1PM).
* **Custom / Urgent Timing Request:** Option for patients who require specific appointments outside standard grid intervals (queued with `pending_approval`).
* **5-Minute Temporary Slot Hold:** Interactive timer preventing simultaneous double-booking.

### 3. Hospital-Grade Watermarked OP Slip
* **Sequential Medical Token:** Transactional format: `VDC-{YEAR}-XXX` (e.g., `VDC-2026-104`).
* **Watermark Insignia:** Clean centered hospital watermark (`opacity: 0.06`).
* **Instant Export & Sharing:**
  * 🖨️ Clean A4 `@media print` layout.
  * 📄 Direct client-side PDF download.
  * 💬 1-click WhatsApp share with pre-formatted appointment summary.

### 4. Automated Backend Alerts
* Dispatches formatted HTML OP booking notifications directly to the clinical administration inbox on every confirmation.

### 5. Patient Health Portal (10-Digit OTP Verification)
* Strict 10-digit Indian mobile number validation.
* SMS OTP simulation banner for demo logins.
* Patient dashboard displays past consultation history and downloadable watermarked OP slips.

### 6. Full Clinical Queue Management
* **Status Progression Pipeline:**
  $$\text{Booked} \longrightarrow \text{Checked-In (Waiting Lounge)} \longrightarrow \text{In Dental Chair} \longrightarrow \text{Completed}$$
* **Chair Management:** Allocates patients across *Dental Chair 1 (Operatory A)*, *Orthodontic Suite 2*, and emergency suites.
* **1-Click Walk-In Entry:** Reception desk can admit unscheduled patients on the fly.
* **CSV Reporting:** Complete data export for hospital records via `/api/admin/export-csv`.

---

## 🛠️ Technology Stack

* **Frontend:** React 19, TypeScript, Tailwind CSS, Lucide Icons, Canvas Confetti.
* **Routing:** React Router 7 (`react-router-dom`).
* **Backend & API:** Custom Vite middleware HTTP server serving REST endpoints under `/api/*`.
* **Database & Persistence:** File-backed transactional JSON engine (`server/data/appointments.json`, `admin.json`, `audit_logs.json`).
* **Authentication:** PBKDF2 (SHA-512, 1000 iterations, 16-byte cryptographic salt) with bearer session tokens.
* **Email Service:** Nodemailer SMTP transport with production environment fallbacks.

---

## 📂 Project Structure

```
├── public/                 # Static assets (Hospital logo, doctor portraits, signage)
├── server/
│   ├── api.ts              # REST API Router & Middleware endpoints
│   ├── db.ts               # Transactional JSON storage, sequential token generator & PBKDF2 auth
│   └── data/               # Persistent file-backed storage (appointments, admin, audit logs)
├── src/
│   ├── components/         # Reusable clinical UI components
│   │   ├── Navbar.tsx             # Sticky header with helpline, timings & navigation
│   │   ├── Footer.tsx             # 4-column clinical footer with Addanki address
│   │   ├── BookingWizardModal.tsx # Multi-step visual slot booking engine
│   │   ├── WatermarkedOPSlip.tsx  # Hospital-grade watermarked printable OP slip
│   │   ├── AdminDashboard.tsx     # Operational queue command center
│   │   ├── PatientPortalModal.tsx # 10-digit OTP patient login desk
│   │   └── ...
│   ├── pages/              # Routed pages (Home, About, Doctors, Treatments, Contact, Booking, Admin)
│   ├── data/mockData.ts    # Verified clinic metadata, doctors, and treatments
│   ├── types.ts            # TypeScript definitions (AppointmentRecord, QueuePatient, Doctor, etc.)
│   ├── App.tsx             # Root router & global modal provider
│   └── main.tsx            # Application entry point
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts          # Vite configuration with embedded API middleware
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js:** v18.0.0 or higher
* **npm:** v9.0.0 or higher

### Installation
```bash
# Clone the repository
git clone https://github.com/shanmukh00006/DentalCare-.git

# Navigate to project folder
cd DentalCare-

# Install dependencies
npm install
```

### Running the Application
```bash
# Start the development server (Frontend + Backend API on port 5173)
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Building for Production
```bash
# Run TypeScript type check and compile Vite bundle
npm run build
```

---

## 🔐 Administrative Access

* **Portal Route:** `http://localhost:5173/admin/login`
* **Default Admin Email:** `vijaydental2026@gmail.com`
* **Default Admin Password:** `VijayDental@2026`

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
