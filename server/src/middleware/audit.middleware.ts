import { Request } from 'express';
import crypto from 'node:crypto';
import { execute } from '../db/index.js';

export async function logAudit(
  action: string,
  actor: string,
  details?: string,
  reqOrIp?: Request | string | null
): Promise<void> {
  try {
    const id = `aud_${crypto.randomBytes(8).toString('hex')}`;
    let ip: string | null = null;

    if (typeof reqOrIp === 'string') {
      ip = reqOrIp;
    } else if (reqOrIp && typeof reqOrIp === 'object') {
      ip = (reqOrIp.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || reqOrIp.socket.remoteAddress || null;
    }

    await execute(
      `INSERT INTO audit_logs (id, action, actor, details, ip_address)
       VALUES (?, ?, ?, ?, ?)`,
      [id, action, actor, details || null, ip]
    );
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}
