import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, Users, ChevronRight, Check } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Column: Visual Badges Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0F2942] rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/10 rounded-full blur-2xl pointer-events-none"></div>
            
            <span className="text-xs font-black uppercase tracking-wider text-teal-400 block mb-2">
              Our Clinical Philosophy
            </span>
            <h3 className="text-2xl font-black text-white leading-tight">
              Patient-First Care with Strict Sterilization.
            </h3>
            <p className="text-xs text-slate-300 mt-3 leading-relaxed">
              We believe in honest clinical assessments, transparent treatment recommendations, and genuine pain-free dentistry for patients of all generations.
            </p>

            <div className="mt-6 pt-6 border-t border-slate-700/80 space-y-3">
              <div className="flex items-center gap-3 text-xs font-bold text-teal-300">
                <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Strict Autoclave & Instrument Sterilization Protocols</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-slate-200">
                <Users className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Dedicated Care for Children, Adults & Senior Citizens</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-slate-200">
                <Heart className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Priority Reception Check-In for Scheduled Consultations</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Narrative */}
        <div className="lg:col-span-7 space-y-5 text-left">
          <span className="text-xs font-black text-teal-800 tracking-wider uppercase bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
            About VIJAY'S DENTAL CARE • Addanki
          </span>

          <h2 className="text-3xl sm:text-4xl font-black text-[#0F2942] tracking-tight">
            Committed to Your Dental Health.
          </h2>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Located conveniently on Bunglow Road in Addanki, <strong>VIJAY'S DENTAL CARE</strong> brings comprehensive dental and orthodontic care under one trusted roof. Our clinic operates with two full-time resident dental specialists: <strong>Dr. Jaganmohanarao Velaga (MDS Orthodontics, 14+ years)</strong> and <strong>Dr. Kilaru Gayathri (BDS Dental Surgeon, 9+ years)</strong>.
          </p>

          <p className="text-sm text-slate-600 leading-relaxed">
            Whether you require preventive cleaning, root canal therapy, teeth alignment with orthodontic braces, or complete implant rehabilitation, both of our resident doctors perform all core procedures with gentle hands and modern clinical equipment.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0"></span>
              <span>Strict Autoclave Sterilization Protocols</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0"></span>
              <span>Central Addanki Location (Opp. Sri Chaitanya)</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0"></span>
              <span>₹0 Advance — Pay at Reception Desk</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0"></span>
              <span>Full-Time Resident Doctors in Addanki</span>
            </div>
          </div>

          <div className="pt-3">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs font-extrabold text-teal-700 hover:text-teal-900 transition"
            >
              <span>Read Full Clinic Story & Sterilization Standards</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
};
