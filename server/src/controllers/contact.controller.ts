import { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { ContactMessageSchema } from '../validators/contact.validator.js';
import { execute } from '../db/index.js';
import { logAudit } from '../middleware/audit.middleware.js';

export class ContactController {
  static async submit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = ContactMessageSchema.parse(req.body);

      // Honeypot anti-spam check: drop silently if bot filled hidden field
      if (validated.website_url_hp) {
        res.json({
          success: true,
          message: 'Thank you! Your message has been received.',
        });
        return;
      }

      const id = `msg_${crypto.randomBytes(8).toString('hex')}`;
      const ip =
        (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        req.socket.remoteAddress ||
        null;

      await execute(
        `INSERT INTO contact_messages (id, name, mobile, email, message, ip_address)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, validated.name, `+91${validated.mobile}`, validated.email || null, validated.message, ip]
      );

      await logAudit('CONTACT_MESSAGE_RECEIVED', validated.name, `Message from +91${validated.mobile}`, req);

      res.status(201).json({
        success: true,
        message: "Thank you! Your inquiry has been sent directly to Vijay's Dental Care clinic administration.",
      });
    } catch (err) {
      next(err);
    }
  }
}
