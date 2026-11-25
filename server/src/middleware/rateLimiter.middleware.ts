import rateLimit from 'express-rate-limit';

const isTest = process.env.NODE_ENV === 'test';

// Standard general API limiter: 150 requests per 15 minutes
export const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTest,
  message: {
    success: false,
    error: 'Too many requests from this IP address. Please try again after a few minutes.',
  },
});

// Sensitive login rate limiter: 5 attempts per 15 minutes to prevent brute-force
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTest,
  message: {
    success: false,
    error: 'Too many failed login attempts. For security, your IP has been temporarily locked out for 15 minutes.',
  },
});

// Appointment booking rate limiter: 12 booking requests per hour per IP
export const bookingRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTest,
  message: {
    success: false,
    error: 'Booking rate limit reached for this IP. Please call our clinic directly at +91 95509 54235 for immediate assistance.',
  },
});

// Contact message rate limiter: 5 messages per hour per IP
export const contactRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTest,
  message: {
    success: false,
    error: 'Message submission limit reached. Please call our clinic directly at +91 95509 54235.',
  },
});
