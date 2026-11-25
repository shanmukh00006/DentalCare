import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { TREATMENTS, CLINIC_DETAILS } from '../constants/clinic';
import { Calendar, ChevronRight, CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react';

interface TreatmentsPageProps {
  onOpenBookingModal: (treatmentId?: string) => void;
}

export const TreatmentsPage: React.FC<TreatmentsPageProps> = ({ onOpenBookingModal }) => {
  const consultation = TREATMENTS.find((t) => t.isDefault);
  const coreTreatments = TREATMENTS.filter((t) => t.isCore);

  return (
    <>
      <Helmet>
        <title>Dental Treatments & Procedures — {CLINIC_DETAILS.name} | Addanki, AP</title>
        <meta
          name="description"
          content="Explore comprehensive dental treatments at Vijay's Dental Care, Addanki: Root Canal Treatment, Orthodontic Braces, Dental Implants, Crowns and Bridges, Wisdom Tooth Extraction, Scaling."
        />
      </Helmet>

      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-black text-teal-800 tracking-wider uppercase bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
            Clinical Services • Addanki, AP
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-[#0F2942] tracking-tight">
            Our Dental Treatments
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            All six core procedures and routine oral health checkups are performed by our resident specialists using high-precision techniques and strict sterilization standards.
          </p>
        </div>

        {/* General Consultation Highlight (Default Option) */}
        {consultation && (
          <div className="bg-gradient-to-r from-teal-50 via-teal-100/40 to-emerald-50 rounded-3xl p-8 border border-teal-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl text-left">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-teal-800 bg-teal-200/80 px-2.5 py-0.5 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-teal-700" />
                <span>Primary Recommendation • No Self-Diagnosis Required</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F2942] tracking-tight">
                {consultation.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {consultation.fullDesc}
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              <Link
                to={`/treatments/${consultation.slug}`}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-teal-300 text-teal-900 font-bold text-xs hover:bg-white transition text-center"
              >
                Learn More
              </Link>

              <button
                onClick={() => onOpenBookingModal(consultation.id)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md shadow-teal-600/20 active:scale-95 transition text-center"
              >
                Book Consultation (₹0)
              </button>
            </div>
          </div>
        )}

        {/* 6 Core Treatment Detailed Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {coreTreatments.map((tr) => (
            <div
              key={tr.id}
              className="bg-white rounded-3xl p-7 shadow-lg border border-slate-200 text-left flex flex-col justify-between hover:border-teal-400 hover:shadow-xl transition group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 font-black text-sm flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition">
                    {tr.name[0]}
                  </span>
                  <span className="text-[10px] text-teal-700 font-extrabold uppercase tracking-wider bg-teal-50 px-2 py-0.5 rounded">
                    Core Procedure
                  </span>
                </div>

                <h3 className="text-xl font-black text-[#0F2942] tracking-tight group-hover:text-teal-700 transition">
                  {tr.name}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {tr.shortDesc}
                </p>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {tr.clinicalDetails.map((detail, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-[11px] text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between gap-2">
                <Link
                  to={`/treatments/${tr.slug}`}
                  className="text-xs font-bold text-slate-500 hover:text-teal-700 flex items-center gap-0.5 transition"
                >
                  <span>Detailed Overview</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  onClick={() => onOpenBookingModal(tr.id)}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-xs transition active:scale-95 flex items-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book Slot</span>
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </>
  );
};
