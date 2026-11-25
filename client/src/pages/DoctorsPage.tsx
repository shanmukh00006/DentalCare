import React from 'react';
import { Helmet } from 'react-helmet-async';
import { DOCTORS, CLINIC_DETAILS } from '../constants/clinic';
import { Award, Calendar, Phone, Mail, CheckCircle2, ShieldCheck, Heart } from 'lucide-react';

interface DoctorsPageProps {
  onOpenBookingModal: (doctorId?: string) => void;
}

export const DoctorsPage: React.FC<DoctorsPageProps> = ({ onOpenBookingModal }) => {
  return (
    <>
      <Helmet>
        <title>Our Doctors — {CLINIC_DETAILS.name} | Resident Dental Specialists in Addanki</title>
        <meta
          name="description"
          content="Meet Dr. Jaganmohanarao Velaga (14+ yrs MDS Orthodontics) and Dr. Kilaru Gayathri (9+ yrs BDS Dental Surgeon) at Vijay's Dental Care in Addanki. Full-time resident specialists."
        />
      </Helmet>

      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-black text-teal-800 tracking-wider uppercase bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
            Resident Dental Specialists • Addanki, AP
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-[#0F2942] tracking-tight">
            Meet Our Experienced Doctors
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Our resident dental specialists are committed to providing personalized, high-quality dental care to the community of Addanki. Both doctors perform all six core dental procedures.
          </p>
        </div>

        {/* Both Doctor Profile Cards */}
        <div className="space-y-10">
          {DOCTORS.map((doc, index) => (
            <div
              key={doc.id}
              className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-200 text-left grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Doctor Avatar & Identity Badge */}
              <div className="lg:col-span-4 space-y-4">
                <div className="w-24 h-24 rounded-3xl bg-[#0F2942] text-teal-300 flex items-center justify-center font-black text-3xl shadow-lg border border-teal-500/30">
                  <span>{doc.name.split(' ')[1]?.[0] || 'D'}{doc.name.split(' ')[2]?.[0] || 'V'}</span>
                </div>

                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-black uppercase border border-teal-200">
                    <Award className="w-3.5 h-3.5 text-teal-600" />
                    <span>{doc.experienceLabel}</span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-[#0F2942] tracking-tight mt-2">
                    {doc.name}
                  </h2>
                  <p className="text-xs font-extrabold text-teal-700">
                    {doc.qualification} • {doc.specialty}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Resident Specialist at Vijay's Dental Care, Addanki
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => onOpenBookingModal(doc.id)}
                    className="w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-2 active:scale-95"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Book Appointment with {doc.name.split(' ')[1]}</span>
                  </button>
                </div>
              </div>

              {/* Bio & Clinical Practice Areas */}
              <div className="lg:col-span-8 space-y-5">
                <div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-1">
                    Professional Biography
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {doc.bio}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">
                    Clinical Treatments & Practice Areas
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {doc.practiceAreas.map((area, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                        <span>{area}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200 text-xs text-teal-950 flex items-center justify-between">
                  <div>
                    <span className="font-black block">Both Specialists Perform All Procedures</span>
                    <span className="text-slate-600 text-[11px]">No artificial restrictions; schedule with your preferred doctor.</span>
                  </div>
                  <span className="text-[10px] font-bold text-teal-800 bg-teal-200/80 px-2.5 py-0.5 rounded-full">
                    Verified
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </>
  );
};
