import React, { Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Phone, Sparkles, ChevronRight, ShieldCheck } from 'lucide-react';
import { CLINIC_DETAILS } from '../../constants/clinic';
import { ToothHero3D } from './ToothHero3D';

interface HeroSectionProps {
  onOpenBookingModal?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenBookingModal }) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/50 via-white to-slate-50 pt-10 sm:pt-14 pb-16 border-b border-slate-100">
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
              Personalized dental care with resident specialists, modern clinical approaches, and honest guidance for your family's oral health. Led by full-time resident doctors in Addanki with convenient morning and evening shifts.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {onOpenBookingModal ? (
                <button
                  onClick={onOpenBookingModal}
                  className="px-6 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm shadow-lg shadow-teal-600/25 active:scale-95 transition flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Consultation Slot (₹0)</span>
                </button>
              ) : (
                <Link
                  to="/book-appointment"
                  className="px-6 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm shadow-lg shadow-teal-600/25 active:scale-95 transition flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Consultation Slot (₹0)</span>
                </Link>
              )}

              <a
                href={`tel:${CLINIC_DETAILS.phoneRaw}`}
                className="px-5 py-3.5 rounded-2xl border border-slate-300 hover:border-slate-400 bg-white text-slate-800 font-bold text-sm shadow-xs transition flex items-center gap-2"
              >
                <Phone className="w-4 h-4 text-teal-600" />
                <span>Call Hospital (+91 95509 54235)</span>
              </a>

              <Link
                to="/treatments"
                className="px-4 py-3.5 rounded-2xl text-slate-600 hover:text-teal-700 font-bold text-sm transition flex items-center gap-1"
              >
                <span>6 Core Treatments</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* In-Clinic Payment Assurance Badge */}
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                <span>₹0 Online Advance • 100% In-Clinic Payment</span>
              </span>
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>14+ & 9+ Years Specialist Experience</span>
              </span>
            </div>
          </div>

          {/* Right Column: Interactive 3D Tooth & Resident Leadership Card */}
          <div className="lg:col-span-5 space-y-4">
            {/* 3D Interactive Tooth Canvas */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-4 shadow-xl border border-slate-200/90 relative overflow-hidden">
              <Suspense fallback={<div className="w-full aspect-square flex items-center justify-center text-xs text-slate-400">Loading 3D Visual...</div>}>
                <ToothHero3D />
              </Suspense>

              {/* Resident Leadership Badge */}
              <div className="mt-2 bg-[#0F2942] rounded-2xl p-4 text-white text-left space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-300">
                    Resident Specialists • Addanki
                  </span>
                  <span className="text-[10px] bg-teal-500/20 text-teal-300 border border-teal-500/30 px-2 py-0.5 rounded-full font-bold">
                    Full-Time
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div>
                    <div className="font-extrabold text-white text-[12px]">Dr. Jaganmohanarao Velaga</div>
                    <div className="text-[10px] text-teal-300 font-semibold">MDS (Orthodontics) • 14+ Yrs</div>
                  </div>
                  <div>
                    <div className="font-extrabold text-white text-[12px]">Dr. Kilaru Gayathri</div>
                    <div className="text-[10px] text-teal-300 font-semibold">BDS (Dental Surgeon) • 9+ Yrs</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-700/80 flex items-center justify-between text-[10px] text-slate-300">
                  <span>Mon–Sat: 9AM–2PM & 5PM–8PM</span>
                  <span className="text-teal-300 font-bold">Sunday: 9AM–1PM</span>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between p-2.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span className="font-bold text-[11px]">Strict Autoclave Sterilization Protocol For Every Patient</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
