import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Heart, 
  Sparkles, 
  Award, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Accessibility, 
  ArrowRight,
  Calendar,
  Phone,
  MessageCircle,
  Activity
} from 'lucide-react';
import { CLINIC_DETAILS, CLINIC_TIMINGS, DOCTORS } from '../data/mockData';

interface AboutPageProps {
  onOpenBooking: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenBooking }) => {
  return (
    <div className="py-12 space-y-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
          About VIJAY'S DENTAL CARE • Addanki, AP
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-[#0F2942] tracking-tight">
          Committed to Your Dental Health.
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Providing modern, pain-free dental healthcare to families in Addanki and surrounding regions with verified clinical excellence and honest patient-first care.
        </p>
      </div>

      {/* Main Story & Values Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2942]">
            A Trusted Centre for Comprehensive Family Dentistry
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Founded with a commitment to bring top-tier dental treatments to Addanki, <strong>VIJAY'S DENTAL CARE</strong> operates under the leadership of two full-time resident dental specialists: <strong>Dr. Jaganmohanarao Velaga (MDS Orthodontics, 14+ years)</strong> and <strong>Dr. Kilaru Gayathri (BDS Dental Surgeon, 9+ years)</strong>.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Our treatment approach eliminates the anxiety and discomfort traditionally associated with dental procedures. Whether it is a routine cleaning, painless root canal therapy, teeth alignment with braces, or dental implants, we take time to explain each step and present clear, honest treatment recommendations.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-slate-900">Hospital-Grade Sterilization</h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  We adhere to strict Class-B vacuum autoclave protocols. All diagnostic instruments and handpieces undergo multi-tier sterilization for complete patient protection.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <Heart className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-slate-900">Patient-Centric Care for All Generations</h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  From young children requiring gentle pediatric fillings to adults seeking smile alignments and seniors needing full bridge restorations, every patient is treated with dignity.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <Accessibility className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-slate-900">Wheelchair-Friendly Ground Floor Facility</h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Easily accessible ground floor clinic located opposite Sri Chaitanya School on Bunglow Road with ample parking and step-free access for elderly patients.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Feature Card */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-[#0F2942] text-white rounded-3xl p-8 shadow-xl border border-slate-800 space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-teal-500/20 text-teal-300">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black">Our Clinical Principles</h3>
                <p className="text-xs text-teal-200">What guides every consultation</p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-200">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span><strong>No Unnecessary Procedures:</strong> We only recommend treatments genuinely required for your oral health and function.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span><strong>Painless Anesthesia Protocol:</strong> Modern topical numbing and precision computerized techniques ensure a gentle visit.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span><strong>100% In-Clinic Payment Transparency:</strong> Zero online prepayment. Fees are discussed upfront and settled at reception.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span><strong>Continuous Shift Coverage:</strong> Morning and evening shifts Monday through Saturday, plus Sunday morning consultations.</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-700/80 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 block">Emergency & Appointments:</span>
                <span className="font-extrabold text-sm text-teal-300">+91 95509 54235</span>
              </div>
              <button
                onClick={onOpenBooking}
                className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition"
              >
                Book Appointment
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Resident Leadership Section */}
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Resident Leadership
          </span>
          <h2 className="text-3xl font-black text-[#0F2942] mt-2">
            The Specialists Behind Your Care
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Both doctors reside and practice full-time in Addanki, ensuring dependable follow-up care.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">
          {DOCTORS.map(doc => (
            <div key={doc.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-4">
                <img src={doc.image} alt={doc.name} className="w-16 h-16 rounded-2xl object-cover border border-slate-200" />
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">{doc.name}</h3>
                  <p className="text-xs font-bold text-teal-700">{doc.degrees}</p>
                  <p className="text-xs text-slate-500">{doc.experienceYears}+ Years Clinical Practice</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {doc.bio}
              </p>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <Link to="/doctors" className="text-xs font-bold text-teal-700 hover:underline">
                  View Full Schedule →
                </Link>
                <button
                  onClick={onOpenBooking}
                  className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition"
                >
                  Book with Doctor
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 text-center space-y-4 max-w-4xl mx-auto border border-slate-800">
        <h3 className="text-2xl sm:text-3xl font-black">
          Experience Gentle, Specialist Dental Care in Addanki
        </h3>
        <p className="text-sm text-slate-300 max-w-xl mx-auto">
          Visit Vijay's Dental Care on Bunglow Road, opposite Sri Chaitanya School. Appointments and walk-ins welcome.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            onClick={onOpenBooking}
            className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition"
          >
            Book an Appointment
          </button>
          <a
            href={CLINIC_DETAILS.googleMapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
          >
            Get Driving Directions
          </a>
        </div>
      </div>

    </div>
  );
};
