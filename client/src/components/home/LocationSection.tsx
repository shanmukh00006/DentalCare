import React from 'react';
import { MapPin, Phone, MessageCircle, Clock, Navigation } from 'lucide-react';
import { CLINIC_DETAILS, CLINIC_TIMINGS } from '../../constants/clinic';

export const LocationSection: React.FC = () => {
  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-black text-teal-800 tracking-wider uppercase bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
          Clinic Location & Directions • Addanki, AP
        </span>
        <h2 className="text-3xl sm:text-4xl font-black text-[#0F2942] tracking-tight">
          Visit Vijay's Dental Care
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Conveniently located on Bunglow Road, directly opposite Sri Chaitanya School in NSP Colony, Addanki. Ground-floor clinic with wheelchair accessibility.
        </p>
      </div>

      {/* Grid: Details on Left, Map on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Column: Hospital Contact Details */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-lg border border-slate-200 text-left flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-teal-700 block mb-1">
                Official Address
              </span>
              <h3 className="text-xl font-black text-[#0F2942] tracking-tight leading-snug">
                {CLINIC_DETAILS.name}
              </h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {CLINIC_DETAILS.address}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="font-extrabold text-[#0F2942] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-600" />
                <span>Operating Timings</span>
              </div>
              <div className="flex justify-between text-slate-700">
                <span>Mon – Sat Morning:</span>
                <strong>{CLINIC_TIMINGS.weekdayMorning}</strong>
              </div>
              <div className="flex justify-between text-slate-700">
                <span>Mon – Sat Evening:</span>
                <strong>{CLINIC_TIMINGS.weekdayEvening}</strong>
              </div>
              <div className="flex justify-between text-teal-900 bg-teal-50 p-1.5 rounded-xl border border-teal-200">
                <span>Sunday Morning:</span>
                <strong>{CLINIC_TIMINGS.sundayMorning}</strong>
              </div>
            </div>

            <div className="space-y-2 pt-1 text-xs">
              <a
                href={`tel:${CLINIC_DETAILS.phoneRaw}`}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold transition"
              >
                <Phone className="w-4 h-4 text-teal-600" />
                <span>Direct Phone: {CLINIC_DETAILS.phone}</span>
              </a>

              <a
                href={CLINIC_DETAILS.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-bold transition"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp: {CLINIC_DETAILS.whatsappNumber}</span>
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <a
              href={CLINIC_DETAILS.googleMapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition active:scale-95"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Directions in Google Maps</span>
            </a>
          </div>
        </div>

        {/* Right Column: Google Maps Embed */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-2 shadow-lg border border-slate-200 overflow-hidden min-h-[380px] flex flex-col">
          <div className="relative w-full h-full flex-1 rounded-2xl overflow-hidden min-h-[380px]">
            <iframe
              title="VIJAY'S DENTAL CARE Addanki Location Map"
              src={CLINIC_DETAILS.googleMapsEmbedUrl}
              className="w-full h-full border-0 absolute inset-0"
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>

      </div>
    </section>
  );
};
