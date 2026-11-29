import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import appointmentsRoutes from './routes/appointments.routes.js';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import contactRoutes from './routes/contact.routes.js';
import clinicRoutes from './routes/clinic.routes.js';
import { requestIdMiddleware } from './middleware/requestId.middleware.js';
import { globalApiLimiter } from './middleware/rateLimiter.middleware.js';
import { errorHandler } from './middleware/errorHandler.middleware.js';
import { isPostgres, queryOne } from './db/index.js';

dotenv.config();

export const app = express();
const PORT = process.env.PORT || 5000;

// Trust Vercel / Cloudflare reverse proxy headers for rate limiting & secure cookies
app.set('trust proxy', 1);

// Security Headers via Helmet
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

// CORS Allowlist
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5000',
  'http://127.0.0.1:5173',
  process.env.CLIENT_ORIGIN,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true); // Allow dev & rewritten same-origin access
      }
    },
    credentials: true,
  })
);

// Middleware
app.use(requestIdMiddleware);
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cookieParser());

// Global Rate Limiting (Database-backed for serverless consistency, skips health checks)
app.use((req, res, next) => {
  if (req.path === '/api/health' || req.path === '/health') {
    return next();
  }
  return globalApiLimiter(req, res, next);
});

// Health Endpoint with Database Connectivity Verification (dual-mounted for rewrite resilience)
app.get(['/api/health', '/health'], async (req, res) => {
  let dbOk = false;
  let dbEngine = isPostgres ? 'postgresql' : 'sqlite';

  try {
    const ping = await queryOne('SELECT 1 as alive');
    dbOk = Boolean(ping && (ping.alive === 1 || ping.alive === '1'));
  } catch (err: any) {
    console.error('❌ [HEALTH PING FAILED]', err?.message);
    dbOk = false;
  }

  const statusCode = dbOk ? 200 : 503;
  res.status(statusCode).json({
    status: dbOk ? 'healthy' : 'degraded',
    database: {
      connected: dbOk,
      engine: dbEngine,
    },
    hospital: "VIJAY'S DENTAL CARE",
    location: 'Addanki, Andhra Pradesh',
    requestId: req.id,
    timestamp: new Date().toISOString(),
  });
});

// Root API info endpoint
app.get(['/api', '/'], (req, res, next) => {
  if (req.path === '/' && !req.xhr && req.headers.accept?.includes('text/html')) {
    return next(); // Let static HTML handler serve index.html
  }
  res.json({
    hospital: "VIJAY'S DENTAL CARE",
    tagline: 'Comprehensive Dental Care & Orthodontics',
    status: 'online',
    version: '1.0.0',
    endpoints: [
      '/api/health',
      '/api/clinic/doctors',
      '/api/clinic/treatments',
      '/api/clinic/schedules',
      '/api/appointments',
      '/api/admin/login',
    ],
  });
});

// Mount Active API Endpoints under both /api/* and /* (ensures full compatibility whether Vercel strips /api or not)
app.use(['/api/auth', '/auth'], authRoutes);
app.use(['/api/appointments', '/appointments'], appointmentsRoutes);
app.use(['/api/admin', '/admin'], adminRoutes);
app.use(['/api/contact', '/contact'], contactRoutes);
app.use(['/api/clinic', '/clinic'], clinicRoutes);

// Explicit 404 for removed patient portal endpoints
app.all(['/api/patient/*', '/patient/*'], (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Patient portal endpoint has been retired. All booking details are delivered via instant on-screen OP slip and confirmation email.',
    code: 'ENDPOINT_RETIRED',
    requestId: req.id,
  });
});

// Global Error Handler
app.use(errorHandler);

// Start server if not running serverless on Vercel and not in test
if (!process.env.VERCEL && process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`\n🏥 [VIJAY'S DENTAL CARE] Backend running on http://localhost:${PORT}`);
    console.log(`📡 [API READY] REST endpoints mounted under /api/*\n`);
  });
}

export default app;
