import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Phone, MessageCircle } from 'lucide-react';
import { CLINIC_DETAILS } from '../../constants/clinic';

interface MobileStickyBarProps {
  onOpenBookingModal?: () => void;
}

export const MobileStickyBar: React.FC<MobileStickyBarProps> = ({ onOpenBookingModal }) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 shadow-2xl">
      <div className="grid grid-cols-3 gap-2">
        {/* Book Slot */}
        {onOpenBookingModal ? (
          <button
            onClick={onOpenBookingModal}
            className="flex flex-col items-center justify-center py-1.5 px-2 bg-teal-600 text-white rounded-xl font-bold text-xs shadow-md active:scale-95 transition"
          >
            <Calendar className="w-4 h-4 mb-0.5" />
            <span>Book Slot</span>
          </button>
        ) : (
          <Link
            to="/book-appointment"
            className="flex flex-col items-center justify-center py-1.5 px-2 bg-teal-600 text-white rounded-xl font-bold text-xs shadow-md active:scale-95 transition"
          >
            <Calendar className="w-4 h-4 mb-0.5" />
            <span>Book Slot</span>
          </Link>
        )}

        {/* Direct WhatsApp to 9550954235 */}
        <a
          href={CLINIC_DETAILS.whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center py-1.5 px-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold text-xs shadow-md active:scale-95 transition"
        >
          <MessageCircle className="w-4 h-4 mb-0.5" />
          <span>WhatsApp</span>
        </a>

        {/* Direct Call to 9550954235 */}
        <a
          href={`tel:${CLINIC_DETAILS.phoneRaw}`}
          className="flex flex-col items-center justify-center py-1.5 px-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs shadow-md active:scale-95 transition"
        >
          <Phone className="w-4 h-4 mb-0.5 animate-pulse text-teal-400" />
          <span>Call Hospital</span>
        </a>
      </div>
    </div>
  );
};
