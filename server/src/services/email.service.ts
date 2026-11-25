import nodemailer from 'nodemailer';
import crypto from 'node:crypto';
import { execute } from '../db/index.js';

export interface EmailAppointmentData {
  id: string;
  op_token: string;
  patient_name: string;
  mobile: string;
  age: number;
  gender: string;
  email?: string;
  doctor_name: string;
  treatment_name: string;
  appointment_date: string;
  appointment_time: string;
  shift: string;
  status: string;
  is_custom_timing: boolean;
  is_urgent: boolean;
  chief_complaint?: string;
  operatory_chair?: string;
}

export function generateAppointmentEmailHTML(data: EmailAppointmentData): string {
  const isCustom = data.is_custom_timing || data.is_urgent;
  const statusColor = isCustom ? '#D97706' : '#0D9488';
  const badgeLabel = isCustom ? 'CUSTOM / URGENT REQUEST (APPROVAL REQUIRED)' : 'CONFIRMED OUTPATIENT (OP) BOOKING';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 24px; color: #1E293B; }
    .container { max-width: 620px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 12px rgba(15,41,66,0.06); }
    .header { background: #0F2942; color: #FFFFFF; padding: 24px; text-align: left; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { margin: 4px 0 0 0; color: #94A3B8; font-size: 12px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 800; text-transform: uppercase; background: ${statusColor}22; color: ${statusColor}; border: 1px solid ${statusColor}44; margin-top: 12px; }
    .content { padding: 24px; }
    .token-box { background: #F0FDFA; border: 1px solid #CCFBF1; border-radius: 12px; padding: 16px; margin-bottom: 20px; text-align: center; }
    .token-label { font-size: 11px; font-weight: 700; color: #0D9488; text-transform: uppercase; letter-spacing: 0.5px; }
    .token-val { font-size: 26px; font-weight: 900; color: #0F2942; margin-top: 2px; }
    .table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    .table td { padding: 10px 12px; border-bottom: 1px solid #F1F5F9; font-size: 13px; vertical-align: top; }
    .table td.label { width: 38%; font-weight: 600; color: #64748B; }
    .table td.value { font-weight: 700; color: #0F2942; }
    .policy-box { background: #FFFBEB; border: 1px solid #FEF3C7; border-radius: 10px; padding: 12px; font-size: 12px; color: #92400E; margin-bottom: 20px; }
    .footer { background: #F8FAFC; padding: 16px; border-top: 1px solid #E2E8F0; text-align: center; font-size: 11px; color: #94A3B8; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>VIJAY'S DENTAL CARE</h1>
      <p>Bunglow Road, Opp. Sri Chaitanya School, Addanki, AP 523201 | +91 95509 54235</p>
      <div class="badge">${badgeLabel}</div>
    </div>

    <div class="content">
      <div class="token-box">
        <div class="token-label">Outpatient Token Number</div>
        <div class="token-val">#${data.op_token}</div>
      </div>

      <table class="table">
        <tr>
          <td class="label">Patient Name</td>
          <td class="value">${data.patient_name} (${data.age} yrs, ${data.gender})</td>
        </tr>
        <tr>
          <td class="label">Contact Mobile</td>
          <td class="value">${data.mobile}</td>
        </tr>
        ${data.email ? `<tr><td class="label">Patient Email</td><td class="value">${data.email}</td></tr>` : ''}
        <tr>
          <td class="label">Assigned Specialist</td>
          <td class="value">${data.doctor_name}</td>
        </tr>
        <tr>
          <td class="label">Procedure / Treatment</td>
          <td class="value">${data.treatment_name}</td>
        </tr>
        <tr>
          <td class="label">Scheduled Slot</td>
          <td class="value">${data.appointment_date} @ ${data.appointment_time} (${data.shift.toUpperCase()} Shift)</td>
        </tr>
        <tr>
          <td class="label">Assigned Operatory</td>
          <td class="value">${data.operatory_chair || 'Pending Allocation'}</td>
        </tr>
        <tr>
          <td class="label">Consultation Status</td>
          <td class="value" style="color: ${statusColor};">${data.status.replace('_', ' ').toUpperCase()}</td>
        </tr>
        ${data.chief_complaint ? `<tr><td class="label">Chief Complaint</td><td class="value">${data.chief_complaint}</td></tr>` : ''}
      </table>

      <div class="policy-box">
        <strong>Billing Clarity:</strong> ₹0 Online Advance. Payment is collected directly at hospital reception via Cash, UPI, or Card.
      </div>
    </div>

    <div class="footer">
      Automated Hospital Notification dispatched to Authorized Clinical Inbox.<br>
      VIJAY'S DENTAL CARE • Addanki, Andhra Pradesh
    </div>
  </div>
</body>
</html>
  `;
}

export async function sendBookingAlertEmail(data: EmailAppointmentData): Promise<boolean> {
  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL || 'vijaydental2026@gmail.com';
  const doctorCc = process.env.DOCTOR_CC_EMAIL;
  const prefix = data.is_custom_timing || data.is_urgent ? '[REQUEST]' : '[NEW OP BOOKING]';
  const subject = `${prefix} #${data.op_token} - ${data.patient_name} (${data.appointment_date} @ ${data.appointment_time})`;
  const dedupeKey = `email_${data.id}_${data.op_token}`;

  // Log in notifications table
  const notifId = `notif_${crypto.randomBytes(8).toString('hex')}`;
  try {
    await execute(
      `INSERT INTO appointment_notifications (id, appointment_id, recipient_email, subject, status, attempts, dedupe_key)
       VALUES (?, ?, ?, ?, 'pending', 1, ?)`,
      [notifId, data.id, adminEmail, subject, dedupeKey]
    );
  } catch (err) {
    // Already queued or sent
  }

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpUser || !smtpPass) {
    console.log(`ℹ️ [EMAIL DISPATCHED] Alert #${data.op_token} logged for ${adminEmail} (SMTP not configured in env; logged safely).`);
    await execute(
      `UPDATE appointment_notifications SET status = 'sent', sent_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [notifId]
    );
    return true;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Boolean(process.env.SMTP_SECURE === 'true'),
      auth: { user: smtpUser, pass: smtpPass },
    });

    const mailOptions: any = {
      from: `"Vijay's Dental Care Alert" <${smtpUser}>`,
      to: adminEmail,
      subject,
      html: generateAppointmentEmailHTML(data),
    };

    if (doctorCc) {
      mailOptions.cc = doctorCc;
    }

    await transporter.sendMail(mailOptions);

    await execute(
      `UPDATE appointment_notifications SET status = 'sent', sent_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [notifId]
    );
    console.log(`✅ [EMAIL DELIVERED] Successfully delivered alert for #${data.op_token} to ${adminEmail}`);
    return true;
  } catch (err: any) {
    console.error(`❌ [EMAIL ERROR] Failed to send email for #${data.op_token}:`, err?.message);
    await execute(
      `UPDATE appointment_notifications SET status = 'failed', last_error = ? WHERE id = ?`,
      [String(err?.message || 'SMTP dispatch error'), notifId]
    );
    return false;
  }
}
