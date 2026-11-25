import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Phone, Sparkles, CreditCard, ShieldCheck } from 'lucide-react';
import { CLINIC_DETAILS } from '../../constants/clinic';

interface CtaSectionProps {
  onOpenBookingModal?: () => void;
}

export const CtaSection: React.FC<CtaSectionProps> = ({ onOpenBookingModal }) => {
  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-[#0F2942] rounded-3xl p-8 sm:p-12 text-white text-center relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl mx-auto space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 font-extrabold text-[11px] uppercase tracking-wider border border-teal-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fast & Effortless Slot Booking</span>
          </span>

          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            Your Dental Appointment Is Just a Few Steps Away.
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Choose a convenient time, book your consultation and visit Vijay's Dental Care. Our resident specialists are ready to help your family maintain healthy, confident smiles.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-3">
            {onOpenBookingModal ? (
              <button
                onClick={onOpenBookingModal}
                className="px-7 py-3.5 rounded-2xl bg-teal-500 hover:bg-teal-400 text-[#0F2942] font-black text-sm shadow-xl active:scale-95 transition flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Your Appointment</span>
              </button>
            ) : (
              <Link
                to="/book-appointment"
                className="px-7 py-3.5 rounded-2xl bg-teal-500 hover:bg-teal-400 text-[#0F2942] font-black text-sm shadow-xl active:scale-95 transition flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Your Appointment</span>
              </Link>
            )}

            <a
              href={`tel:${CLINIC_DETAILS.phoneRaw}`}
              className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition flex items-center gap-2"
            >
              <Phone className="w-4 h-4 text-teal-300" />
              <span>Call +91 95509 54235</span>
            </a>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-teal-400" />
              <span>₹0 Online Advance</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
              <span>Instant Watermarked OP Slip</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
