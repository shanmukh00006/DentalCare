import React from 'react';
import { Link } from 'react-router-dom';
import { DOCTORS } from '../../constants/clinic';
import { Award, Calendar, ChevronRight, Mail, Phone, ShieldCheck, UserCheck } from 'lucide-react';

interface DoctorsSectionProps {
  onOpenBookingModal?: (doctorId?: string) => void;
}

export const DoctorsSection: React.FC<DoctorsSectionProps> = ({ onOpenBookingModal }) => {
  return (
    <section className="py-16 bg-slate-100/70 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-black text-teal-800 tracking-wider uppercase bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
            Resident Specialists • Addanki, AP
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#0F2942] tracking-tight">
            Meet Our Experienced Doctors
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Both resident doctors are available full-time at Vijay's Dental Care in Addanki. Both perform all six clinical procedures, ensuring uninterrupted patient care and immediate attention.
          </p>
        </div>

        {/* 2 Doctor Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {DOCTORS.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/90 text-left flex flex-col justify-between hover:border-teal-400 transition"
            >
              <div className="space-y-5">
                {/* Header Profile with Placeholder Avatar */}
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#0F2942] text-teal-300 flex items-center justify-center font-black text-xl shadow-md border border-teal-500/30 shrink-0">
                    <span>{doc.name.split(' ')[1]?.[0] || 'D'}{doc.name.split(' ')[2]?.[0] || 'V'}</span>
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 text-[10px] font-extrabold uppercase border border-teal-200">
                      <Award className="w-3 h-3 text-teal-600" />
                      <span>{doc.experienceLabel}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-[#0F2942] tracking-tight mt-1">
                      {doc.name}
                    </h3>
                    <p className="text-xs font-bold text-teal-700">
                      {doc.qualification} • {doc.specialty}
                    </p>
                  </div>
                </div>

                {/* Bio */}
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {doc.bio}
                </p>

                {/* Practice Areas */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block">
                    Clinical Procedures & Special Focus:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {doc.practiceAreas.map((area, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-600 shrink-0"></span>
                        <span>{area}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-6 mt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/doctors"
                  className="text-xs font-bold text-slate-600 hover:text-teal-700 flex items-center gap-1 transition"
                >
                  <span>View Full Profile</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>

                {onOpenBookingModal ? (
                  <button
                    onClick={() => onOpenBookingModal(doc.id)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition active:scale-95"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book with {doc.name.split(' ')[1]}</span>
                  </button>
                ) : (
                  <Link
                    to="/book-appointment"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition active:scale-95"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book Consultation (₹0)</span>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
