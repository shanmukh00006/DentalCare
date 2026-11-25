import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  MapPin, 
  Phone, 
  MessageCircle, 
  Mail, 
  Navigation, 
  Clock, 
  CheckCircle2, 
  Lock, 
  Heart,
  Accessibility,
  Calendar
} from 'lucide-react';
import { CLINIC_DETAILS } from '../data/mockData';

interface FooterProps {
  onOpenBooking: () => void;
  onOpenLogin: () => void;
  onOpenEmergency: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenBooking,
  onOpenLogin,
  onOpenEmergency,
}) => {
  return (
    <footer className="bg-[#0F2942] text-slate-300 border-t border-slate-800 text-xs py-12 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Top 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          
          {/* Column 1: Clinic Identity & Bio (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-auto rounded-xl overflow-hidden border border-orange-500/30 bg-gradient-to-r from-orange-600 to-amber-600 p-0.5 shadow-md">
                <img 
                  src="/vijay-dental-logo.jpg" 
                  alt="VIJAY'S DENTAL CARE Logo" 
                  className="h-full w-auto object-contain" 
                />
              </div>
              <div>
                <div className="text-white font-black text-lg tracking-tight leading-none">
                  VIJAY'S <span className="text-orange-500">DENTAL CARE</span>
                </div>
                <span className="text-[11px] text-teal-300 font-semibold block mt-1">
                  Advanced Dental Care & Implant Centre
                </span>
                <span className="text-[10px] text-slate-400 block">
                  Your Smile, Our Passion • Addanki, AP
                </span>
              </div>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed">
              Serving the community of Addanki and surrounding areas with modern, pain-free dental care. Led by resident specialists <strong>Dr. Jaganmohanarao Velaga (14+ yrs MDS)</strong> & <strong>Dr. Kilaru Gayathri (9+ yrs BDS)</strong> with strict zero waiting protocol for scheduled patients.
            </p>

            {/* Quality & Accessibility Badges */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-2 text-teal-300 font-semibold text-[11px]">
                <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
                <span>100% Class-B Vacuum Autoclave Sterilization</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300 font-medium text-[11px]">
                <Accessibility className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Wheelchair Friendly Ground-Floor Access</span>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links & Treatments (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-extrabold text-white uppercase tracking-wider text-xs border-b border-slate-700/80 pb-2">
              Treatments & Services
            </h4>
            <ul className="space-y-2 text-slate-300">
              <li>
                <Link to="/treatments" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>General Consultation</span>
                </Link>
              </li>
              <li>
                <Link to="/treatments" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>Root Canal Treatment</span>
                </Link>
              </li>
              <li>
                <Link to="/treatments" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>Orthodontic Braces</span>
                </Link>
              </li>
              <li>
                <Link to="/treatments" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>Crowns and Bridges</span>
                </Link>
              </li>
              <li>
                <Link to="/treatments" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>Dental Implants</span>
                </Link>
              </li>
              <li>
                <Link to="/treatments" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>Wisdom Tooth Extraction</span>
                </Link>
              </li>
              <li>
                <Link to="/treatments" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>Scaling and Root Planing</span>
                </Link>
              </li>
            </ul>

            <div className="pt-2 border-t border-slate-800 space-y-1.5">
              <button
                onClick={onOpenLogin}
                className="text-orange-400 hover:text-orange-300 font-bold transition flex items-center gap-1.5 text-xs"
              >
                <span>🔑 Patient Health Portal Login</span>
              </button>
              <div>
                <Link
                  to="/admin/login"
                  className="text-slate-400 hover:text-white font-semibold transition flex items-center gap-1.5 text-[11px]"
                >
                  <Lock className="w-3 h-3 text-slate-500" />
                  <span>Authorized Doctor / Staff Login</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Column 3: Operating Shifts & Schedule (lg:col-span-2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-extrabold text-white uppercase tracking-wider text-xs border-b border-slate-700/80 pb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-teal-400" />
              <span>Clinic Hours</span>
            </h4>
            
            <div className="space-y-3 text-[11px]">
              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
                <span className="text-teal-300 font-bold block">Morning Shift</span>
                <span className="text-white font-extrabold text-xs block mt-0.5">09:00 AM – 02:00 PM</span>
                <span className="text-slate-400 text-[10px]">Monday through Saturday</span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
                <span className="text-teal-300 font-bold block">Evening Shift</span>
                <span className="text-white font-extrabold text-xs block mt-0.5">05:00 PM – 08:00 PM</span>
                <span className="text-slate-400 text-[10px]">Monday through Saturday</span>
              </div>

              <div className="p-2.5 rounded-xl bg-teal-950/60 border border-teal-800/60">
                <span className="text-amber-400 font-bold block">Sunday Schedule</span>
                <span className="text-white font-extrabold text-xs block mt-0.5">09:00 AM – 01:00 PM</span>
                <span className="text-teal-300 text-[10px]">Morning Only (Evening Closed)</span>
              </div>

              <div className="pt-1">
                <button
                  onClick={onOpenBooking}
                  className="w-full py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-xs shadow-sm transition"
                >
                  Book Slot Online (₹0)
                </button>
              </div>
            </div>
          </div>

          {/* Column 4: Contact & Navigation (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-extrabold text-white uppercase tracking-wider text-xs border-b border-slate-700/80 pb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-400" />
              <span>Hospital Address</span>
            </h4>

            <div className="space-y-3">
              <div className="text-slate-300 leading-relaxed text-xs">
                <strong className="text-white block">VIJAY'S DENTAL CARE</strong>
                Bunglow Road, Opposite Sri Chaitanya School,<br />
                NSP Colony, Addanki, Prakasam / Bapatla Dist,<br />
                Andhra Pradesh – 523201
              </div>

              <div className="space-y-1.5 pt-1">
                <a 
                  href="tel:+919550954235" 
                  className="flex items-center gap-2 text-teal-300 hover:text-white font-bold transition"
                >
                  <Phone className="w-3.5 h-3.5 text-teal-400" />
                  <span>Call: +91 95509 54235</span>
                </a>

                <a 
                  href="https://wa.me/919550954235" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-bold transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp: 9550954235</span>
                </a>

                <a 
                  href="mailto:shanmukhmuvva@gmail.com" 
                  className="flex items-center gap-2 text-slate-300 hover:text-teal-300 transition text-[11px] truncate"
                  title="Contact Doctor Desk"
                >
                  <Mail className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span className="truncate">shanmukhmuvva@gmail.com</span>
                </a>
              </div>

              {/* Open in Google Maps Button */}
              <div className="pt-2">
                <a
                  href={CLINIC_DETAILS.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs shadow-md shadow-orange-600/20 transition active:scale-95"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Open in Google Maps Directions</span>
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Strip */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-slate-400 text-[11px] gap-3">
          <div>
            © 2026 VIJAY'S DENTAL CARE • Addanki, Andhra Pradesh. All rights reserved.
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Link 
              to="/admin/login" 
              className="hover:underline cursor-pointer flex items-center gap-1 text-slate-300"
            >
              <Lock className="w-3 h-3 text-orange-400" />
              <span>Staff Queue Command</span>
            </Link>
            <span>•</span>
            <span 
              onClick={onOpenEmergency} 
              className="hover:underline cursor-pointer text-rose-400 font-semibold"
            >
              Emergency Triage
            </span>
            <span>•</span>
            <Link 
              to="/about" 
              className="hover:underline cursor-pointer text-teal-300"
            >
              About Clinic & Doctors
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
};
