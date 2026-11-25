import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { TREATMENTS, CLINIC_DETAILS, DOCTORS } from '../constants/clinic';
import { Calendar, CheckCircle2, ShieldCheck, ChevronLeft, ArrowRight, Phone } from 'lucide-react';

interface TreatmentDetailPageProps {
  onOpenBookingModal: (treatmentId?: string) => void;
}

export const TreatmentDetailPage: React.FC<TreatmentDetailPageProps> = ({ onOpenBookingModal }) => {
  const { slug } = useParams<{ slug: string }>();
  const treatment = TREATMENTS.find((t) => t.slug === slug);

  if (!treatment) {
    return (
      <div className="py-20 max-w-xl mx-auto px-4 text-center space-y-4">
        <h1 className="text-2xl font-black text-[#0F2942]">Treatment Not Found</h1>
        <p className="text-sm text-slate-600">The procedure you are looking for is not listed or has moved.</p>
        <Link
          to="/treatments"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white font-bold text-xs"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to All Treatments</span>
        </Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{treatment.name} — {CLINIC_DETAILS.name} | Addanki, AP</title>
        <meta name="description" content={treatment.shortDesc} />
      </Helmet>

      <div className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 text-left">
        
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            to="/treatments"
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-teal-700 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to All Treatments</span>
          </Link>
        </div>

        {/* Hero Header */}
        <div className="bg-[#0F2942] rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-xl space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 font-extrabold text-[11px] uppercase tracking-wider border border-teal-500/30">
            <span>Clinical Procedure • Addanki, AP</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
            {treatment.name}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            {treatment.shortDesc}
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onOpenBookingModal(treatment.id)}
              className="px-6 py-3 rounded-2xl bg-teal-500 hover:bg-teal-400 text-[#0F2942] font-black text-xs shadow-lg transition flex items-center gap-2 active:scale-95"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment for {treatment.name.split(' ')[0]} (₹0)</span>
            </button>

            <a
              href={`tel:${CLINIC_DETAILS.phoneRaw}`}
              className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition flex items-center gap-2"
            >
              <Phone className="w-4 h-4 text-teal-300" />
              <span>Inquire by Phone</span>
            </a>
          </div>
        </div>

        {/* Detailed Clinical Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Clinical Narrative */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-8 border border-slate-200 shadow-md space-y-6">
            <div>
              <h2 className="text-xl font-black text-[#0F2942] tracking-tight">
                Procedure Overview & Clinical Approach
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {treatment.fullDesc}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-black text-[#0F2942] uppercase tracking-wider mb-3">
                Key Clinical Indications & Steps
              </h3>
              <div className="space-y-2.5">
                {treatment.clinicalDetails.map((detail, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>{detail}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-xs text-teal-950 flex items-center justify-between">
              <div>
                <strong className="block text-teal-900">100% In-Clinic Transparency</strong>
                <span className="text-slate-600 text-[11px]">Pay directly at hospital reception. No hidden costs.</span>
              </div>
              <span className="text-[10px] font-black bg-teal-200/80 px-2.5 py-0.5 rounded text-teal-900">
                ₹0 Advance
              </span>
            </div>
          </div>

          {/* Right Column: Attending Doctors */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md space-y-4">
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-wider">
                Attending Specialists
              </h3>
              <p className="text-xs text-slate-600 leading-snug">
                Both resident doctors are fully qualified to perform {treatment.name} at Vijay's Dental Care:
              </p>

              <div className="space-y-3 pt-1">
                {DOCTORS.map((doc) => (
                  <div key={doc.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                    <div className="font-bold text-[#0F2942]">{doc.name}</div>
                    <div className="text-[11px] text-teal-700 font-semibold">{doc.qualification} ({doc.experienceYears}+ yrs)</div>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onOpenBookingModal(treatment.id)}
                  className="w-full py-2.5 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-xs transition"
                >
                  Reserve Slot Online
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </>
  );
};
