import React from 'react';
import { Star, MessageSquare, ExternalLink, MapPin } from 'lucide-react';
import { CLINIC_DETAILS } from '../../constants/clinic';

export const TestimonialsSection: React.FC = () => {
  return (
    <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 text-center max-w-2xl mx-auto space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
          <MessageSquare className="w-6 h-6" />
        </div>
        
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Patient Feedback & Community Trust
          </span>
          <h3 className="text-2xl font-black text-[#0F2942] tracking-tight mt-2">
            What Our Patients Say
          </h3>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl mx-auto">
          We believe in honest clinical healthcare. We do not display fabricated statistics, fake five-star counters, or simulated testimonials. Authentic patient reviews and directions are available directly on our verified Google Maps listing.
        </p>

        <div className="pt-2">
          <a
            href={CLINIC_DETAILS.googleMapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F2942] hover:bg-slate-800 text-white font-bold text-xs shadow-md transition active:scale-95"
          >
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>Read Reviews or Leave Yours on Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>
        </div>
      </div>
    </section>
  );
};
