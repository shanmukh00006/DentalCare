import React, { useState, useRef, useCallback } from 'react';
import { SmileTransformation } from '../types';
import { Sparkles, Calendar, User, Clock } from 'lucide-react';

interface SmileSliderProps {
  caseData: SmileTransformation;
  onBookTreatment?: (treatmentName: string) => void;
}

export const SmileSlider: React.FC<SmileSliderProps> = ({ caseData, onBookTreatment }) => {
  const [sliderPosition, setSliderPosition] = useState<number>(50); // percentage 0 to 100
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    let percent = (x / rect.width) * 100;
    if (percent < 0) percent = 0;
    if (percent > 100) percent = 100;
    setSliderPosition(percent);
  }, []);

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      handleMove(e.clientX);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg transition-all hover:shadow-xl">
      {/* Slider Viewport */}
      <div 
        ref={containerRef}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        className="relative h-72 sm:h-80 w-full overflow-hidden select-none cursor-ew-resize bg-slate-900"
      >
        {/* "AFTER" Image (Full background) */}
        <img 
          src={caseData.afterImg} 
          alt="After transformation"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
        <div className="absolute top-4 right-4 bg-emerald-600/90 backdrop-blur-md text-white text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md z-10">
          After Treatment ✨
        </div>

        {/* "BEFORE" Image (Clipped by slider position) */}
        <div 
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ width: `${sliderPosition}%` }}
        >
          <img 
            src={caseData.beforeImg} 
            alt="Before transformation"
            className="absolute inset-0 w-full h-full object-cover max-w-none filter grayscale-[25%]"
            style={{ width: containerRef.current ? `${containerRef.current.clientWidth}px` : '100%' }}
          />
          <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
            Before
          </div>
        </div>

        {/* Vertical Divider Line & Draggable Handle */}
        <div 
          className="absolute top-0 bottom-0 z-20 pointer-events-none flex items-center justify-center"
          style={{ left: `${sliderPosition}%` }}
        >
          <div className="w-0.5 h-full bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)]"></div>
          <div className="absolute w-9 h-9 rounded-full bg-white shadow-xl border-2 border-sky-600 flex items-center justify-center text-sky-700 pointer-events-auto cursor-grab active:cursor-grabbing hover:scale-110 transition-transform">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 9l4-4 4 4m0 6l-4 4-4-4" transform="rotate(90 12 12)" />
            </svg>
          </div>
        </div>

        {/* Interactive Helper Hint */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold px-3 py-1 rounded-full pointer-events-none z-10">
          ◀ Drag Slider to Compare ▶
        </div>
      </div>

      {/* Case Details Card */}
      <div className="p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="bg-sky-50 text-sky-700 text-xs font-bold px-2.5 py-1 rounded-lg border border-sky-200">
            {caseData.tag}
          </span>
          <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {caseData.duration}
          </span>
        </div>

        <h3 className="font-extrabold text-slate-900 text-base leading-snug">
          {caseData.title}
        </h3>

        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
          {caseData.caseSummary}
        </p>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs">
            <span className="text-slate-400 block text-[11px]">Care Team:</span>
            <span className="font-bold text-slate-800">Vijay's Dental Care</span>
          </div>

          {onBookTreatment && (
            <button
              onClick={() => onBookTreatment(caseData.treatmentName)}
              className="px-3.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-sm transition"
            >
              Book Treatment
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
