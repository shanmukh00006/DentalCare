import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, Users, Award, Calendar, ChevronRight, Phone } from 'lucide-react';
import { CLINIC_DETAILS, DOCTORS } from '../constants/clinic';

interface AboutPageProps {
  onOpenBookingModal: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenBookingModal }) => {
  return (
    <>
      <Helmet>
        <title>About Us — {CLINIC_DETAILS.name} | Addanki, Andhra Pradesh</title>
        <meta
          name="description"
          content="Learn about Vijay's Dental Care in Addanki. Our resident specialists, clinical philosophy, strict sterilization protocols, and comprehensive patient-first care."
        />
      </Helmet>

      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Header Hero */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-black text-teal-800 tracking-wider uppercase bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
            About VIJAY'S DENTAL CARE • Addanki, AP
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-[#0F2942] tracking-tight">
            Committed to Your Dental Health.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Delivering ethical, patient-friendly dental healthcare to families across Addanki and surrounding regions with verified clinical experience and modern treatment standards.
          </p>
        </div>

        {/* Narrative & Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5 text-left">
            <h2 className="text-2xl sm:text-3xl font-black text-[#0F2942]">
              A Dedicated Dental Centre Led by Resident Specialists
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Founded with the goal of providing high-quality, comprehensive dental care in Addanki, <strong>VIJAY'S DENTAL CARE</strong> is led by two resident dental practitioners: <strong>Dr. Jaganmohanarao Velaga (MDS Orthodontics, 14+ years)</strong> and <strong>Dr. Kilaru Gayathri (BDS Dental Surgeon, 9+ years)</strong>.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Unlike clinics dependent on visiting consultants, both of our doctors practice full-time on Bunglow Road, ensuring complete clinical continuity, accurate follow-ups, and zero waiting protocol for scheduled patients. Both doctors perform all core procedures, guaranteeing comprehensive care at all times.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={onOpenBookingModal}
                className="px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition"
              >
                Book Consultation Slot (₹0)
              </button>

              <a
                href={`tel:${CLINIC_DETAILS.phoneRaw}`}
                className="px-5 py-3 rounded-2xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition"
              >
                Call Clinic
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-[#0F2942] rounded-3xl p-8 text-white space-y-6 shadow-xl">
              <span className="text-xs font-black text-teal-400 uppercase tracking-wider block">
                Clinical Principles
              </span>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0 font-bold text-sm">
                    1
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">Strict Sterilization & Hygiene</h4>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      Every diagnostic and surgical instrument undergoes multi-stage decontamination, ultrasonic cleaning, and high-pressure steam autoclave sterilization before use.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0 font-bold text-sm">
                    2
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">Full-Time Resident Doctors</h4>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      Both specialists reside and consult in Addanki, guaranteeing that your attending doctor is directly available for all subsequent follow-up visits.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0 font-bold text-sm">
                    3
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">Honest Clinical Advice</h4>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      Transparent recommendations tailored to the patient's individual dental health, with zero hidden charges and ₹0 online advance policy.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Doctor Summary Strip */}
        <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-2xl font-black text-[#0F2942]">Resident Specialists</h3>
            <p className="text-xs text-slate-600 mt-1">
              Available Monday through Saturday across morning and evening shifts, and Sunday morning.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DOCTORS.map((doc) => (
              <div key={doc.id} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 text-left">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0F2942] text-teal-300 flex items-center justify-center font-black text-lg">
                    {doc.name.split(' ')[1]?.[0] || 'D'}
                  </div>
                  <div>
                    <h4 className="font-black text-base text-[#0F2942]">{doc.name}</h4>
                    <span className="text-xs font-bold text-teal-700">{doc.qualification} • {doc.experienceLabel}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{doc.bio}</p>
                <div className="pt-2">
                  <Link
                    to="/doctors"
                    className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1"
                  >
                    <span>View Credentials & Focus Areas</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </>
  );
};
