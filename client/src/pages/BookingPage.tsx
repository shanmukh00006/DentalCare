import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { BookingWizardModal } from '../components/booking/BookingWizardModal';
import { CLINIC_DETAILS } from '../constants/clinic';
import { Appointment } from '../types';
import { ShieldCheck, Clock, CreditCard, Sparkles } from 'lucide-react';

export const BookingPage: React.FC = () => {
  const navigate = useNavigate();
  const [booked, setBooked] = useState<Appointment | null>(null);

  return (
    <>
      <Helmet>
        <title>Book Dental Appointment — {CLINIC_DETAILS.name} | Addanki, AP</title>
        <meta
          name="description"
          content="Book your clinical dental consultation online at Vijay's Dental Care, Addanki. Reserve slots with Dr. Jaganmohanarao Velaga or Dr. Kilaru Gayathri. ₹0 online advance."
        />
      </Helmet>

      <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
        
        {/* Header Pitch */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span>Official Clinical Appointment Desk</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-[#0F2942] tracking-tight">
            Book Your Dental Consultation
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Reserve your preferred consultation slot directly with our resident dental specialists at Vijay's Dental Care, Addanki. Immediate confirmation with zero online advance.
          </p>

          {/* 3 Trust Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left">
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-black text-slate-800">₹0 Online Advance</div>
                <div className="text-[10px] text-slate-500">Pay at clinic reception</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-black text-slate-800">Instant OP Token</div>
                <div className="text-[10px] text-slate-500">Confirmed slot hold</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-black text-slate-800">Strict Sterilization</div>
                <div className="text-[10px] text-slate-500">100% sterile instruments</div>
              </div>
            </div>
          </div>
        </div>

        {/* Standalone Wizard Container */}
        <div>
          <BookingWizardModal
            isOpen={true}
            isStandalonePage={true}
            onClose={() => navigate('/')}
            onAppointmentBooked={(app) => setBooked(app)}
          />
        </div>

      </div>
    </>
  );
};
