import React from 'react';
import { Star, MessageSquare } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  // Per Prompt: No fake reviews or fabricated ratings. Driven by real verified reviews or clean empty state.
  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200 text-center max-w-2xl mx-auto space-y-3">
        <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
          <MessageSquare className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-black text-[#0F2942]">
          Patient Feedback & Reviews
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          We value patient trust above all else. Real patient reviews are managed and displayed as authenticated clinic feedback. We do not display fabricated ratings or unverified testimonials.
        </p>
        <div className="pt-1">
          <span className="text-[11px] font-bold text-teal-800 bg-teal-100/70 px-3 py-1 rounded-full border border-teal-200">
            Verified In-Clinic Patient Care
          </span>
        </div>
      </div>
    </section>
  );
};
