# Clinic System Maintenance & Operations Manual (`docs/MAINTENANCE.md`)

This guide outlines routine operational and database maintenance procedures for the **VIJAY'S DENTAL CARE** hospital management system.

---

## 1. Relational Database Operations

The platform uses an embedded SQLite database (`./vijay_dental.db`) configured with:
- **WAL Journal Mode (`PRAGMA journal_mode = WAL`)** for maximum concurrency, non-blocking concurrent reads, and atomic writes.
- **Foreign Key Enforcement (`PRAGMA foreign_keys = ON`)**.
- **Busy Timeout (`PRAGMA busy_timeout = 5000`)** to smoothly handle burst read/write traffic.

### Database Backups
SQLite databases with WAL mode can be safely backed up online using SQLite's backup API or CLI without taking the server offline:

```bash
# Automated cron backup script
sqlite3 server/vijay_dental.db ".backup 'backups/vijay_dental_$(date +%Y%m%d_%H%M%S).db'"
```

Store automated daily backups in a secure remote storage bucket (e.g. AWS S3 or Cloudflare R2).

### Database VACUUM & Optimization
Run SQLite optimization monthly during off-clinic hours:

```bash
sqlite3 server/vijay_dental.db "PRAGMA optimize; VACUUM;"
```

---

## 2. Administrator Account Recovery

If clinic staff misplace the administrator password:

1. Connect to the server.
2. Run the secure reset script:
   ```bash
   cd server
   npm run db:seed
   ```
   This verifies tables and guarantees the default administrative user:
   - **Login Email:** `vijaydental2026@gmail.com`
   - **Initial Temporary Password:** `VijayDental@2026`
   - Flagged with `must_change_password = 1` to prompt for an immediate password update upon authentication.

---

## 3. Atomic OP Token Counter Mechanics

Each patient booking receives an atomic annual OP Token in the format:
`VDC-{YEAR}-{COUNTER}` (e.g., `VDC-2026-101`, `VDC-2026-102`).

- The counter is tracked in table `op_token_counters` indexed by `year`.
- It increments atomically inside the booking transaction using:
  ```sql
  INSERT INTO op_token_counters (year, last_sequence) VALUES (?, 101)
  ON CONFLICT(year) DO UPDATE SET last_sequence = last_sequence + 1
  RETURNING last_sequence;
  ```
- If a new year arrives (e.g. `2027`), the counter automatically starts at `VDC-2027-101` with zero manual intervention.

---

## 4. Slot Blocking & Emergency Schedules

Clinic doctors can block custom dates (holidays, personal leave, or medical conferences) directly via the Admin Command Portal:
- Navigate to **Admin Dashboard -> Slot Holds / Clinic Schedule**.
- Alternatively, insert into `blocked_slots` or `holidays` table directly:
  ```sql
  INSERT INTO holidays (holiday_date, reason) VALUES ('2026-12-25', 'Christmas Clinic Holiday');
  ```
- Public booking engine immediately removes blocked days and displays "Closed for Holiday".

---

## 5. Audit Log Inspection

All critical clinical and operational actions are logged with timestamps, IP addresses, and user-agent strings in table `audit_logs`:
- Admin Logins & Logouts
- Appointment Creation & Status Transitions
- Walk-in patient admissions
- Cancellation requests

Query the latest 50 security events:
```sql
SELECT timestamp, action, resource_id, ip_address FROM audit_logs ORDER BY id DESC LIMIT 50;
```
