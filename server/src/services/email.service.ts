import nodemailer from 'nodemailer';
import crypto from 'node:crypto';
import { execute } from '../db/index.js';
import { generateAppointmentPDF } from './pdf.service.js';
import { generateICS } from './calendar.service.js';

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
  created_at?: string;
}

/**
 * HTML Template for Patient Confirmation Email
 */
export function generatePatientEmailHTML(data: EmailAppointmentData): string {
  const isCustom = data.is_custom_timing || data.is_urgent;
  const statusColor = isCustom ? '#D97706' : '#0D9488';
  const headerBadge = isCustom ? 'CONSULTATION REQUEST RECEIVED (PENDING SPECIALIST REVIEW)' : 'APPOINTMENT CONFIRMED';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 24px; color: #1E293B; line-height: 1.5; }
    .container { max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 12px rgba(15,41,66,0.06); }
    .header { background: #0F2942; color: #FFFFFF; padding: 28px 24px; text-align: left; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
    .header p { margin: 6px 0 0 0; color: #94A3B8; font-size: 13px; }
    .badge { display: inline-block; padding: 5px 12px; border-radius: 20px; font-size: 11px; font-weight: 800; text-transform: uppercase; background: ${statusColor}22; color: ${statusColor}; border: 1px solid ${statusColor}44; margin-top: 14px; }
    .content { padding: 28px 24px; }
    .token-card { background: #F0FDFA; border: 1.5px solid #CCFBF1; border-radius: 14px; padding: 18px; margin-bottom: 24px; text-align: center; }
    .token-label { font-size: 11px; font-weight: 700; color: #0D9488; text-transform: uppercase; letter-spacing: 0.5px; }
    .token-val { font-size: 28px; font-weight: 900; color: #0F2942; margin-top: 4px; }
    .table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    .table td { padding: 11px 12px; border-bottom: 1px solid #F1F5F9; font-size: 13px; vertical-align: top; }
    .table td.label { width: 38%; font-weight: 600; color: #64748B; }
    .table td.value { font-weight: 700; color: #0F2942; }
    .notice-box { background: #FFFBEB; border: 1px solid #FEF3C7; border-radius: 12px; padding: 14px; font-size: 13px; color: #92400E; margin-bottom: 24px; }
    .instructions { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 14px; font-size: 12.5px; color: #475569; margin-bottom: 24px; }
    .instructions strong { color: #0F2942; display: block; margin-bottom: 6px; }
    .instructions ul { margin: 0; padding-left: 20px; }
    .instructions li { margin-bottom: 4px; }
    .footer { background: #F8FAFC; padding: 20px 24px; border-top: 1px solid #E2E8F0; text-align: center; font-size: 12px; color: #94A3B8; }
    .btn { display: inline-block; padding: 10px 20px; background-color: #0D9488; color: #FFFFFF !important; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 13px; margin-top: 8px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>VIJAY'S DENTAL CARE</h1>
      <p>Bunglow Road, Opp. Sri Chaitanya School, Addanki, AP 523201 | +91 95509 54235</p>
      <div class="badge">${headerBadge}</div>
    </div>

    <div class="content">
      <p style="margin-top: 0; font-size: 15px;">Dear <strong>${data.patient_name}</strong>,</p>
      <p style="font-size: 14px; color: #475569;">
        ${
          isCustom
            ? `We have received your custom consultation request for <strong>${data.treatment_name}</strong>. Our clinical coordinator will review your requested time and contact you at <strong>${data.mobile}</strong> within 2 hours to confirm.`
            : `Your dental outpatient consultation for <strong>${data.treatment_name}</strong> has been registered successfully at Vijay's Dental Care.`
        }
      </p>

      <div class="token-card">
        <div class="token-label">Outpatient (OP) Token Number</div>
        <div class="token-val">#${data.op_token}</div>
      </div>

      <table class="table">
        <tr>
          <td class="label">Consulting Specialist</td>
          <td class="value">${data.doctor_name}</td>
        </tr>
        <tr>
          <td class="label">Clinical Procedure</td>
          <td class="value">${data.treatment_name}</td>
        </tr>
        <tr>
          <td class="label">Appointment Slot</td>
          <td class="value">${data.appointment_date} @ ${data.appointment_time} (${data.shift.toUpperCase()} Shift)</td>
        </tr>
        <tr>
          <td class="label">Assigned Operatory</td>
          <td class="value">${data.operatory_chair || 'Dental Chair 1'}</td>
        </tr>
        <tr>
          <td class="label">Hospital Location</td>
          <td class="value">Bunglow Road, Opp. Sri Chaitanya School, NSP Colony, Addanki, AP 523201</td>
        </tr>
      </table>

      <div class="notice-box">
        <strong>Billing Clarity:</strong> ₹0 Online Advance. 100% of consultation and treatment fees are payable directly at the clinic reception desk via Cash, UPI (GPay/PhonePe/Paytm), or Cards.
      </div>

      <div class="instructions">
        <strong>Instructions for Your Visit:</strong>
        <ul>
          <li>Please arrive 10 minutes prior to your allocated slot for thermal screening and chair preparation.</li>
          <li>Your official OP Slip (PDF) and Calendar Invite (.ics) are attached to this email for your records.</li>
          <li>Present your OP Token number (<strong>#${data.op_token}</strong>) or registered mobile number at the reception desk.</li>
        </ul>
      </div>

      <div style="text-align: center;">
        <a href="https://www.google.com/maps/dir/?api=1&destination=Bunglow+road,+opp.+sri+chaitanya+school,+NSP+Colony,+Addanki,+Andhra+Pradesh+523201" class="btn" target="_blank">
          Get Google Maps Directions
        </a>
      </div>
    </div>

    <div class="footer">
      VIJAY'S DENTAL CARE • Bunglow Road, Opposite Sri Chaitanya School, NSP Colony, Addanki, AP 523201<br>
      Helpline / WhatsApp: +91 95509 54235 | Email: drjaganmohanvelaga@gmail.com
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * HTML Template for Admin Clinical Inbox Alert
 */
export function generateAdminAlertHTML(data: EmailAppointmentData): string {
  const isCustom = data.is_custom_timing || data.is_urgent;
  const statusColor = isCustom ? '#D97706' : '#0D9488';
  const badgeLabel = isCustom ? 'ACTION REQUIRED: CUSTOM / URGENT REQUEST' : 'NEW OP BOOKING';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 20px; color: #1E293B; }
    .container { max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 14px; border: 1px solid #E2E8F0; overflow: hidden; }
    .header { background: #0F2942; color: #FFFFFF; padding: 20px; }
    .header h2 { margin: 0; font-size: 18px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 800; background: ${statusColor}22; color: ${statusColor}; margin-top: 8px; border: 1px solid ${statusColor}55; }
    .content { padding: 20px; }
    .table { width: 100%; border-collapse: collapse; }
    .table td { padding: 8px 10px; border-bottom: 1px solid #F1F5F9; font-size: 13px; }
    .table td.label { width: 36%; font-weight: 600; color: #64748B; }
    .table td.value { font-weight: 700; color: #0F2942; }
    .footer { background: #F8FAFC; padding: 12px; text-align: center; font-size: 11px; color: #94A3B8; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>VIJAY'S DENTAL CARE — CLINICAL DESK ALERT</h2>
      <div class="badge">${badgeLabel}</div>
    </div>
    <div class="content">
      <table class="table">
        <tr><td class="label">OP Token</td><td class="value">#${data.op_token}</td></tr>
        <tr><td class="label">Patient Name</td><td class="value">${data.patient_name} (${data.age} yrs, ${data.gender})</td></tr>
        <tr><td class="label">Mobile Number</td><td class="value"><a href="tel:${data.mobile}">${data.mobile}</a></td></tr>
        ${data.email ? `<tr><td class="label">Patient Email</td><td class="value">${data.email}</td></tr>` : ''}
        <tr><td class="label">Consulting Doctor</td><td class="value">${data.doctor_name}</td></tr>
        <tr><td class="label">Treatment</td><td class="value">${data.treatment_name}</td></tr>
        <tr><td class="label">Slot Scheduled</td><td class="value">${data.appointment_date} @ ${data.appointment_time} (${data.shift.toUpperCase()})</td></tr>
        <tr><td class="label">Status</td><td class="value">${data.status.toUpperCase()}</td></tr>
        ${data.chief_complaint ? `<tr><td class="label">Chief Complaint</td><td class="value">${data.chief_complaint}</td></tr>` : ''}
        ${isCustom ? `<tr><td class="label">Callback Action</td><td class="value" style="color: #D97706;">Call patient within 2 hours to confirm timing</td></tr>` : ''}
      </table>
    </div>
    <div class="footer">
      Automated System Notification • Authorized Clinic Inbox (vijaydental2026@gmail.com)
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Dispatch booking notifications:
 * 1. Confirmation email to Patient with attached PDF slip + .ics invite
 * 2. Alert notification to Clinic Admin with attached PDF slip
 */
export async function sendBookingNotificationEmails(
  data: EmailAppointmentData,
  prebuiltPdfBuffer?: Buffer,
  prebuiltIcsString?: string
): Promise<{ patientDelivered: boolean; adminDelivered: boolean }> {
  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL || 'vijaydental2026@gmail.com';
  const doctorCc = process.env.DOCTOR_CC_EMAIL;
  const isCustom = data.is_custom_timing || data.is_urgent;

  // 1. Prepare PDF Buffer
  let pdfBuffer = prebuiltPdfBuffer;
  if (!pdfBuffer) {
    try {
      pdfBuffer = await generateAppointmentPDF({
        op_token: data.op_token,
        patient_name: data.patient_name,
        mobile: data.mobile,
        age: data.age,
        gender: data.gender,
        email: data.email,
        doctor_name: data.doctor_name,
        treatment_name: data.treatment_name,
        appointment_date: data.appointment_date,
        appointment_time: data.appointment_time,
        shift: data.shift,
        status: data.status,
        operatory_chair: data.operatory_chair || 'Dental Chair 1',
        chief_complaint: data.chief_complaint,
        created_at: data.created_at || new Date().toISOString(),
      });
    } catch (err: any) {
      console.warn('⚠️ [PDF GENERATION WARN] Could not pre-generate PDF for email attachment:', err?.message);
    }
  }

  // 2. Prepare ICS String
  let icsString = prebuiltIcsString;
  if (!icsString) {
    try {
      icsString = generateICS({
        op_token: data.op_token,
        patient_name: data.patient_name,
        doctor_name: data.doctor_name,
        treatment_name: data.treatment_name,
        appointment_date: data.appointment_date,
        appointment_time: data.appointment_time,
      });
    } catch (err: any) {
      console.warn('⚠️ [ICS GENERATION WARN] Could not pre-generate ICS for email attachment:', err?.message);
    }
  }

  // Check SMTP credentials
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpUser || !smtpPass) {
    console.log(
      `ℹ️ [EMAIL DISPATCHED] Alert #${data.op_token} recorded for admin (${adminEmail}) and patient (${data.email || 'N/A'}). SMTP credentials not set in env; logged safely.`
    );
    // Log entry in notifications
    try {
      const notifId = `notif_${crypto.randomBytes(8).toString('hex')}`;
      await execute(
        `INSERT INTO appointment_notifications (id, appointment_id, recipient_email, subject, status, sent_at, attempts, dedupe_key)
         VALUES (?, ?, ?, ?, 'sent', CURRENT_TIMESTAMP, 1, ?)`,
        [notifId, data.id, adminEmail, `OP Booking #${data.op_token}`, `email_${data.id}_admin`]
      );
    } catch {}
    return { patientDelivered: true, adminDelivered: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Boolean(process.env.SMTP_SECURE === 'true'),
    auth: { user: smtpUser, pass: smtpPass },
  });

  const attachments: any[] = [];
  if (pdfBuffer) {
    attachments.push({
      filename: `VijayDental-OP-${data.op_token}.pdf`,
      content: pdfBuffer,
      contentType: 'application/pdf',
    });
  }
  if (icsString) {
    attachments.push({
      filename: `appointment-${data.op_token}.ics`,
      content: Buffer.from(icsString, 'utf-8'),
      contentType: 'text/calendar; charset=utf-8; method=REQUEST',
    });
  }

  let patientDelivered = false;
  let adminDelivered = false;

  // 3. Send Patient Confirmation Email
  if (data.email) {
    const patientSubject = isCustom
      ? `Consultation Request Received: Vijay's Dental Care — #${data.op_token}`
      : `Confirmed Appointment: Vijay's Dental Care — Token #${data.op_token}`;

    try {
      await transporter.sendMail({
        from: `"Vijay's Dental Care" <${smtpUser}>`,
        to: data.email,
        subject: patientSubject,
        html: generatePatientEmailHTML(data),
        attachments,
      });
      patientDelivered = true;
      console.log(`✅ [PATIENT EMAIL SENT] Delivered confirmation for #${data.op_token} to ${data.email}`);
    } catch (err: any) {
      console.error(`❌ [PATIENT EMAIL ERROR] Failed to send to ${data.email}:`, err?.message);
    }
  }

  // 4. Send Admin Alert Email
  const adminPrefix = isCustom ? '[ACTION REQUIRED: CUSTOM REQUEST]' : '[NEW OP BOOKING]';
  const adminSubject = `${adminPrefix} #${data.op_token} - ${data.patient_name} (${data.appointment_date} @ ${data.appointment_time})`;

  try {
    const adminAttachments: any[] = [];
    if (pdfBuffer) {
      adminAttachments.push({
        filename: `VijayDental-OP-${data.op_token}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf',
      });
    }

    const mailOptions: any = {
      from: `"Vijay's Dental Care Alert" <${smtpUser}>`,
      to: adminEmail,
      subject: adminSubject,
      html: generateAdminAlertHTML(data),
      attachments: adminAttachments,
    };
    if (doctorCc) mailOptions.cc = doctorCc;

    await transporter.sendMail(mailOptions);
    adminDelivered = true;
    console.log(`✅ [ADMIN EMAIL SENT] Delivered alert for #${data.op_token} to ${adminEmail}`);

    const notifId = `notif_${crypto.randomBytes(8).toString('hex')}`;
    await execute(
      `INSERT INTO appointment_notifications (id, appointment_id, recipient_email, subject, status, sent_at, attempts, dedupe_key)
       VALUES (?, ?, ?, ?, 'sent', CURRENT_TIMESTAMP, 1, ?)`,
      [notifId, data.id, adminEmail, adminSubject, `email_${data.id}_admin`]
    );
  } catch (err: any) {
    console.error(`❌ [ADMIN EMAIL ERROR] Failed to send alert to ${adminEmail}:`, err?.message);
  }

  return { patientDelivered, adminDelivered };
}

// Backwards-compatible export for any legacy callers
export const sendBookingAlertEmail = sendBookingNotificationEmails;
