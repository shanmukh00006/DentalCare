import React from 'react';
import { 
  Users, 
  ShieldCheck, 
  Clock, 
  CreditCard, 
  Heart, 
  Sparkles, 
  CheckCircle2 
} from 'lucide-react';

export const WhyChooseUsSection: React.FC = () => {
  const points = [
    {
      icon: Users,
      title: "Experienced Resident Specialists",
      description: "Dr. Jaganmohanarao Velaga (14+ yrs MDS) and Dr. Kilaru Gayathri (9+ yrs BDS) reside and practice full-time in Addanki, providing ongoing patient continuity.",
    },
    {
      icon: Sparkles,
      title: "Comprehensive Dental Services",
      description: "From routine checkups and pediatric preventive care to orthodontic braces and surgical implants, all treatments are performed under one roof.",
    },
    {
      icon: Heart,
      title: "Patient-Focused Gentle Care",
      description: "Treatment plans are explained openly with zero pressure. We prioritize patient comfort and pain-free modern anesthetic techniques.",
    },
    {
      icon: ShieldCheck,
      title: "Strict Sterilization Protocols",
      description: "Patient safety is paramount. Every reusable clinical instrument undergoes strict autoclave sterilization protocols before each procedure.",
    },
    {
      icon: Clock,
      title: "Convenient Dual-Shift Timings",
      description: "Open 6 days a week with dual shifts (Mon–Sat 9:00 AM – 2:00 PM & 5:00 PM – 8:00 PM, Sunday 9:00 AM – 1:00 PM). Scheduled patients receive prompt priority check-in.",
    },
    {
      icon: CreditCard,
      title: "Transparent In-Clinic Payment",
      description: "₹0 online advance. Pay only after your consultation at reception via Cash, UPI (Google Pay, PhonePe, Paytm), or Cards. No hidden costs.",
    },
  ];

  return (
    <section className="py-16 bg-slate-100/70 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-black text-teal-800 tracking-wider uppercase bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
            Why Choose Us • Clinical Standard
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#0F2942] tracking-tight">
            Quality Dental Healthcare You Can Trust
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            We are dedicated to honest clinical practice, verifiable resident experience, and high-standard hygiene for every patient who walks into our clinic.
          </p>
        </div>

        {/* 6 Points Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {points.map((pt, i) => {
            const Icon = pt.icon;
            return (
              <div
                key={i}
                className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 text-left flex flex-col justify-between hover:border-teal-400 transition"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-black text-[#0F2942] tracking-tight">
                    {pt.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {pt.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
