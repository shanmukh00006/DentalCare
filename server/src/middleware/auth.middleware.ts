import { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { queryOne, execute } from '../db/index.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'admin' | 'staff';
  must_change_password: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  // Extract token from HttpOnly cookie or Authorization header
  const token = req.cookies?.vdc_session || req.headers.authorization?.replace(/^Bearer\s+/i, '');

  if (!token) {
    res.status(401).json({
      success: false,
      error: 'Authentication required. Please log in to the administrator portal.',
    });
    return;
  }

  const tokenHash = hashSessionToken(token);

  // Look up session in database
  const sessionRecord = await queryOne<{
    session_id: string;
    expires_at: string;
    user_id: string;
    email: string;
    role: 'admin' | 'staff';
    must_change_password: number;
  }>(
    `SELECT s.id as session_id, s.expires_at, u.id as user_id, u.email, u.role, u.must_change_password
     FROM admin_sessions s
     JOIN admin_users u ON s.user_id = u.id
     WHERE s.token_hash = ?`,
    [tokenHash]
  );

  if (!sessionRecord) {
    res.status(401).json({
      success: false,
      error: 'Invalid or expired session. Please log in again.',
    });
    return;
  }

  // Check expiration
  const expiresAt = new Date(sessionRecord.expires_at).getTime();
  if (expiresAt < Date.now()) {
    await execute('DELETE FROM admin_sessions WHERE id = ?', [sessionRecord.session_id]);
    res.status(401).json({
      success: false,
      error: 'Session expired. Please log in again.',
    });
    return;
  }

  req.user = {
    id: sessionRecord.user_id,
    email: sessionRecord.email,
    role: sessionRecord.role,
    must_change_password: Boolean(sessionRecord.must_change_password),
  };

  next();
}

export function requireRole(role: 'admin' | 'staff') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }
    if (role === 'admin' && req.user.role !== 'admin') {
      res.status(403).json({ success: false, error: 'Administrator access level required.' });
      return;
    }
    next();
  };
}
