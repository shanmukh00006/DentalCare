import React from 'react';
import { QueuePatient } from '../types';
import { 
  Printer, 
  Download, 
  MessageCircle, 
  CheckCircle2, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  ShieldCheck,
  Calendar,
  AlertTriangle
} from 'lucide-react';

interface WatermarkedOPSlipProps {
  appointment: QueuePatient;
  onClose?: () => void;
  showActions?: boolean;
}

export const WatermarkedOPSlip: React.FC<WatermarkedOPSlipProps> = ({
  appointment,
  onClose,
  showActions = true,
}) => {
  const cleanPhone = appointment.patientPhone.replace(/\D/g, '');

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const text = `🏥 *VIJAY'S DENTAL CARE - OUTPATIENT (OP) SLIP*
*OP Token:* ${appointment.bookingId}
*Patient:* ${appointment.patientName} (${appointment.age}y / ${appointment.gender})
*Doctor:* ${appointment.doctorName}
*Treatment:* ${appointment.treatmentName}
*Date & Slot:* ${appointment.date} @ ${appointment.slotTime}
*Operatory:* ${appointment.chair}
*Payment:* Direct In-Clinic Payment (₹0 Online Advance)
*Clinic Address:* Bunglow Road, opp. Sri Chaitanya School, NSP Colony, Addanki, AP 523201
*Location Map:* https://www.google.com/searchviewer/10?svid=CCYSESoPCg0vZy8xMWZtejR2bXg4GAo
*Helpline:* +91 95509 54235`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="space-y-4">
      {/* Action Bar (Hidden on print) */}
      {showActions && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-100 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Official Outpatient (OP) Token #{appointment.bookingId}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShareWhatsApp}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition active:scale-95"
              title="Share OP Slip on WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Share WhatsApp</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#0F2942] hover:bg-slate-800 text-white font-bold text-xs shadow-md shadow-slate-900/20 transition active:scale-95"
              title="Print or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Download PDF</span>
            </button>
          </div>
        </div>
      )}

      {/* Hospital-Grade Watermarked OP Slip Container */}
      <div 
        id="printable-op-slip"
        className="printable-op-slip-area relative bg-white rounded-3xl border-2 border-slate-300 p-6 sm:p-8 shadow-xl overflow-hidden text-slate-900"
      >
        {/* Centered Official Subtle Watermark (Low Opacity 0.07) */}
        <div 
          className="absolute inset-0 pointer-events-none flex items-center justify-center select-none"
          style={{ zIndex: 0 }}
        >
          <div className="opacity-[0.06] transform -rotate-12 flex flex-col items-center justify-center">
            <img 
              src="/vijay-dental-logo.jpg" 
              alt="Watermark Logo" 
              className="w-72 sm:w-96 h-auto grayscale object-contain" 
            />
            <span className="text-4xl sm:text-6xl font-black tracking-widest text-[#0F2942] uppercase mt-2">
              VIJAY'S DENTAL CARE
            </span>
            <span className="text-lg font-bold text-slate-700 tracking-wider">
              OFFICIAL CLINICAL RECORD • ADDANKI
            </span>
          </div>
        </div>

        {/* Content Layer (Above Watermark) */}
        <div className="relative z-10 space-y-6">
          
          {/* Header Alignment */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#0F2942] pb-5">
            {/* Logo on Left */}
            <div className="flex items-center gap-3.5">
              <div className="h-14 sm:h-16 w-auto rounded-xl overflow-hidden border border-orange-500/30 bg-gradient-to-r from-orange-600 to-amber-600 p-0.5 shadow-md">
                <img 
                  src="/vijay-dental-logo.jpg" 
                  alt="VIJAY'S DENTAL CARE" 
                  className="h-full w-auto object-contain" 
                />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-[#0F2942] tracking-tight leading-tight">
                  VIJAY'S <span className="text-orange-600">DENTAL CARE</span>
                </h1>
                <p className="text-xs font-bold text-teal-700 tracking-wide uppercase">
                  Advanced Dental Care & Implant Centre
                </p>
                <p className="text-[11px] text-slate-500">
                  Your Smile, Our Passion • Addanki, AP 523201
                </p>
              </div>
            </div>

            {/* Address & Contact on Right */}
            <div className="text-left sm:text-right text-xs space-y-0.5 text-slate-700">
              <div className="font-bold text-[#0F2942]">Addanki Clinic Address:</div>
              <p className="text-[11px] text-slate-600 leading-snug">
                Bunglow Road, opp. Sri Chaitanya School,<br />
                NSP Colony, Addanki, Andhra Pradesh 523201
              </p>
              <div className="text-[11px] text-slate-600 font-semibold pt-1">
                <span>📞 Phone: +91 95509 54235</span> | <span>WhatsApp: 9550954235</span>
              </div>
              <div className="text-[11px] text-teal-700 font-bold">
                ✉️ shanmukhmuvva@gmail.com
              </div>
            </div>
          </div>

          {/* Outpatient Token Strip */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Official Outpatient Registration (OP) Number
              </span>
              <span className="text-2xl font-black text-[#0F2942] tracking-wide font-mono">
                #{appointment.bookingId}
              </span>
            </div>

            <div className="text-left sm:text-right text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Booking Timestamp
              </span>
              <span className="font-bold text-slate-800">
                {appointment.date} | Generated Today
              </span>
              <span className="inline-block ml-2 text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                ● Confirmed & Queued
              </span>
            </div>
          </div>

          {/* Structured Patient & Appointment Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
            
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Patient Full Name
              </span>
              <span className="font-black text-slate-900 text-sm block mt-0.5">
                {appointment.patientName}
              </span>
              <span className="text-[11px] text-slate-600">
                {appointment.age} Years • {appointment.gender}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Registered Contact
              </span>
              <span className="font-bold text-slate-900 text-sm block mt-0.5">
                {appointment.patientPhone}
              </span>
              <span className="text-[10px] text-teal-700 font-semibold">
                SMS / WhatsApp Alert Dispatched
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Consulting Doctor
              </span>
              <span className="font-black text-[#0F2942] text-sm block mt-0.5">
                {appointment.doctorName}
              </span>
              <span className="text-[10px] text-slate-500">
                Resident Specialist • Vijay's Dental Care
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Treatment Procedure
              </span>
              <span className="font-extrabold text-teal-800 text-sm block mt-0.5">
                {appointment.treatmentName}
              </span>
              <span className="text-[10px] text-slate-500">
                All 6 procedures handled by both doctors
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200">
              <span className="text-[10px] font-bold text-teal-700 uppercase tracking-wider block">
                Confirmed Appointment Slot
              </span>
              <span className="font-black text-teal-900 text-base block mt-0.5">
                {appointment.slotTime}
              </span>
              <span className="text-[11px] font-bold text-teal-800">
                {appointment.date}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Operatory / Consultation Suite
              </span>
              <span className="font-bold text-slate-900 text-sm block mt-0.5">
                {appointment.chair}
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold">
                Zero Waiting Protocol Applied
              </span>
            </div>

          </div>

          {/* Chief Complaint / Notes */}
          {appointment.notes && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Chief Complaint / Patient Notes
              </span>
              <p className="text-slate-800 font-medium italic mt-0.5">
                "{appointment.notes}"
              </p>
            </div>
          )}

          {/* Billing & Payment Protocol Strip */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-50 via-emerald-50 to-teal-50 border border-teal-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-extrabold text-[#0F2942] text-sm block">
                Payment Protocol: ₹0 Online Advance
              </span>
              <span className="text-slate-700 text-[11px] mt-0.5 block">
                All consultation and procedure fees are payable directly at the hospital desk via <strong>Cash, UPI (Google Pay / PhonePe / Paytm), or Debit/Credit Cards</strong>.
              </span>
            </div>
            <div className="shrink-0 text-left sm:text-right">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-[11px] shadow-sm">
                Pay in Clinic Desk
              </span>
            </div>
          </div>

          {/* Clinic Hours & Patient Instructions */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="font-bold text-[#0F2942] block mb-1">Clinic Timings (Addanki):</span>
              <p className="text-slate-600 leading-snug">
                • <strong>Mon – Sat Morning:</strong> 09:00 AM – 02:00 PM<br />
                • <strong>Mon – Sat Evening:</strong> 05:00 PM – 08:00 PM<br />
                • <strong>Sunday Clinic:</strong> 09:00 AM – 01:00 PM
              </p>
            </div>

            <div>
              <span className="font-bold text-[#0F2942] block mb-1">Patient Instructions:</span>
              <p className="text-slate-600 leading-snug">
                1. Please present this OP slip at the reception desk 10 minutes prior to your slot.<br />
                2. Wear a mask if experiencing respiratory symptoms.<br />
                3. For emergency changes or queries, contact <strong>+91 95509 54235</strong>.
              </p>
            </div>
          </div>

          {/* Signatures & Official Stamp Line */}
          <div className="pt-4 border-t border-slate-300 flex flex-col sm:flex-row items-end justify-between gap-6 text-xs text-slate-600">
            <div>
              <p className="font-bold text-slate-800">VIJAY'S DENTAL CARE • CLINICAL RECORD</p>
              <p className="text-[10px] text-slate-500">
                Verified automated digital OP ticket issued by Vijay's Dental Care Hospital Management System.
              </p>
            </div>

            <div className="text-center sm:text-right">
              <div className="font-serif italic font-bold text-slate-800 text-sm">
                Dr. Jaganmohanarao Velaga / Dr. Kilaru Gayathri
              </div>
              <div className="border-t border-slate-400 mt-1 pt-1 text-[10px] uppercase font-bold text-slate-600 tracking-wider">
                Authorized Hospital Specialist Sign-Off
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
