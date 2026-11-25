import React from 'react';
import { 
  MapPin, 
  Phone, 
  MessageCircle, 
  Mail, 
  Navigation, 
  Clock, 
  Car, 
  Accessibility, 
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

interface LocationSectionProps {
  onOpenBooking: () => void;
}

export const LocationSection: React.FC<LocationSectionProps> = ({ onOpenBooking }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <span className="text-xs font-bold text-teal-700 tracking-wider uppercase bg-teal-50 px-3.5 py-1 rounded-full border border-teal-200">
          Clinic Location & Directions • Addanki
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-[#0F2942]">
          Visit Vijay's Dental Care in Addanki
        </h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          Conveniently located on Bunglow Road, right opposite Sri Chaitanya School, NSP Colony, Addanki, Andhra Pradesh.
        </p>
      </div>

      {/* Main Grid: Info Cards + Responsive Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Address, Contact & Landmarks (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Address Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-700 border border-teal-100">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-base">Hospital Address</h3>
                <span className="text-xs text-slate-500">NSP Colony, Addanki</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed font-medium">
              <strong className="text-[#0F2942] block text-sm mb-1">VIJAY'S DENTAL CARE</strong>
              Bunglow Road, opposite Sri Chaitanya School,<br />
              NSP Colony, Addanki, Andhra Pradesh 523201
            </div>

            <div className="space-y-2 pt-1 text-xs">
              <a
                href="tel:+919550954235"
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-teal-50/60 border border-slate-200 hover:border-teal-300 transition text-slate-800 font-bold"
              >
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-teal-600" />
                  <span>Call Hospital: +91 95509 54235</span>
                </div>
                <span className="text-[10px] text-teal-700">Immediate</span>
              </a>

              <a
                href="https://wa.me/919550954235"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50/80 hover:bg-emerald-100 border border-emerald-200 transition text-emerald-900 font-bold"
              >
                <div className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>Chat on WhatsApp: 9550954235</span>
                </div>
                <span className="text-[10px] text-emerald-700">Live</span>
              </a>

              <a
                href="mailto:shanmukhmuvva@gmail.com"
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition text-slate-700 font-medium"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Mail className="w-4 h-4 text-teal-600 shrink-0" />
                  <span className="truncate">shanmukhmuvva@gmail.com</span>
                </div>
              </a>
            </div>

            <div className="pt-2">
              <a
                href="https://www.google.com/searchviewer/10?svid=CCYSESoPCg0vZy8xMWZtejR2bXg4GAo"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-[#0F2942] hover:bg-slate-800 text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-2 active:scale-95"
              >
                <Navigation className="w-4 h-4 text-teal-400" />
                <span>Get Driving Directions on Google Maps</span>
              </a>
            </div>
          </div>

          {/* Parking & Accessibility */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200">
              <div className="flex items-center gap-2 font-bold text-slate-800 mb-1">
                <Car className="w-4 h-4 text-teal-600" />
                <span>Road Parking</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Spacious two-wheeler & car parking on Bunglow Road.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-slate-200">
              <div className="flex items-center gap-2 font-bold text-slate-800 mb-1">
                <Accessibility className="w-4 h-4 text-emerald-600" />
                <span>Ground Floor</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Ramp & wheelchair friendly access for senior citizens.
              </p>
            </div>
          </div>

        </div>

        {/* Right Column: Embedded Responsive Google Map & Operating Shifts (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Map Frame Card */}
          <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-ping"></span>
                <span className="font-extrabold text-[#0F2942] text-xs">Live Addanki Clinic Map</span>
              </div>
              <span className="text-[11px] text-slate-500">Opp. Sri Chaitanya School</span>
            </div>

            {/* Responsive Iframe Map centered on Addanki */}
            <div className="relative h-80 sm:h-96 w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <iframe
                title="Vijay's Dental Care Location Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3835.3400582294165!2d79.9702!3d15.8118!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bb5a5b5b5b5b5b5%3A0x1!2sBunglow%20Road%2C%20Addanki%2C%20Andhra%20Pradesh%20523201!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                className="absolute inset-0 w-full h-full border-0"
                loading="lazy"
                allowFullScreen={true}
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>

              {/* Landmark Floating Card */}
              <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-slate-200 shadow-lg flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-black text-[#0F2942]">VIJAY'S DENTAL CARE</h4>
                  <p className="text-[11px] text-slate-600">Bunglow Rd, Opp. Sri Chaitanya School, Addanki</p>
                </div>
                <a
                  href="https://www.google.com/searchviewer/10?svid=CCYSESoPCg0vZy8xMWZtejR2bXg4GAo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shrink-0"
                >
                  Open Maps
                </a>
              </div>
            </div>
          </div>

          {/* Operating Shifts Table */}
          <div className="p-5 rounded-3xl bg-[#0F2942] text-white border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-400" />
                <h4 className="font-extrabold text-sm text-white">Daily Split Operating Shifts</h4>
              </div>
              <span className="text-[11px] text-teal-300 font-bold">Zero Waiting on Scheduled Slots</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
              <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
                <span className="text-teal-300 font-bold block text-[11px]">Morning (Mon–Sat)</span>
                <span className="text-white font-black text-sm block mt-0.5">09:00 AM – 02:00 PM</span>
                <span className="text-slate-400 text-[10px]">Surgeries & Consultations</span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700">
                <span className="text-teal-300 font-bold block text-[11px]">Evening (Mon–Sat)</span>
                <span className="text-white font-black text-sm block mt-0.5">05:00 PM – 08:00 PM</span>
                <span className="text-slate-400 text-[10px]">Braces & Post-Work Care</span>
              </div>

              <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-800/50">
                <span className="text-amber-300 font-bold block text-[11px]">Sunday Clinic</span>
                <span className="text-white font-black text-sm block mt-0.5">09:00 AM – 01:00 PM</span>
                <span className="text-amber-200 text-[10px]">Morning shifts only</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
