import React from 'react';
import { Calendar, PhoneCall, MessageCircle } from 'lucide-react';

interface MobileStickyFooterProps {
  onOpenBooking: () => void;
  onOpenEmergency: () => void;
  onOpenWhatsApp: () => void;
}

export const MobileStickyFooter: React.FC<MobileStickyFooterProps> = ({
  onOpenBooking,
  onOpenEmergency,
  onOpenWhatsApp
}) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 shadow-2xl">
      <div className="grid grid-cols-3 gap-2">
        {/* Book Slot Button */}
        <button
          onClick={onOpenBooking}
          className="flex flex-col items-center justify-center py-1.5 px-2 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-xl font-bold text-xs shadow-md shadow-orange-600/20 active:scale-95 transition"
        >
          <Calendar className="w-4 h-4 mb-0.5" />
          <span>Book Slot</span>
        </button>

        {/* Direct WhatsApp to 9550954235 */}
        <a
          href="https://wa.me/919550954235?text=Hello%20Vijay's%20Dental%20Care,%20I%20would%20like%20to%20inquire%20about%20an%20appointment."
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center py-1.5 px-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition"
        >
          <MessageCircle className="w-4 h-4 mb-0.5" />
          <span>WhatsApp</span>
        </a>

        {/* Direct Emergency Call to 9550954235 */}
        <a
          href="tel:+919550954235"
          className="flex flex-col items-center justify-center py-1.5 px-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shadow-md shadow-rose-600/20 active:scale-95 transition"
        >
          <PhoneCall className="w-4 h-4 mb-0.5 animate-pulse" />
          <span>Call 24/7</span>
        </a>
      </div>
    </div>
  );
};
