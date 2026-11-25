import React from 'react';
import { Link } from 'react-router-dom';
import { TREATMENTS } from '../../constants/clinic';
import { Calendar, ChevronRight, Sparkles, CheckCircle2 } from 'lucide-react';

interface TreatmentsSectionProps {
  onOpenBookingModal?: (treatmentId?: string) => void;
}

export const TreatmentsSection: React.FC<TreatmentsSectionProps> = ({ onOpenBookingModal }) => {
  const core6Treatments = TREATMENTS.filter((t) => t.isCore);
  const consultation = TREATMENTS.find((t) => t.isDefault);

  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-black text-teal-800 tracking-wider uppercase bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
          Comprehensive Services • Addanki, AP
        </span>
        <h2 className="text-3xl sm:text-4xl font-black text-[#0F2942] tracking-tight">
          Our Dental Treatments & Care
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          From painless root canals and tooth alignment braces to permanent implants and routine hygiene, we provide complete oral healthcare for your entire family.
        </p>
      </div>

      {/* Prominent Callout for General Consultation (Default Option) */}
      {consultation && (
        <div className="bg-gradient-to-r from-teal-50 via-teal-100/50 to-emerald-50 rounded-3xl p-6 sm:p-8 border border-teal-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl text-left">
            <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-teal-800 bg-teal-200/80 px-2.5 py-0.5 rounded-full">
              <Sparkles className="w-3 h-3 text-teal-700" />
              Not Sure What You Need? Start Here
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-[#0F2942] tracking-tight">
              {consultation.name}
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Never worry about self-diagnosing. Book a general consultation and let Dr. Jaganmohanarao Velaga or Dr. Kilaru Gayathri evaluate your teeth and gums with digital clarity.
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <Link
              to={`/treatments/${consultation.slug}`}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-teal-300 text-teal-900 font-bold text-xs hover:bg-white transition text-center"
            >
              Learn More
            </Link>

            {onOpenBookingModal ? (
              <button
                onClick={() => onOpenBookingModal(consultation.id)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md shadow-teal-600/20 active:scale-95 transition text-center"
              >
                Book Consultation (₹0)
              </button>
            ) : (
              <Link
                to="/book-appointment"
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md shadow-teal-600/20 active:scale-95 transition text-center"
              >
                Book Consultation (₹0)
              </Link>
            )}
          </div>
        </div>
      )}

      {/* 6 Core Treatment Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {core6Treatments.map((tr) => (
          <div
            key={tr.id}
            className="bg-white rounded-3xl p-6 shadow-lg border border-slate-200/90 text-left flex flex-col justify-between hover:border-teal-400 hover:shadow-xl transition group"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 font-black text-xs flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition">
                  {tr.name[0]}
                </span>
                <span className="text-[10px] text-teal-700 font-extrabold uppercase tracking-wider bg-teal-50 px-2 py-0.5 rounded">
                  In-Clinic
                </span>
              </div>

              <h3 className="text-lg font-black text-[#0F2942] tracking-tight group-hover:text-teal-700 transition">
                {tr.name}
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed">
                {tr.shortDesc}
              </p>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                {tr.clinicalDetails.slice(0, 2).map((detail, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-[11px] text-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                    <span>{detail}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between gap-2">
              <Link
                to={`/treatments/${tr.slug}`}
                className="text-xs font-bold text-slate-500 hover:text-teal-700 flex items-center gap-0.5 transition"
              >
                <span>Learn More</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>

              {onOpenBookingModal ? (
                <button
                  onClick={() => onOpenBookingModal(tr.id)}
                  className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-xs transition active:scale-95 flex items-center gap-1.5"
                >
                  <Calendar className="w-3 h-3" />
                  <span>Book This</span>
                </button>
              ) : (
                <Link
                  to="/book-appointment"
                  className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-xs transition active:scale-95 flex items-center gap-1.5"
                >
                  <Calendar className="w-3 h-3" />
                  <span>Book This</span>
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

    </section>
  );
};
