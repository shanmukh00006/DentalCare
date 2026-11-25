# Environment Configuration Guide (`docs/ENV.md`)

This document outlines all environment variables utilized by the **VIJAY'S DENTAL CARE** enterprise platform.

## Configuration Overview

The backend uses `dotenv` to load environment variables from `.env` in the `server` directory (or system environment in production).

---

## Variable Reference

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | Optional | `development` | Runtime environment (`development`, `production`, `test`). |
| `PORT` | Optional | `5000` | Port for the Express REST API server. |
| `DATABASE_PATH` | Optional | `./vijay_dental.db` | Path to the SQLite WAL database file. |
| `CLIENT_ORIGIN` | Optional | `http://localhost:5173` | Allowed CORS origin for patient and admin frontend. |
| `SESSION_SECRET` | **Required in Prod** | `dev_insecure_secret_key_change_me` | Secret key used for signing session tokens and hashing. |
| `SESSION_MAX_AGE_MS` | Optional | `86400000` (24 hrs) | Session expiration duration in milliseconds. |
| `ADMIN_LOGIN_EMAIL` | Optional | `vijaydental2026@gmail.com` | Official administrator identity for dashboard access. |
| `ADMIN_NOTIFICATION_EMAIL` | Optional | `vijaydental2026@gmail.com` | Primary inbox receiving instant booking notifications. |
| `DOCTOR_PUBLIC_EMAIL` | Optional | `drjaganmohanvelaga@gmail.com` | Public contact and inquiry email displayed on site. |
| `SMTP_HOST` | Optional | `""` | SMTP mail server hostname (e.g. `smtp.gmail.com`). |
| `SMTP_PORT` | Optional | `587` | SMTP port (`587` for TLS, `465` for SSL). |
| `SMTP_SECURE` | Optional | `false` | Set to `true` if using port 465 SSL. |
| `SMTP_USER` | Optional | `""` | SMTP sender username / Gmail address. |
| `SMTP_PASS` | Optional | `""` | SMTP app password (16-character Google App Password). |

---

## Production Security Notes

1. **Session Secrets**: Always generate a cryptographically strong 64-character random string:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
2. **CORS Configuration**: In production, set `CLIENT_ORIGIN` to the exact public domain (e.g., `https://vijaydentalcare.com`).
3. **Database Security**: Ensure write permissions are restricted on the SQLite database directory (`./vijay_dental.db`).
4. **Email Routing**: When SMTP credentials are provided, appointment alerts and cancellation emails are automatically dispatched with HTML and plain-text summaries. If omitted, notifications are safely recorded in the `audit_logs` and `appointment_notifications` tables without throwing unhandled exceptions.
