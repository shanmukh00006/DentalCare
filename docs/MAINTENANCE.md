# Clinic System Maintenance & Operations Manual (`docs/MAINTENANCE.md`)

This guide outlines routine operational and database maintenance procedures for the **VIJAY'S DENTAL CARE** hospital management system across PostgreSQL and SQLite environments.

---

## 1. Relational Database Operations

The platform supports both **hosted PostgreSQL** (production on Vercel via Neon / Supabase) and **SQLite with WAL mode** (offline local development).

### PostgreSQL Backups (Production)
For cloud-hosted PostgreSQL instances:

```bash
# Export complete schema and data
pg_dump "$DATABASE_URL" -F c -b -v -f "backups/vijay_dental_$(date +%Y%m%d_%H%M%S).dump"

# Restore from backup
pg_restore -d "$DATABASE_URL" -v "backups/vijay_dental_backup.dump"
```
*(Both Neon and Supabase also provide automated point-in-time recovery from their cloud dashboards).*

### SQLite Backups (Local Development)
```bash
sqlite3 server/data/vijay_dental.db ".backup 'backups/vijay_dental_local.db'"
```

---

## 2. Administrator Account Management & Password Reset

If clinic administration needs to rotate or initialize the administrator account:

1. Set the new initial password in your environment:
   ```bash
   export ADMIN_INITIAL_PASSWORD="YourNewStrongPassword2026!"
   ```
2. Run the secure seed script:
   ```bash
   npm run db:seed --workspace=server
   ```
3. The account is created with `must_change_password = 1`. Upon first login at `/admin/login`, the portal forces the user to set a permanent password.

---

## 3. Atomic OP Token Counter Mechanics

Each patient booking receives an atomic annual OP Token in the format:
`VDC-{YEAR}-{COUNTER}` (e.g., `VDC-2026-101`, `VDC-2026-102`).

- The counter is tracked in table `op_token_counters` indexed by `year`.
- It increments atomically inside the booking transaction:
  - In PostgreSQL: Protected by row locking (`SELECT last_number FROM op_token_counters WHERE year = ? FOR UPDATE`).
  - In SQLite: Protected by `BEGIN IMMEDIATE` write lock.
- When a new calendar year arrives (e.g. `2027`), the counter automatically starts at `VDC-2027-101` with zero manual intervention.

---

## 4. Slot Blocking & Emergency Schedules

Clinic doctors can block custom dates (holidays, personal leave, or medical conferences) directly via the Admin Command Portal:
- Navigate to **Admin Dashboard -> Slot Holds / Clinic Schedule**.
- Alternatively, insert into the `blocked_slots` or `holidays` table directly:
  ```sql
  INSERT INTO holidays (id, holiday_date, reason) VALUES ('hol_1', '2026-12-25', 'Christmas Clinic Holiday');
  ```
- The public booking engine immediately removes blocked days and displays "Closed for Holiday".

---

## 5. Audit Log Inspection

All critical clinical and operational actions are logged with timestamps, IP addresses, and user identifiers in table `audit_logs`:
- Admin Logins & Logouts
- Appointment Creation & Status Transitions
- Walk-in patient admissions
- Cancellation requests

Query the latest 50 security events:
```sql
SELECT created_at, action, actor, details, ip_address FROM audit_logs ORDER BY created_at DESC LIMIT 50;
```
