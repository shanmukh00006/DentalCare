import { Request, Response, NextFunction } from 'express';
import { queryOne, execute } from '../db/index.js';

export function createDbRateLimiter(options: {
  prefix: string;
  windowMs: number;
  max: number;
  message: string;
}) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (process.env.NODE_ENV === 'test') {
      return next();
    }

    try {
      const clientIp =
        (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        req.ip ||
        '127.0.0.1';
      const key = `${options.prefix}:${clientIp}`;
      const now = Date.now();
      const resetAt = now + options.windowMs;

      // Check current window in DB
      const record = await queryOne<{ count: number; reset_at: number | string }>(
        'SELECT count, reset_at FROM rate_limits WHERE key = ?',
        [key]
      );

      if (!record || Number(record.reset_at) <= now) {
        // Expired or first request in window
        await execute(
          'INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, reset_at = ?',
          [key, resetAt, resetAt]
        );
        res.setHeader('RateLimit-Limit', options.max);
        res.setHeader('RateLimit-Remaining', options.max - 1);
        res.setHeader('RateLimit-Reset', Math.ceil(resetAt / 1000));
        return next();
      }

      const currentCount = Number(record.count);
      if (currentCount >= options.max) {
        res.setHeader('RateLimit-Limit', options.max);
        res.setHeader('RateLimit-Remaining', 0);
        res.setHeader('RateLimit-Reset', Math.ceil(Number(record.reset_at) / 1000));
        res.status(429).json({
          success: false,
          error: options.message,
        });
        return;
      }

      // Increment count
      await execute('UPDATE rate_limits SET count = count + 1 WHERE key = ?', [key]);
      res.setHeader('RateLimit-Limit', options.max);
      res.setHeader('RateLimit-Remaining', options.max - currentCount - 1);
      res.setHeader('RateLimit-Reset', Math.ceil(Number(record.reset_at) / 1000));
      next();
    } catch (err) {
      console.error('Rate limit evaluation error:', err);
      next(); // Fail-open to avoid service denial on transient DB glitch
    }
  };
}

// Global API limiter: 150 requests per 15 minutes per IP
export const globalApiLimiter = createDbRateLimiter({
  prefix: 'global',
  windowMs: 15 * 60 * 1000,
  max: 150,
  message: 'Too many requests from this IP address. Please try again after a few minutes.',
});

// Sensitive login rate limiter: 5 attempts per 15 minutes to prevent brute-force
export const loginRateLimiter = createDbRateLimiter({
  prefix: 'login',
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many failed login attempts. For security, your IP has been temporarily locked out for 15 minutes.',
});

// Appointment booking rate limiter: 12 booking requests per hour per IP
export const bookingRateLimiter = createDbRateLimiter({
  prefix: 'booking',
  windowMs: 60 * 60 * 1000,
  max: 12,
  message: 'Booking rate limit reached for this IP. Please call our clinic directly at +91 95509 54235 for immediate assistance.',
});

// Contact message rate limiter: 5 messages per hour per IP
export const contactRateLimiter = createDbRateLimiter({
  prefix: 'contact',
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Message submission limit reached. Please call our clinic directly at +91 95509 54235.',
});
