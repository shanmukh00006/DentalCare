import React from 'react';
import { Award, Users, ShieldCheck, Sparkles } from 'lucide-react';

export const HighlightsSection: React.FC = () => {
  const highlights = [
    {
      icon: Award,
      value: "14+ Years",
      label: "Dr. Jaganmohanarao Velaga",
      subtext: "MDS (Orthodontics) Clinical Experience",
    },
    {
      icon: Award,
      value: "9+ Years",
      label: "Dr. Kilaru Gayathri",
      subtext: "BDS (Dental Surgeon) Clinical Practice",
    },
    {
      icon: Users,
      value: "2 Doctors",
      label: "Resident Specialists",
      subtext: "Both perform all 6 core procedures full-time",
    },
    {
      icon: ShieldCheck,
      value: "6 Core",
      label: "Dental Treatments",
      subtext: "RCT, Braces, Implants, Crowns & Surgery",
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {highlights.map((h, i) => {
          const Icon = h.icon;
          return (
            <div 
              key={i} 
              className="bg-white rounded-3xl p-5 shadow-lg border border-slate-200/90 text-left flex items-start gap-4 hover:border-teal-400 transition group"
            >
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 group-hover:bg-teal-600 group-hover:text-white transition">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-[#0F2942] tracking-tight">
                  {h.value}
                </div>
                <div className="text-xs font-black text-slate-800 mt-0.5">
                  {h.label}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {h.subtext}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
