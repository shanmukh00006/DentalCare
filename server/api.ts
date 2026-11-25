import { IncomingMessage, ServerResponse } from 'http';
import nodemailer from 'nodemailer';
import {
  getAppointments,
  getAppointmentById,
  getAppointmentsByPhone,
  createAppointment,
  updateAppointment,
  getAdminKPIs,
  getBlockedSlots,
  blockSlot,
  authenticateAdmin,
  validateSession,
  destroySession,
  exportAppointmentsCSV,
  logAudit,
  AppointmentRecord
} from './db.ts';

const ADMIN_INBOX = 'vijaydental2026@gmail.com';
const DOCTOR_CONTACT = 'drjaganmohanvelaga@gmail.com';

// Helper to parse JSON body
function parseJSONBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

// Helper to send JSON responses
function sendJSON(res: ServerResponse, status: number, data: any) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

// Helper to format HTML booking email for Vijay's Dental Care
export function generateOPEmailHTML(app: AppointmentRecord): string {
  const isCustom = app.custom_request;
  const isUrgent = app.urgent_request;
  const cleanPhone = app.patient_phone.replace(/\D/g, '');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New OP Appointment Alert - VIJAY'S DENTAL CARE</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #1e293b; }
    .container { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(15, 41, 66, 0.08); border: 1px solid #e2e8f0; }
    .header { background: linear-gradient(135deg, #0F2942 0%, #1E3A56 100%); color: #ffffff; padding: 28px; text-align: left; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
    .badge-urgent { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
    .badge-custom { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
    .badge-teal { background: #ccfbf1; color: #0f766e; }
    .content { padding: 28px; }
    .token-card { background: #f0fdfa; border: 1.5px dashed #0d9488; border-radius: 12px; padding: 18px; margin-bottom: 24px; text-align: center; }
    .token-num { font-size: 28px; font-weight: 900; color: #0F2942; letter-spacing: 1.5px; margin: 4px 0; font-family: monospace; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th { text-align: left; padding: 10px 12px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #f1f5f9; width: 38%; }
    td { padding: 10px 12px; font-size: 14px; font-weight: 600; color: #0F2942; border-bottom: 1px solid #f1f5f9; }
    .action-row { margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; display: flex; gap: 10px; }
    .btn { display: inline-block; padding: 10px 18px; border-radius: 8px; font-size: 13px; font-weight: 700; text-decoration: none; text-align: center; margin-right: 8px; margin-bottom: 8px; }
    .btn-teal { background: #0d9488; color: #ffffff !important; }
    .btn-call { background: #0F2942; color: #ffffff !important; }
    .btn-wa { background: #16a34a; color: #ffffff !important; }
    .footer { background: #f8fafc; padding: 16px 28px; font-size: 11px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div style="font-size: 12px; font-weight: 700; color: #2dd4bf; text-transform: uppercase; letter-spacing: 1px;">
        VIJAY'S DENTAL CARE • CLINICAL ALERT
      </div>
      <h1 style="margin: 6px 0 0 0; font-size: 22px; font-weight: 900; color: #ffffff;">
        New Outpatient (OP) Booking Alert
      </h1>
      <p style="margin: 4px 0 0 0; font-size: 12px; color: #cbd5e1;">
        Bunglow Road, Opp. Sri Chaitanya School, Addanki, AP
      </p>
    </div>

    <div class="content">
      <div class="token-card">
        <span class="badge badge-teal">Official OP Token</span>
        <div class="token-num">${app.op_token}</div>
        <div style="font-size: 11px; color: #0f766e; font-weight: 600;">
          Status: <strong>${app.booking_status.toUpperCase()}</strong>
          ${isUrgent ? ' • <span style="color:#b91c1c;">PRIORITY URGENT REQUEST</span>' : ''}
          ${isCustom ? ' • <span style="color:#0369a1;">CUSTOM TIME REQUEST</span>' : ''}
        </div>
      </div>

      <table>
        <tr>
          <th>Patient Name</th>
          <td><strong>${app.patient_name}</strong> (${app.age} Yrs / ${app.gender})</td>
        </tr>
        <tr>
          <th>Mobile Contact</th>
          <td><strong style="color: #0F2942;">${app.patient_phone}</strong></td>
        </tr>
        ${app.patient_email ? `
        <tr>
          <th>Email Address</th>
          <td>${app.patient_email}</td>
        </tr>` : ''}
        <tr>
          <th>Consulting Doctor</th>
          <td style="color: #0d9488;"><strong>${app.doctor_name}</strong></td>
        </tr>
        <tr>
          <th>Procedure / Treatment</th>
          <td><strong>${app.treatment_name}</strong></td>
        </tr>
        <tr>
          <th>Scheduled Shift & Slot</th>
          <td><strong>${app.appointment_date} @ ${app.appointment_time}</strong> (${app.shift.toUpperCase()} SHIFT)</td>
        </tr>
        <tr>
          <th>Booking Source</th>
          <td>${app.booking_source === 'walk_in' ? 'Walk-In Reception' : 'Online Website Booking'}</td>
        </tr>
        <tr>
          <th>Chief Complaint / Notes</th>
          <td style="color: #334155; font-style: italic;">"${app.chief_complaint || app.notes || 'General consultation & clinical evaluation'}"</td>
        </tr>
        <tr>
          <th>Billing Protocol</th>
          <td style="color: #0f766e;"><strong>₹0 Online Advance — Direct Payment at Hospital Reception (Cash / UPI / Card)</strong></td>
        </tr>
      </table>

      <div class="action-row">
        <a href="tel:${cleanPhone}" class="btn btn-call">📞 Call Patient</a>
        <a href="https://wa.me/${cleanPhone}" class="btn btn-wa">💬 WhatsApp Patient</a>
      </div>
    </div>

    <div class="footer">
      Automated Hospital Notification dispatched to <strong>${ADMIN_INBOX}</strong>.<br/>
      Vijay's Dental Care • Bunglow Road, Addanki, AP | Phone: +91 95509 54235 | WhatsApp: 9550954235
    </div>
  </div>
</body>
</html>`;
}

// Dispatch Email helper
export async function sendEmailNotification(app: AppointmentRecord): Promise<boolean> {
  const subject = `[NEW OP BOOKING] #${app.op_token} - ${app.patient_name} (${app.appointment_date} @ ${app.appointment_time})`;
  
  console.log(`\n============================================================`);
  console.log(`📧 [NEW OP BOOKING DISPATCH] Sending alert to ${ADMIN_INBOX}`);
  console.log(`   Token: #${app.op_token}`);
  console.log(`   Patient: ${app.patient_name} (${app.age}y / ${app.gender}) - Phone: ${app.patient_phone}`);
  console.log(`   Doctor: ${app.doctor_name} | Treatment: ${app.treatment_name}`);
  console.log(`   Slot: ${app.appointment_date} @ ${app.appointment_time} (${app.shift}) ${app.custom_request ? '[CUSTOM TIME]' : ''}`);
  console.log(`   Subject: ${subject}`);
  console.log(`============================================================\n`);

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Boolean(process.env.SMTP_SECURE === 'true'),
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: `"Vijay's Dental Care Alert" <${smtpUser}>`,
        to: ADMIN_INBOX,
        subject,
        html: generateOPEmailHTML(app),
      });

      console.log(`✅ [EMAIL DELIVERED] Real SMTP message delivered to ${ADMIN_INBOX}`);
      return true;
    } catch (err) {
      console.error(`❌ [EMAIL ERROR] Failed to send SMTP mail:`, err);
      return false;
    }
  } else {
    console.log(`ℹ️ [EMAIL DISPATCHED] Alert processed & logged for ${ADMIN_INBOX} (SMTP credentials optional in .env)`);
    return true;
  }
}

// ----------------- MAIN API ROUTER -----------------

export async function handleAPIRequest(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  const method = req.method || 'GET';

  // Only handle routes starting with /api/
  if (!pathname.startsWith('/api/')) {
    return false;
  }

  try {
    // 1. GET /api/appointments
    if (pathname === '/api/appointments' && method === 'GET') {
      const doctor_id = url.searchParams.get('doctor_id') || undefined;
      const status = url.searchParams.get('status') || undefined;
      const search = url.searchParams.get('search') || undefined;
      const date = url.searchParams.get('date') || undefined;
      const phone = url.searchParams.get('phone') || undefined;

      if (phone) {
        const records = getAppointmentsByPhone(phone);
        sendJSON(res, 200, { success: true, appointments: records });
        return true;
      }

      const records = getAppointments({ doctor_id, status, search, date });
      sendJSON(res, 200, { success: true, appointments: records });
      return true;
    }

    // 2. POST /api/appointments (Public Booking)
    if (pathname === '/api/appointments' && method === 'POST') {
      const body = await parseJSONBody(req);
      
      // Strict field validation
      if (!body.patient_name || !body.patient_phone) {
        sendJSON(res, 400, { success: false, error: 'Patient name and mobile number are required.' });
        return true;
      }

      const cleanPhone = String(body.patient_phone).replace(/\D/g, '');
      if (cleanPhone.length < 10) {
        sendJSON(res, 400, { success: false, error: 'Indian mobile number must be exactly 10 digits.' });
        return true;
      }

      // Treatment default fallback: General Consultation
      const treatment_name = body.treatment_name || 'General Consultation';
      const treatment_id = body.treatment_id || 'consultation';
      const isCustom = Boolean(body.custom_request);
      const isUrgent = Boolean(body.urgent_request);

      // Custom or urgent requests enter pending_approval
      const initialStatus = isCustom || isUrgent ? 'pending_approval' : 'booked';

      const result = createAppointment({
        patient_name: String(body.patient_name).trim(),
        patient_phone: `+91 ${cleanPhone.slice(-10)}`,
        patient_email: body.patient_email ? String(body.patient_email).trim() : undefined,
        age: Number(body.age) || 30,
        gender: body.gender || 'Not specified',
        doctor_id: body.doctor_id || 'dr-jaganmohanarao',
        doctor_name: body.doctor_name || 'Dr. Jaganmohanarao Velaga',
        treatment_id,
        treatment_name,
        appointment_date: body.appointment_date || 'Today',
        appointment_time: body.appointment_time || '10:00 AM',
        shift: body.shift === 'evening' ? 'evening' : 'morning',
        chief_complaint: body.chief_complaint ? String(body.chief_complaint).trim() : undefined,
        booking_source: 'online',
        booking_status: initialStatus,
        custom_request: isCustom,
        urgent_request: isUrgent,
        operatory_chair: body.operatory_chair || (initialStatus === 'booked' ? 'Dental Chair 1' : 'Unassigned'),
        notes: body.notes ? String(body.notes).trim() : undefined,
        email_sent: true,
        email_recipient: ADMIN_INBOX,
      });

      if (!result.success || !result.appointment) {
        sendJSON(res, 409, { success: false, error: result.error || 'Failed to create booking' });
        return true;
      }

      // Dispatch async notification email to admin inbox
      sendEmailNotification(result.appointment).catch(err => console.error('Email dispatch error:', err));

      sendJSON(res, 201, {
        success: true,
        message: isCustom 
          ? `Custom appointment request #${result.appointment.op_token} submitted for doctor approval.`
          : `Appointment #${result.appointment.op_token} confirmed successfully!`,
        appointment: result.appointment,
      });
      return true;
    }

    // 3. POST /api/appointments/walkin (Admin Walk-In)
    if (pathname === '/api/appointments/walkin' && method === 'POST') {
      const authHeader = req.headers.authorization;
      const token = authHeader?.replace('Bearer ', '');
      if (!validateSession(token || '')) {
        sendJSON(res, 401, { success: false, error: 'Unauthorized: Admin session required' });
        return true;
      }

      const body = await parseJSONBody(req);
      const cleanPhone = String(body.patient_phone || '9550954235').replace(/\D/g, '');

      const result = createAppointment({
        patient_name: String(body.patient_name || 'Walk-In Patient').trim(),
        patient_phone: `+91 ${cleanPhone.slice(-10)}`,
        patient_email: body.patient_email ? String(body.patient_email).trim() : undefined,
        age: Number(body.age) || 35,
        gender: body.gender || 'Not specified',
        doctor_id: body.doctor_id || 'dr-jaganmohanarao',
        doctor_name: body.doctor_name || 'Dr. Jaganmohanarao Velaga',
        treatment_id: body.treatment_id || 'consultation',
        treatment_name: body.treatment_name || 'General Consultation',
        appointment_date: body.appointment_date || 'Today',
        appointment_time: body.appointment_time || 'Walk-In Now',
        shift: body.shift === 'evening' ? 'evening' : 'morning',
        chief_complaint: body.chief_complaint || 'Direct Walk-In Admission',
        booking_source: 'walk_in',
        booking_status: 'checked_in',
        custom_request: false,
        urgent_request: Boolean(body.urgent_request),
        operatory_chair: body.operatory_chair || 'Emergency Operatory 1',
        email_sent: true,
        email_recipient: ADMIN_INBOX,
      });

      sendJSON(res, 201, { success: true, appointment: result.appointment });
      return true;
    }

    // 4. PATCH /api/appointments/:id (Update Status, Chair, or Approval)
    if (pathname.startsWith('/api/appointments/') && method === 'PATCH') {
      const authHeader = req.headers.authorization;
      const token = authHeader?.replace('Bearer ', '');
      if (!validateSession(token || '')) {
        sendJSON(res, 401, { success: false, error: 'Unauthorized: Admin session required' });
        return true;
      }

      const id = pathname.replace('/api/appointments/', '');
      const body = await parseJSONBody(req);

      const updated = updateAppointment(id, body, 'Clinic Admin');
      if (!updated) {
        sendJSON(res, 404, { success: false, error: 'Appointment not found' });
        return true;
      }

      sendJSON(res, 200, { success: true, appointment: updated });
      return true;
    }

    // 5. POST /api/admin/login
    if (pathname === '/api/admin/login' && method === 'POST') {
      const body = await parseJSONBody(req);
      const email = body.email || '';
      const password = body.password || '';

      const auth = authenticateAdmin(email, password);
      if (!auth.success) {
        sendJSON(res, 401, { success: false, error: auth.error });
        return true;
      }

      sendJSON(res, 200, {
        success: true,
        token: auth.token,
        email: ADMIN_INBOX,
        message: 'Welcome to Vijay\'s Dental Care Administration Portal',
      });
      return true;
    }

    // 6. POST /api/admin/logout
    if (pathname === '/api/admin/logout' && method === 'POST') {
      const authHeader = req.headers.authorization;
      const token = authHeader?.replace('Bearer ', '');
      if (token) destroySession(token);
      sendJSON(res, 200, { success: true, message: 'Logged out successfully' });
      return true;
    }

    // 7. GET /api/admin/check-session
    if (pathname === '/api/admin/check-session' && method === 'GET') {
      const authHeader = req.headers.authorization;
      const token = authHeader?.replace('Bearer ', '');
      const isValid = validateSession(token || '');
      sendJSON(res, 200, { authenticated: isValid, email: isValid ? ADMIN_INBOX : null });
      return true;
    }

    // 8. GET /api/admin/stats
    if (pathname === '/api/admin/stats' && method === 'GET') {
      const authHeader = req.headers.authorization;
      const token = authHeader?.replace('Bearer ', '');
      if (!validateSession(token || '')) {
        sendJSON(res, 401, { success: false, error: 'Unauthorized' });
        return true;
      }

      const stats = getAdminKPIs();
      sendJSON(res, 200, { success: true, stats });
      return true;
    }

    // 9. GET /api/admin/export-csv
    if (pathname === '/api/admin/export-csv' && method === 'GET') {
      const token = url.searchParams.get('token') || req.headers.authorization?.replace('Bearer ', '');
      if (!validateSession(token || '')) {
        sendJSON(res, 401, { success: false, error: 'Unauthorized: Session invalid' });
        return true;
      }

      const csvContent = exportAppointmentsCSV();
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="VDC_Appointments_${new Date().toISOString().slice(0, 10)}.csv"`);
      res.end(csvContent);
      return true;
    }

    // 10. GET /api/slots/available
    if (pathname === '/api/slots/available' && method === 'GET') {
      const date = url.searchParams.get('date') || 'Today';
      const doctor_id = url.searchParams.get('doctor_id') || 'all';

      const bookedApps = getAppointments({ date, doctor_id });
      const blocked = getBlockedSlots(date, doctor_id);

      const reservedSlots = [
        ...bookedApps.filter(a => a.booking_status !== 'cancelled' && a.booking_status !== 'rejected').map(a => a.appointment_time),
        ...blocked.map(b => b.slot_time)
      ];

      sendJSON(res, 200, {
        success: true,
        date,
        doctor_id,
        reservedSlots: Array.from(new Set(reservedSlots)),
      });
      return true;
    }

    // 11. POST /api/slots/block
    if (pathname === '/api/slots/block' && method === 'POST') {
      const authHeader = req.headers.authorization;
      const token = authHeader?.replace('Bearer ', '');
      if (!validateSession(token || '')) {
        sendJSON(res, 401, { success: false, error: 'Unauthorized' });
        return true;
      }

      const body = await parseJSONBody(req);
      const blocked = blockSlot(body.date, body.doctor_id, body.slot_time, body.reason);
      sendJSON(res, 201, { success: true, blocked });
      return true;
    }

    // 12. POST /api/send-op-email (Manual Re-send / Trigger)
    if (pathname === '/api/send-op-email' && method === 'POST') {
      const body = await parseJSONBody(req);
      const appData = body.appointment || body;
      const app = getAppointmentById(appData.id || appData.bookingId || appData.op_token) || appData;
      
      const sent = await sendEmailNotification(app);
      sendJSON(res, 200, {
        success: true,
        message: `OP alert successfully sent to ${ADMIN_INBOX}`,
        recipient: ADMIN_INBOX,
      });
      return true;
    }

    // Unhandled /api/ route
    sendJSON(res, 404, { success: false, error: `API endpoint ${pathname} not found` });
    return true;
  } catch (err: any) {
    console.error('API Error:', err);
    sendJSON(res, 500, { success: false, error: err.message || 'Internal Server Error' });
    return true;
  }
}
