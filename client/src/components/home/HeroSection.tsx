import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Phone, Sparkles, ChevronRight, ShieldCheck, Heart } from 'lucide-react';
import { CLINIC_DETAILS, CLINIC_TIMINGS } from '../../constants/clinic';

interface HeroSectionProps {
  onOpenBookingModal?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenBookingModal }) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/50 via-white to-slate-50 pt-10 sm:pt-16 pb-16 border-b border-slate-100">
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/40 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Headlines & Pitch */}
          <div className="lg:col-span-7 space-y-5 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100/90 text-teal-900 text-xs font-black border border-teal-200 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              <span>VIJAY'S DENTAL CARE • Addanki, Andhra Pradesh</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0F2942] tracking-tight leading-[1.1]">
              Your Smile, <br className="hidden sm:inline" />
              <span className="text-teal-600">Our Priority.</span>
            </h1>

            <h2 className="text-lg sm:text-xl font-bold text-slate-700">
              Trusted Dental Care for Every Smile in Addanki.
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Experience personalized dental care with experienced doctors, modern treatment approaches and a commitment to your family's oral health. Led by full-time resident specialists in Addanki with a strict zero-waiting protocol for scheduled appointments.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {onOpenBookingModal ? (
                <button
                  onClick={onOpenBookingModal}
                  className="px-6 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm shadow-lg shadow-teal-600/25 active:scale-95 transition flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book an Appointment</span>
                </button>
              ) : (
                <Link
                  to="/book-appointment"
                  className="px-6 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm shadow-lg shadow-teal-600/25 active:scale-95 transition flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book an Appointment</span>
                </Link>
              )}

              <a
                href={`tel:${CLINIC_DETAILS.phoneRaw}`}
                className="px-5 py-3.5 rounded-2xl border border-slate-300 hover:border-slate-400 bg-white text-slate-800 font-bold text-sm shadow-xs transition flex items-center gap-2"
              >
                <Phone className="w-4 h-4 text-teal-600" />
                <span>Call the Clinic</span>
              </a>

              <Link
                to="/treatments"
                className="px-4 py-3.5 rounded-2xl text-slate-600 hover:text-teal-700 font-bold text-sm transition flex items-center gap-1"
              >
                <span>Explore Treatments</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* In-Clinic Payment Assurance Badge */}
            <div className="pt-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                <span>₹0 Online Advance • Pay directly at hospital reception</span>
              </span>
            </div>
          </div>

          {/* Right Column: Hero Visual Card */}
          <div className="lg:col-span-5">
            <div className="relative bg-white rounded-3xl p-6 shadow-xl border border-slate-200">
              <div className="bg-[#0F2942] rounded-2xl p-6 text-white space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-300">
                    Resident Leadership
                  </span>
                  <span className="text-[10px] bg-teal-500/20 text-teal-300 border border-teal-500/30 px-2 py-0.5 rounded-full font-bold">
                    Full-Time Addanki
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="border-b border-slate-700/80 pb-3">
                    <div className="text-base font-black text-white">Dr. Jaganmohanarao Velaga</div>
                    <div className="text-xs text-teal-300 font-bold">MDS (Orthodontics) • 14+ Years</div>
                    <div className="text-[11px] text-slate-300 mt-1">Orthodontics and Comprehensive Dental Care</div>
                  </div>

                  <div>
                    <div className="text-base font-black text-white">Dr. Kilaru Gayathri</div>
                    <div className="text-xs text-teal-300 font-bold">BDS (Dental Surgeon) • 9+ Years</div>
                    <div className="text-[11px] text-slate-300 mt-1">Dental Surgery and Comprehensive Dental Care</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-700/80 flex items-center justify-between text-[11px] text-slate-300">
                  <span>Mon–Sat: 9AM–2PM & 5PM–8PM</span>
                  <span className="text-teal-300 font-bold">Sunday 9AM–1PM</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between p-3 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span className="font-bold">Zero-Waiting Protocol for Scheduled Patients</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
