# Production Deployment Guide (`docs/DEPLOYMENT.md`)
## VIJAY'S DENTAL CARE — Vercel + Hosted PostgreSQL (Neon / Supabase)

This guide documents the step-by-step deployment of the **VIJAY'S DENTAL CARE** platform to Vercel with a managed cloud PostgreSQL database (Neon or Supabase).

---

## Architecture on Vercel

```
                               ┌────────────────────────────────────────────────┐
                               │                 VERCEL ROUTER                  │
                               │           https://your-domain.com              │
                               └───────┬────────────────────────────────┬───────┘
                                       │                                │
                       Path: /api/(.*) │                                │ Path: /(.*)
                                       ▼                                ▼
                     ┌───────────────────────────────────┐    ┌───────────────────────────────────┐
                     │          SERVER SERVICE           │    │          CLIENT SERVICE           │
                     │         Express REST API          │    │          Vite + React SPA         │
                     │         (Serverless Node)         │    │           Static Assets           │
                     └─────────────────┬─────────────────┘    └───────────────────────────────────┘
                                       │
                                       │ Connection Pool (SSL)
                                       ▼
                     ┌───────────────────────────────────┐
                     │        CLOUD POSTGRESQL           │
                     │        (Neon / Supabase)          │
                     │      18 Tables + Partial Index    │
                     └───────────────────────────────────┘
```

The repository root includes `vercel.json` which maps `/api/*` requests to the Express server service and all other routes to the React SPA client service.

---

## Step 1: Create a Managed PostgreSQL Database

You can use either **Neon** (recommended for serverless) or **Supabase**:

### Option A: Neon (Serverless Postgres)
1. Go to [https://neon.tech](https://neon.tech) and create a free account.
2. Create a new project named `vijay-dental-care`.
3. In the Neon Console Dashboard, copy your connection string:
   ```text
   postgres://username:password@ep-cool-fog-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

### Option B: Supabase
1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. Under **Project Settings -> Database**, find the **Connection Pooling / URI** string (port 6543 or 5432) with `sslmode=require`.

---

## Step 2: Run Production Migrations & Seed Baseline Data

From your local terminal, run the schema migration and seed scripts pointing to your production database URL:

```powershell
# In PowerShell (Windows)
$env:DATABASE_URL="postgres://username:password@ep-xyz.us-east-2.aws.neon.tech/neondb?sslmode=require"
$env:ADMIN_INITIAL_PASSWORD="YourStrongSecureAdminPassword2026!"

npm run db:migrate --workspace=server
npm run db:seed --workspace=server
```

```bash
# In Bash / macOS / Linux
DATABASE_URL="postgres://username:password@ep-xyz.us-east-2.aws.neon.tech/neondb?sslmode=require" \
ADMIN_INITIAL_PASSWORD="YourStrongSecureAdminPassword2026!" \
npm run db:migrate --workspace=server && npm run db:seed --workspace=server
```

This verifies and creates all 18 PostgreSQL tables, compound indexes, the partial unique slot constraint, and seeds the 2 resident specialists, 7 treatments, and clinic schedules.

---

## Step 3: Deploy to Vercel

### Method A: Deploy via Vercel Web Dashboard (Recommended)
1. Navigate to [https://vercel.com/new](https://vercel.com/new).
2. Import your GitHub repository: `shanmukh00006/DentalCare`.
3. Under **Environment Variables**, add the following:

| Variable Name | Example Value | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | `postgres://user:pass@ep-xyz.neon.tech/neondb?sslmode=require` | Hosted PostgreSQL connection string |
| `SESSION_SECRET` | `generate-64-character-random-hex-key` | Random cryptographic key for sessions |
| `ADMIN_EMAIL` | `vijaydental2026@gmail.com` | Administrator login email identity |
| `ADMIN_NOTIFY_EMAIL` | `vijaydental2026@gmail.com` | Inbox receiving instant appointment alerts |
| `DOCTOR_CC_EMAIL` | `drjaganmohanvelaga@gmail.com` | Public contact & optional notification CC |
| `SMTP_HOST` | `smtp.gmail.com` | Optional: SMTP host (leave empty if not configured) |
| `SMTP_PORT` | `587` | Optional: SMTP port |
| `SMTP_USER` | `your-email@gmail.com` | Optional: SMTP user |
| `SMTP_PASS` | `16-digit-google-app-password` | Optional: SMTP App Password |

4. Click **Deploy**. Vercel will build both services automatically.

### Method B: Deploy via Vercel CLI
```bash
npm install -g vercel
vercel login
vercel --prod
```

---

## Step 4: Verify Deployment

1. Check the health endpoint:
   ```text
   GET https://your-project.vercel.app/api/health
   ```
   Expected response:
   ```json
   {
     "status": "healthy",
     "hospital": "VIJAY'S DENTAL CARE",
     "location": "Addanki, Andhra Pradesh",
     "timestamp": "2026-11-26T00:00:00.000Z"
   }
   ```
2. Navigate to `https://your-project.vercel.app/` to access the public patient portal.
3. Navigate to `https://your-project.vercel.app/admin/login` to access the doctor and staff command portal.
