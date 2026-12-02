import React from 'react';
import { 
  Printer, 
  Download, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  User, 
  CreditCard,
  MessageCircle,
  AlertCircle,
  Navigation
} from 'lucide-react';
import { Appointment } from '../../types';
import { CLINIC_DETAILS, formatBookingDate } from '../../constants/clinic';
import { getPDFDownloadUrl, downloadICSFile } from '../../services/api';

interface WatermarkedOPSlipProps {
  appointment: Appointment;
  onClose?: () => void;
}

export const WatermarkedOPSlip: React.FC<WatermarkedOPSlipProps> = ({ appointment, onClose }) => {
  const isPending = appointment.status === 'pending_approval' || Boolean(appointment.is_custom_timing) || Boolean(appointment.is_urgent);

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `*VIJAY'S DENTAL CARE — APPOINTMENT CONFIRMATION*\n\n` +
      `*OP Token:* #${appointment.op_token}\n` +
      `*Patient:* ${appointment.patient_name} (${appointment.age}y / ${appointment.gender})\n` +
      `*Doctor:* ${appointment.doctor_name}\n` +
      `*Treatment:* ${appointment.treatment_name}\n` +
      `*Scheduled Slot:* ${appointment.appointment_date} @ ${appointment.appointment_time} (${appointment.shift.toUpperCase()} SHIFT)\n` +
      `*Status:* ${isPending ? 'REQUEST RECEIVED (PENDING SPECIALIST REVIEW)' : appointment.status.replace('_', ' ').toUpperCase()}\n` +
      `*Location:* Bunglow Road, Opp. Sri Chaitanya School, Addanki, AP 523201\n` +
      `*Emergency Helpline:* +91 95509 54235\n\n` +
      `_Note: ₹0 Online Advance. 100% payment collected directly at clinic reception._`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const pdfUrl = getPDFDownloadUrl(appointment.op_token, appointment.access_key, appointment.mobile);

  return (
    <div className="space-y-4">
      
      {/* If custom timing or urgent request, display clear callback status banner */}
      {isPending && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3 animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <h4 className="font-extrabold text-amber-900 text-sm">
              Custom Request Received — Awaiting Specialist Review
            </h4>
            <p className="mt-1 text-amber-800">
              Your consultation request <strong>#{appointment.op_token}</strong> has been received by our clinic reception. Our clinical coordinator will review your requested time and call you at <strong>{appointment.mobile}</strong> within 2 hours to confirm your consultation.
            </p>
          </div>
        </div>
      )}

      {/* Action Toolbar (Hidden in Print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-2xl bg-slate-100 border border-slate-200">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-ping"></span>
          <span className="text-xs font-black text-slate-800">
            {isPending ? 'Consultation Request Registered' : 'Outpatient (OP) Slip Ready'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Download PDF Slip */}
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download OP Slip (PDF)</span>
          </a>

          {/* Add to Calendar (.ics) */}
          <button
            onClick={() => downloadICSFile(appointment)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs"
            title="Download .ics file for Google Calendar, Apple Calendar, or Outlook"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Add to Calendar (.ics)</span>
          </button>

          {/* Print Slip */}
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print OP Slip</span>
          </button>

          {/* WhatsApp Share */}
          <button
            onClick={handleWhatsAppShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Share on WhatsApp</span>
          </button>
        </div>
      </div>

      {/* Printable Watermarked Hospital OP Slip */}
      <div 
        id="printable-op-slip"
        className="relative bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl overflow-hidden text-slate-800"
      >
        {/* Subtle Centered Watermark (opacity: ~0.05) */}
        <div 
          className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center select-none"
          style={{ opacity: 0.05 }}
        >
          <div className="transform -rotate-12 text-center">
            <div className="text-6xl sm:text-7xl font-black text-[#0F2942] tracking-tighter uppercase">
              VIJAY'S DENTAL CARE
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0D9488] tracking-widest mt-2 uppercase">
              ADDANKI • AP
            </div>
          </div>
        </div>

        {/* Content Container (z-10 above watermark) */}
        <div className="relative z-10 space-y-6">
          
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#0F2942] text-white flex items-center justify-center font-black text-2xl shadow-md border border-teal-500/30">
                <span className="text-teal-400">V</span>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-[#0F2942] tracking-tight leading-none">
                  VIJAY'S <span className="text-teal-600">DENTAL CARE</span>
                </h1>
                <p className="text-[11px] font-bold text-teal-700 tracking-wide mt-1">
                  COMPREHENSIVE DENTAL CARE & ORTHODONTICS
                </p>
                <p className="text-[10px] text-slate-500">
                  Bunglow Road, Opp. Sri Chaitanya School, NSP Colony, Addanki, AP 523201
                </p>
              </div>
            </div>

            <div className="text-right sm:text-right">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                Helpline & Appointments
              </span>
              <a 
                href={`tel:${CLINIC_DETAILS.phoneRaw}`} 
                className="text-xs font-black text-[#0F2942] hover:text-teal-700 transition"
              >
                +91 95509 54235
              </a>
              <span className="text-[10px] text-slate-500 block">
                drjaganmohanvelaga@gmail.com
              </span>
            </div>
          </div>

          {/* Subheader Title */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-teal-50 border border-teal-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
              <span className="text-xs font-black text-teal-950 uppercase tracking-wider">
                {isPending ? 'CUSTOM TIMING REQUEST ACKNOWLEDGEMENT' : 'OUTPATIENT (OP) APPOINTMENT CONFIRMATION SLIP'}
              </span>
            </div>
            <span className="text-[11px] font-bold text-slate-700">
              Booking Date: {formatBookingDate(appointment.created_at)}
            </span>
          </div>

          {/* Primary OP Token & Status Callout Box */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-teal-700 block">
                Outpatient OP Token
              </span>
              <span className="text-2xl font-black text-[#0F2942] tracking-tight">
                #{appointment.op_token}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                Booking Status
              </span>
              <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider mt-1 ${
                appointment.status === 'cancelled' || appointment.status === 'rejected'
                  ? 'bg-rose-100 text-rose-800 border border-rose-300'
                  : isPending
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-teal-100 text-teal-900 border border-teal-300'
              }`}>
                {isPending ? 'Pending Review' : appointment.status.replace('_', ' ')}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                Allocated Operatory
              </span>
              <span className="text-xs font-black text-slate-800 mt-1 block">
                {appointment.operatory_chair || 'Dental Chair 1'}
              </span>
            </div>
          </div>

          {/* Detailed Data Table */}
          <div className="rounded-2xl border border-slate-200 overflow-hidden text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              
              {/* Left Column: Patient Details */}
              <div className="p-4 space-y-3 bg-white">
                <h4 className="font-black text-[#0F2942] text-[11px] uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-teal-600" />
                  <span>Patient Information</span>
                </h4>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Patient Full Name:</span>
                    <strong className="text-slate-900">{appointment.patient_name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Age & Gender:</span>
                    <span className="text-slate-900 font-semibold">{appointment.age} Yrs • {appointment.gender}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Contact Mobile:</span>
                    <span className="text-slate-900 font-semibold">{appointment.mobile}</span>
                  </div>
                  {appointment.email && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Confirmation Email:</span>
                      <span className="text-slate-900 font-medium truncate max-w-[180px]">{appointment.email}</span>
                    </div>
                  )}
                  {appointment.chief_complaint && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-slate-500 block mb-0.5">Chief Complaint / Symptoms:</span>
                      <p className="text-slate-800 italic bg-slate-50 p-2 rounded-xl text-[11px]">
                        "{appointment.chief_complaint}"
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Clinical Details */}
              <div className="p-4 space-y-3 bg-white">
                <h4 className="font-black text-[#0F2942] text-[11px] uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-teal-600" />
                  <span>Consultation Details</span>
                </h4>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Consulting Specialist:</span>
                    <strong className="text-slate-900 text-right">{appointment.doctor_name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Procedure / Service:</span>
                    <span className="text-teal-800 font-bold text-right">{appointment.treatment_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Appointment Date:</span>
                    <strong className="text-slate-900">{appointment.appointment_date}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Scheduled Time Slot:</span>
                    <strong className="text-teal-700">{appointment.appointment_time} ({appointment.shift.toUpperCase()} Shift)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Booking Date (Issued):</span>
                    <span className="text-slate-900 font-semibold text-right">{formatBookingDate(appointment.created_at)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Clinic Location:</span>
                    <span className="text-slate-900 font-medium text-right">Addanki, AP</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Transparent Payment Policy Box */}
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-2.5">
            <CreditCard className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[11px] text-amber-900 uppercase tracking-wide">
                100% In-Clinic Payment Policy (₹0 Online Advance)
              </strong>
              <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed">
                ₹0 paid online. Please pay at the clinic reception. Arrive 10 minutes before your slot. We accept Cash, UPI (Google Pay, PhonePe, Paytm), and Debit/Credit Cards.
              </p>
            </div>
          </div>

          {/* Hospital Guidelines & Directions */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="font-bold text-slate-800">Hospital Check-In Guidelines:</div>
              <div>• Please arrive 10 minutes prior to your allocated slot for thermal screening and chair preparation.</div>
              <div>• Present your OP token number (<strong>#{appointment.op_token}</strong>) or registered phone number at reception.</div>
            </div>
            <a
              href={CLINIC_DETAILS.googleMapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="no-print shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Get Directions</span>
            </a>
          </div>

          {/* Footer Disclaimer */}
          <div className="text-center pt-2 border-t border-slate-200 text-[10px] text-slate-400">
            Disclaimer: This document is an outpatient appointment reservation slip. It does not constitute a clinical diagnosis, medical prescription, or financial receipt. Vijay's Dental Care, Addanki, AP.
          </div>

        </div>
      </div>
    </div>
  );
};
