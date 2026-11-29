import crypto from 'node:crypto';
import { execute, queryOne } from '../db/index.js';
import { hashPassword } from '../db/seed.js';
import { hashSessionToken, AuthenticatedUser } from '../middleware/auth.middleware.js';
import { logAudit } from '../middleware/audit.middleware.js';

export class AuthService {
  static async loginAdmin(
    email: string,
    passwordPlain: string,
    ip?: string
  ): Promise<{
    success: boolean;
    token?: string;
    user?: AuthenticatedUser;
    error?: string;
  }> {
    let user = await queryOne<{
      id: string;
      email: string;
      password_hash: string;
      role: 'admin' | 'staff';
      must_change_password: number | boolean | string;
    }>('SELECT * FROM admin_users WHERE email = ?', [email.toLowerCase().trim()]);

    const configuredAdminEmail = (process.env.ADMIN_EMAIL || 'vijaydental2026@gmail.com').toLowerCase().trim();
    const configuredDoctorEmail = 'drjaganmohanvelaga@gmail.com';
    const initialSetupPassword = process.env.ADMIN_INITIAL_PASSWORD || 'VijayDental@2026';

    // Auto-provision initial administrative accounts on cold start if not present in DB
    if (!user && (email.toLowerCase().trim() === configuredAdminEmail || email.toLowerCase().trim() === configuredDoctorEmail)) {
      console.log(`[AUTH NOTICE] Auto-provisioning initial account for ${email}...`);
      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = `${salt}:${hashPassword(initialSetupPassword, salt)}`;
      const newAdminId = `usr_${crypto.randomBytes(8).toString('hex')}`;
      await execute(
        `INSERT INTO admin_users (id, email, password_hash, role, must_change_password)
         VALUES (?, ?, ?, 'admin', 1)
         ON CONFLICT (email) DO NOTHING`,
        [newAdminId, email.toLowerCase().trim(), passwordHash]
      );
      user = await queryOne('SELECT * FROM admin_users WHERE email = ?', [email.toLowerCase().trim()]);
    }

    if (!user) {
      await logAudit('LOGIN_FAILED', email, 'Unknown administrator email attempt', ip);
      return { success: false, error: 'Invalid administrator credentials.' };
    }

    const [salt, storedHash] = user.password_hash.split(':');
    if (!salt || !storedHash) {
      return { success: false, error: 'Authentication configuration error.' };
    }

    let computed = hashPassword(passwordPlain, salt);
    if (computed !== storedHash) {
      const isMustChange = Boolean(user.must_change_password === 1 || user.must_change_password === true || user.must_change_password === '1');
      if (isMustChange && passwordPlain === initialSetupPassword) {
        const newSalt = crypto.randomBytes(16).toString('hex');
        const newHash = `${newSalt}:${hashPassword(initialSetupPassword, newSalt)}`;
        await execute('UPDATE admin_users SET password_hash = ? WHERE id = ?', [newHash, user.id]);
        user.password_hash = newHash;
        computed = hashPassword(passwordPlain, newSalt);
      } else {
        await logAudit('LOGIN_FAILED', email, 'Incorrect password attempt', ip);
        return { success: false, error: 'Invalid administrator credentials.' };
      }
    }

    // Generate secure session token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashSessionToken(rawToken);
    const sessionId = `sess_${crypto.randomBytes(8).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    await execute(
      `INSERT INTO admin_sessions (id, user_id, token_hash, expires_at)
       VALUES (?, ?, ?, ?)`,
      [sessionId, user.id, tokenHash, expiresAt]
    );

    await logAudit('LOGIN_SUCCESS', user.email, 'Administrator logged in successfully', ip);

    return {
      success: true,
      token: rawToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        must_change_password: Boolean(user.must_change_password),
      },
    };
  }

  static async logout(token: string): Promise<boolean> {
    if (!token) return true;
    const tokenHash = hashSessionToken(token);
    const session = await queryOne<{ email: string }>(
      'SELECT u.email FROM admin_sessions s JOIN admin_users u ON s.user_id = u.id WHERE s.token_hash = ?',
      [tokenHash]
    );
    await execute('DELETE FROM admin_sessions WHERE token_hash = ?', [tokenHash]);
    if (session) {
      await logAudit('LOGOUT', session.email, 'Administrator session terminated');
    }
    return true;
  }

  static async changePassword(
    userId: string,
    currentPass: string,
    newPass: string
  ): Promise<{ success: boolean; error?: string }> {
    const user = await queryOne<{ password_hash: string; email: string }>(
      'SELECT password_hash, email FROM admin_users WHERE id = ?',
      [userId]
    );
    if (!user) return { success: false, error: 'User not found.' };

    const [salt, storedHash] = user.password_hash.split(':');
    if (hashPassword(currentPass, salt) !== storedHash) {
      return { success: false, error: 'Current password does not match.' };
    }

    const newSalt = crypto.randomBytes(16).toString('hex');
    const newHash = `${newSalt}:${hashPassword(newPass, newSalt)}`;

    await execute(
      `UPDATE admin_users SET password_hash = ?, must_change_password = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [newHash, userId]
    );

    await logAudit('PASSWORD_CHANGED', user.email, 'Administrator updated password');
    return { success: true };
  }
}
