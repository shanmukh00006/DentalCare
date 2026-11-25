import React from 'react';
import { X, PhoneCall, AlertTriangle, ShieldAlert, HeartPulse, Clock, MapPin } from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBooking: (opts?: { isUrgent?: boolean }) => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({
  isOpen,
  onClose,
  onOpenBooking
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-rose-200 w-full max-w-lg overflow-hidden">
        
        {/* Urgent Header */}
        <div className="bg-rose-600 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/20 text-white animate-pulse">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-700/80 px-2 py-0.5 rounded-full">
                VIJAY'S DENTAL CARE • ADDANKI
              </span>
              <h3 className="text-lg font-black mt-0.5">24/7 Dental Emergency & Trauma Desk</h3>
            </div>
          </div>

          <button onClick={onClose} className="p-1 rounded-lg text-white hover:bg-white/20">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Direct Dial Banner */}
          <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-2">
            <span className="text-xs font-bold text-rose-800 uppercase tracking-wider block">
              Emergency & Immediate Pain Relief Line
            </span>
            <div className="text-3xl font-black text-rose-600 tracking-tight">
              +91 95509 54235
            </div>
            <p className="text-xs text-rose-700">
              Immediate triage by our on-call dental surgeon for severe acute pain, swelling, or trauma.
            </p>
            <a
              href="tel:+919550954235"
              className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm shadow-md transition"
            >
              <PhoneCall className="w-4 h-4 animate-bounce" />
              <span>Tap to Call Emergency Desk (95509 54235)</span>
            </a>
          </div>

          {/* Location & Quick Directions */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 block">Clinic Address in Addanki:</span>
              <span>Bunglow Road, opposite Sri Chaitanya School, NSP Colony, Addanki, Andhra Pradesh 523201</span>
            </div>
          </div>

          {/* Quick First-Aid Protocol */}
          <div className="space-y-2 text-xs">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              <span>Emergency First-Aid Before You Arrive:</span>
            </h4>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-slate-700">
              <div className="flex items-start gap-2">
                <span className="font-bold text-rose-600">1. Knocked-out Tooth:</span>
                <span>Do NOT scrub root. Keep in cold milk or saliva and reach the clinic within 60 mins.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-rose-600">2. Severe Swelling:</span>
                <span>Apply cold compress externally. Do NOT apply heat or place painkillers on gums.</span>
              </div>
            </div>
          </div>

          {/* Priority Online Slot */}
          <div className="pt-1">
            <button
              onClick={() => {
                onClose();
                onOpenBooking({ isUrgent: true });
              }}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition flex items-center justify-center gap-2"
            >
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>Book Emergency Priority Slot Online</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
