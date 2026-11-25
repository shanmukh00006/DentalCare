import React, { useState } from 'react';
import { SMILE_TRANSFORMATIONS } from '../data/mockData';
import { SmileSlider } from './SmileSlider';
import { Sparkles, Star, Award, CheckCircle } from 'lucide-react';

interface SmileGalleryScreenProps {
  onOpenBooking: () => void;
}

export const SmileGalleryScreen: React.FC<SmileGalleryScreenProps> = ({ onOpenBooking }) => {
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const filterTabs = [
    { id: 'all', label: 'All Cases' },
    { id: 'Orthodontic Braces', label: 'Orthodontic Braces' },
    { id: 'Root Canal & Crown', label: 'Root Canal & Crown' },
    { id: 'Dental Implants', label: 'Dental Implants' },
  ];

  const filteredCases = activeFilter === 'all'
    ? SMILE_TRANSFORMATIONS
    : SMILE_TRANSFORMATIONS.filter((c) => c.tag === activeFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-bold text-sky-600 tracking-wider uppercase bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
          Photographic Clinical Evidence
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3">
          Smile Gallery & Case Studies
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
          High-resolution interactive before & after cases showing our conservative aesthetic smile designs, aligner treatments, and single-sitting implants.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 justify-start sm:justify-center no-scrollbar">
        {filterTabs.map((tab) => {
          const isActive = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-600/20'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Cases Grid with interactive sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCases.map((caseItem) => (
          <SmileSlider
            key={caseItem.id}
            caseData={caseItem}
            onBookTreatment={onOpenBooking}
          />
        ))}
      </div>

      {/* Bottom CTA Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 text-white text-center space-y-4 shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center mx-auto">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-2xl font-black">Ready to Restore Your Smile?</h3>
        <p className="text-xs sm:text-sm text-orange-100 max-w-xl mx-auto">
          Consult with Dr. Jaganmohanarao Velaga (14+ yrs) & Dr. Kilaru Gayathri (9+ yrs) at Vijay's Dental Care, Addanki. Direct in-clinic consultations and expert care.
        </p>
        <button
          onClick={onOpenBooking}
          className="px-6 py-3 rounded-xl bg-white text-orange-700 hover:bg-orange-50 font-extrabold text-sm shadow-md transition"
        >
          Book Consultation Slot
        </button>
      </div>

    </div>
  );
};
