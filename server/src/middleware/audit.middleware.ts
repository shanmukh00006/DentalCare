import { Request } from 'express';
import crypto from 'node:crypto';
import { execute } from '../db/index.js';

export function logAudit(action: string, actor: string, details?: string, req?: Request): void {
  try {
    const id = `aud_${crypto.randomBytes(8).toString('hex')}`;
    const ip = req ? (req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || '') : null;
    
    execute(
      `INSERT INTO audit_logs (id, action, actor, details, ip_address)
       VALUES (?, ?, ?, ?, ?)`,
      [id, action, actor, details || null, ip]
    );
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}
