import React from 'react';

interface HospitalLogoProps {
  className?: string;
}

export const HospitalLogo: React.FC<HospitalLogoProps> = ({ className = '' }) => {
  return (
    <div className={`flex items-center gap-2 select-none ${className}`}>
      {/* Official Signboard Banner Logo Image */}
      <div className="h-11 sm:h-12 w-auto max-w-[180px] sm:max-w-[220px] rounded-xl overflow-hidden shadow-sm border border-orange-400/30 bg-gradient-to-r from-[#ff7300] to-[#ea580c] flex items-center justify-center p-0.5 hover:shadow-md hover:scale-[1.02] transition-all">
        <img 
          src="/vijay-dental-logo.jpg" 
          alt="VIJAY'S DENTAL CARE" 
          className="h-full w-auto object-contain rounded-lg"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>
    </div>
  );
};
