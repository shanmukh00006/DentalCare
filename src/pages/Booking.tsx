import React, { useState } from 'react';
import { BookingWizardModal } from '../components/BookingWizardModal';
import { QueuePatient } from '../types';
import { ShieldCheck, Calendar, Clock, CreditCard, Sparkles, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const BookingPage: React.FC = () => {
  const navigate = useNavigate();
  const [bookedAppointment, setBookedAppointment] = useState<QueuePatient | null>(null);

  const handleBooked = (appointment: QueuePatient) => {
    setBookedAppointment(appointment);
  };

  const handleClose = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto mb-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5 text-teal-600" />
          <span>Official Hospital Appointment Desk</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-[#0F2942] tracking-tight">
          Book Your Clinical Consultation
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto mt-2">
          Reserve your preferred time slot directly with Dr. Jaganmohanarao Velaga or Dr. Kilaru Gayathri at Vijay's Dental Care, Addanki.
        </p>

        {/* 3 Hospital Trust Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto mt-6">
          <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 text-left shadow-sm">
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-800">₹0 Online Advance</div>
              <div className="text-[11px] text-slate-500">Pay directly at reception</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 text-left shadow-sm">
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-800">Instant OP Token</div>
              <div className="text-[11px] text-slate-500">Confirmed slot hold</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 text-left shadow-sm">
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-800">Class-B Sterilization</div>
              <div className="text-[11px] text-slate-500">100% sterile instruments</div>
            </div>
          </div>
        </div>
      </div>

      {/* Standalone Wizard Desk */}
      <div className="max-w-4xl mx-auto">
        <BookingWizardModal
          isOpen={true}
          isStandalonePage={true}
          onClose={handleClose}
          onAppointmentBooked={handleBooked}
        />
      </div>
    </div>
  );
};
