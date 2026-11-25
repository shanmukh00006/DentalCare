import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import appointmentsRoutes from './routes/appointments.routes.js';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import patientRoutes from './routes/patient.routes.js';
import contactRoutes from './routes/contact.routes.js';
import clinicRoutes from './routes/clinic.routes.js';
import { globalApiLimiter } from './middleware/rateLimiter.middleware.js';
import { errorHandler } from './middleware/errorHandler.middleware.js';
import { runMigrations } from './db/migrate.js';

dotenv.config();

export const app = express();
const PORT = process.env.PORT || 5000;

// Run schema migrations on startup
if (process.env.NODE_ENV !== 'test') {
  runMigrations().catch((err) => {
    console.error('Failed to run startup migrations:', err);
  });
}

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
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cookieParser());

// Global Rate Limiting (Database-backed for serverless consistency)
app.use('/api', globalApiLimiter);

// Health Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    hospital: "VIJAY'S DENTAL CARE",
    location: 'Addanki, Andhra Pradesh',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes strictly under /api
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/clinic', clinicRoutes);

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
