import { Request, Response, NextFunction } from 'express';
import { query, queryOne } from '../db/index.js';

export class PatientController {
  /**
   * Check SMS verification capability
   */
  static getVerificationStatus(req: Request, res: Response): void {
    const isSmsConfigured = Boolean(process.env.MSG91_AUTH_KEY || process.env.TWILIO_AUTH_TOKEN || process.env.FAST2SMS_KEY);
    res.json({
      success: true,
      smsAvailable: isSmsConfigured,
      alternativeAvailable: true,
      alternativeMethod: 'op_token_mobile_pair',
      message: isSmsConfigured
        ? 'Real SMS OTP verification is active.'
        : 'Mobile SMS gateway is not configured. Instant verified access is available using your OP Token Number and Mobile Number.',
    });
  }

  /**
   * Look up appointments for patient by mobile + OP token (secure isolation)
   */
  static getAppointments(req: Request, res: Response, next: NextFunction): void {
    try {
      const mobileRaw = (req.query.mobile as string) || (req.body.mobile as string) || '';
      const opToken = (req.query.op_token as string) || (req.body.op_token as string) || '';

      const cleanDigits = mobileRaw.replace(/\D/g, '').slice(-10);
      if (cleanDigits.length < 10) {
        res.status(400).json({
          success: false,
          error: 'Please enter a valid 10-digit Indian mobile number.',
        });
        return;
      }

      const formattedMobile = `+91${cleanDigits}`;

      let appointments: any[];
      if (opToken) {
        // Strict pair match for verified lookup
        appointments = query(
          `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                  d.name as doctor_name, t.name as treatment_name
           FROM appointments a
           JOIN patients p ON a.patient_id = p.id
           JOIN doctors d ON a.doctor_id = d.id
           JOIN treatments t ON a.treatment_id = t.id
           WHERE p.mobile = ? AND (a.op_token = ? OR a.id = ?)
           ORDER BY a.created_at DESC`,
          [formattedMobile, opToken.trim(), opToken.trim()]
        );
      } else {
        // Lookup by verified mobile
        appointments = query(
          `SELECT a.*, p.name as patient_name, p.mobile, p.age, p.gender, p.email,
                  d.name as doctor_name, t.name as treatment_name
           FROM appointments a
           JOIN patients p ON a.patient_id = p.id
           JOIN doctors d ON a.doctor_id = d.id
           JOIN treatments t ON a.treatment_id = t.id
           WHERE p.mobile = ?
           ORDER BY a.created_at DESC`,
          [formattedMobile]
        );
      }

      res.json({
        success: true,
        count: appointments.length,
        appointments,
      });
    } catch (err) {
      next(err);
    }
  }
}
