# Environment Configuration Guide (`docs/ENV.md`)

This document outlines all environment variables utilized by the **VIJAY'S DENTAL CARE** platform across development and production serverless environments.

---

## Variable Reference

| Variable | Required in Prod | Default / Fallback | Description |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Optional | `development` | Runtime environment (`development`, `production`, `test`). |
| `PORT` | Optional | `5000` | Port for Express local server (ignored on Vercel serverless). |
| `DATABASE_URL` | **Yes (on Vercel)** | *None* | PostgreSQL connection string (Neon, Supabase, or AWS RDS). |
| `USE_SQLITE` | Optional | `false` | Set to `true` to force SQLite fallback in local development. |
| `SQLITE_PATH` | Optional | `server/data/vijay_dental.db` | Local file path for SQLite database when running offline. |
| `CLIENT_ORIGIN` | Optional | `http://localhost:5173` | Allowed CORS origin (Vercel automatic for rewritten paths). |
| `SESSION_SECRET` | **Yes** | *Dev secret* | Cryptographic secret key used for session signing and hashing. |
| `ADMIN_EMAIL` | Optional | `vijaydental2026@gmail.com` | Official administrator identity for dashboard access. |
| `ADMIN_INITIAL_PASSWORD` | **Yes (for seeding)** | *None* | Secure initial password used when running `npm run db:seed`. |
| `ADMIN_NOTIFY_EMAIL` | Optional | `vijaydental2026@gmail.com` | Notification inbox receiving instant booking alerts. |
| `DOCTOR_CC_EMAIL` | Optional | `drjaganmohanvelaga@gmail.com` | Optional CC recipient for clinical appointment alerts. |
| `SMTP_HOST` | Optional | `smtp.gmail.com` | SMTP host for email delivery (e.g., `smtp.gmail.com`). |
| `SMTP_PORT` | Optional | `587` | SMTP port (`587` for TLS, `465` for SSL). |
| `SMTP_SECURE` | Optional | `false` | Set to `true` if using port 465 SSL. |
| `SMTP_USER` | Optional | *None* | SMTP sender email username. |
| `SMTP_PASS` | Optional | *None* | SMTP sender email password / Google App Password. |
| `MSG91_AUTH_KEY` | Optional | *None* | MSG91 SMS Gateway authentication key for real SMS OTP. |
| `TWILIO_AUTH_TOKEN` | Optional | *None* | Twilio API auth token for SMS delivery. |
| `FAST2SMS_KEY` | Optional | *None* | Fast2SMS API key for Indian SMS OTP dispatch. |

---

## Production Security Notes

1. **Passwords**: Never store passwords in source code, documentation, or version control. Always provide `ADMIN_INITIAL_PASSWORD` through environment variables or secure secret managers.
2. **PostgreSQL SSL**: When using cloud PostgreSQL (Neon / Supabase), connection strings must include `?sslmode=require`. The server automatically enables SSL rejectUnauthorized handling for non-localhost hosts.
3. **Database-backed Rate Limiting**: Unlike in-memory limiters that fail across serverless instances, the platform tracks rate limits in the `rate_limits` table with atomic counter increments.
