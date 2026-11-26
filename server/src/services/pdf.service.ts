import PDFDocument from 'pdfkit';

export interface PDFAppointmentData {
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
  operatory_chair?: string;
  chief_complaint?: string;
  created_at: string;
}

export function generateAppointmentPDF(data: PDFAppointmentData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 40, bottom: 40, left: 45, right: 45 },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));

      // --- Subtle Centered Watermark (opacity: ~0.06) ---
      doc.save();
      doc.opacity(0.06);
      doc.fillColor('#0F2942');
      doc.fontSize(60);
      doc.font('Helvetica-Bold');
      doc.rotate(-30, { origin: [300, 420] });
      doc.text("VIJAY'S DENTAL CARE", 80, 400, { align: 'center', width: 440 });
      doc.fontSize(22);
      doc.text("ADDANKI • AP", 80, 470, { align: 'center', width: 440 });
      doc.restore();

      // --- Header Strip in Deep Clinical Navy ---
      doc.rect(45, 40, 505, 80).fill('#0F2942');
      doc.fillColor('#FFFFFF');
      doc.fontSize(20);
      doc.font('Helvetica-Bold');
      doc.text("VIJAY'S DENTAL CARE", 60, 52);

      doc.fontSize(9.5);
      doc.font('Helvetica');
      doc.fillColor('#0D9488');
      doc.text("COMPREHENSIVE DENTAL CARE & ORTHODONTICS", 60, 76);

      doc.fontSize(8);
      doc.fillColor('#94A3B8');
      doc.text("Bunglow Road, Opp. Sri Chaitanya School, NSP Colony, Addanki, AP 523201", 60, 90);
      doc.text("Emergency Helpline & WhatsApp: +91 95509 54235 | Email: drjaganmohanvelaga@gmail.com", 60, 102);

      // --- Title Banner ---
      doc.rect(45, 128, 505, 30).fill('#F0FDFA');
      doc.strokeColor('#CCFBF1').lineWidth(1).rect(45, 128, 505, 30).stroke();
      doc.fillColor('#0F2942');
      doc.font('Helvetica-Bold');
      doc.fontSize(11);
      doc.text("OUTPATIENT (OP) APPOINTMENT CONFIRMATION SLIP", 55, 137);

      // --- Token & Booking Metadata ---
      doc.rect(45, 168, 505, 45).fill('#F8FAFC');
      doc.strokeColor('#E2E8F0').lineWidth(1).rect(45, 168, 505, 45).stroke();

      doc.fillColor('#0D9488');
      doc.font('Helvetica-Bold');
      doc.fontSize(8.5);
      doc.text("OP TOKEN NUMBER", 60, 178);
      doc.fillColor('#0F2942');
      doc.fontSize(15);
      doc.text(`#${data.op_token}`, 60, 190);

      doc.fillColor('#64748B');
      doc.font('Helvetica');
      doc.fontSize(8.5);
      doc.text("BOOKING STATUS", 260, 178);
      doc.fillColor('#0D9488');
      doc.font('Helvetica-Bold');
      doc.fontSize(11);
      doc.text(data.status.replace('_', ' ').toUpperCase(), 260, 192);

      doc.fillColor('#64748B');
      doc.font('Helvetica');
      doc.fontSize(8.5);
      doc.text("ALLOCATED CHAIR", 410, 178);
      doc.fillColor('#0F2942');
      doc.font('Helvetica-Bold');
      doc.fontSize(10);
      doc.text(data.operatory_chair || "Dental Chair 1", 410, 192);

      // --- Detailed Patient & Clinical Data Grid ---
      let y = 228;
      const rowHeight = 24;

      const drawRow = (label: string, value: string, isAlternate: boolean) => {
        if (isAlternate) {
          doc.rect(45, y, 505, rowHeight).fill('#F8FAFC');
        }
        doc.strokeColor('#E2E8F0').lineWidth(0.5).rect(45, y, 505, rowHeight).stroke();

        doc.fillColor('#64748B');
        doc.font('Helvetica-Bold');
        doc.fontSize(9);
        doc.text(label, 58, y + 7);

        doc.fillColor('#0F2942');
        doc.font('Helvetica');
        doc.fontSize(9.5);
        doc.text(value, 200, y + 7, { width: 340, ellipsis: true });

        y += rowHeight;
      };

      drawRow("Patient Full Name", data.patient_name, false);
      drawRow("Age & Gender", `${data.age} Years • ${data.gender}`, true);
      drawRow("Contact Mobile", `${data.mobile} (Verified Indian Mobile)`, false);
      if (data.email) drawRow("Email Address", data.email, true);
      drawRow("Consulting Doctor", data.doctor_name, !data.email);
      drawRow("Clinical Procedure", data.treatment_name, Boolean(data.email));
      drawRow("Appointment Date", `${data.appointment_date} (${data.shift.toUpperCase()} SHIFT)`, !data.email);
      drawRow("Scheduled Time Slot", data.appointment_time, Boolean(data.email));
      if (data.chief_complaint) {
        drawRow("Chief Complaint / Notes", data.chief_complaint, !data.email);
      }

      y += 12;

      // --- Billing Policy Banner ---
      doc.rect(45, y, 505, 42).fill('#FFFBEB');
      doc.strokeColor('#FEF3C7').lineWidth(1).rect(45, y, 505, 42).stroke();
      doc.fillColor('#92400E');
      doc.font('Helvetica-Bold');
      doc.fontSize(9);
      doc.text("TRANSPARENT BILLING POLICY", 58, y + 8);
      doc.font('Helvetica');
      doc.fontSize(8);
      doc.text("₹0 Online Advance. 100% of consultation and treatment fees are payable directly at the hospital reception desk via Cash, UPI (Google Pay, PhonePe, Paytm), or Cards.", 58, y + 21, { width: 480 });

      y += 54;

      // --- Instructions for Patient ---
      doc.rect(45, y, 505, 50).fill('#F8FAFC');
      doc.strokeColor('#E2E8F0').lineWidth(1).rect(45, y, 505, 50).stroke();
      doc.fillColor('#0F2942');
      doc.font('Helvetica-Bold');
      doc.fontSize(8.5);
      doc.text("IMPORTANT CLINICAL INSTRUCTIONS:", 58, y + 8);
      doc.font('Helvetica');
      doc.fontSize(8);
      doc.fillColor('#475569');
      doc.text("• Please arrive 10 minutes prior to your allocated slot for thermal screening and chair preparation.", 58, y + 20);
      doc.text("• Present this OP token number (#" + data.op_token + ") or mobile number at reception for priority check-in.", 58, y + 32);

      // --- Footer Disclaimer ---
      doc.fontSize(7);
      doc.font('Helvetica');
      doc.fillColor('#94A3B8');
      doc.text(
        "Disclaimer: This document is an outpatient appointment reservation slip and does not constitute a clinical diagnosis, medical prescription, or financial receipt. Vijay's Dental Care, Addanki, AP.",
        45,
        780,
        { align: 'center', width: 505 }
      );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
