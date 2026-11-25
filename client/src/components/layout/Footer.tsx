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
  Lock, 
  Heart,
  ChevronRight
} from 'lucide-react';
import { CLINIC_DETAILS, CLINIC_TIMINGS, TREATMENTS } from '../../constants/clinic';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0F2942] text-slate-300 border-t border-slate-800 text-xs py-14 pb-24 md:pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Top 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          
          {/* Column 1: Clinic Identity & Bio (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-black text-xl shadow-md border border-teal-400/40">
                <span>V</span>
              </div>
              <div>
                <div className="text-white font-black text-lg tracking-tight leading-none">
                  VIJAY'S <span className="text-teal-400">DENTAL CARE</span>
                </div>
                <span className="text-[11px] text-teal-300 font-semibold block mt-1">
                  Advanced Dental Care & Implant Centre
                </span>
                <span className="text-[10px] text-slate-400 block">
                  Addanki, Andhra Pradesh
                </span>
              </div>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed">
              Serving the community of Addanki and surrounding regions with verified clinical excellence and modern dental solutions. Led by resident specialists <strong>Dr. Jaganmohanarao Velaga (14+ yrs MDS)</strong> and <strong>Dr. Kilaru Gayathri (9+ yrs BDS)</strong>.
            </p>

            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-2 text-teal-300 font-semibold text-[11px]">
                <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Strict Sterilization & Infection Control Protocols</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300 font-medium text-[11px]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                <span>Wheelchair Friendly Ground-Floor Clinical Access</span>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links & Patient Portal (lg:col-span-2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-extrabold text-white uppercase tracking-wider text-xs border-b border-slate-700/80 pb-2">
              Quick Links
            </h4>
            <ul className="space-y-2 text-slate-300">
              <li>
                <Link to="/" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <ChevronRight className="w-3 h-3 text-teal-400" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <ChevronRight className="w-3 h-3 text-teal-400" />
                  <span>About Us</span>
                </Link>
              </li>
              <li>
                <Link to="/doctors" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <ChevronRight className="w-3 h-3 text-teal-400" />
                  <span>Our Doctors</span>
                </Link>
              </li>
              <li>
                <Link to="/treatments" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <ChevronRight className="w-3 h-3 text-teal-400" />
                  <span>Treatments</span>
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <ChevronRight className="w-3 h-3 text-teal-400" />
                  <span>Contact Us</span>
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-teal-300 transition flex items-center gap-1.5">
                  <ChevronRight className="w-3 h-3 text-teal-400" />
                  <span>Privacy Policy</span>
                </Link>
              </li>
              <li className="pt-1">
                <Link to="/patient/login" className="text-teal-400 hover:text-teal-300 font-bold transition flex items-center gap-1 text-xs">
                  <span>🔑 Patient Portal Login</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Treatments & Consultation (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-extrabold text-white uppercase tracking-wider text-xs border-b border-slate-700/80 pb-2">
              Clinical Procedures
            </h4>
            <ul className="space-y-2 text-slate-300">
              {TREATMENTS.map((tr) => (
                <li key={tr.id}>
                  <Link 
                    to={`/treatments/${tr.slug}`} 
                    className="hover:text-teal-300 transition flex items-center gap-1.5 truncate"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0"></span>
                    <span className="truncate">{tr.name}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link
                to="/book-appointment"
                className="inline-block py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-xs shadow-xs transition"
              >
                Book Appointment Desk (₹0)
              </Link>
            </div>
          </div>

          {/* Column 4: Contact & Hours (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-extrabold text-white uppercase tracking-wider text-xs border-b border-slate-700/80 pb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-teal-400" />
              <span>Contact & Hours</span>
            </h4>

            <div className="space-y-3">
              <div className="text-slate-300 leading-relaxed text-xs">
                <strong className="text-white block">{CLINIC_DETAILS.name}</strong>
                Bunglow Road, Opp. Sri Chaitanya School,<br />
                NSP Colony, Addanki, Prakasam / Bapatla Dist,<br />
                Andhra Pradesh – 523201
              </div>

              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-[11px] space-y-1">
                <div className="text-teal-300 font-bold flex items-center gap-1">
                  <Clock className="w-3 h-3 text-teal-400" />
                  <span>Clinic Timings</span>
                </div>
                <div className="text-white">
                  Mon–Sat: {CLINIC_TIMINGS.weekdayMorning} & {CLINIC_TIMINGS.weekdayEvening}
                </div>
                <div className="text-amber-300">
                  Sunday: {CLINIC_TIMINGS.sundayMorning} (Evening Closed)
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <a 
                  href={`tel:${CLINIC_DETAILS.phoneRaw}`} 
                  className="flex items-center gap-2 text-teal-300 hover:text-white font-bold transition"
                >
                  <Phone className="w-3.5 h-3.5 text-teal-400" />
                  <span>Call: {CLINIC_DETAILS.phone}</span>
                </a>

                <a 
                  href={CLINIC_DETAILS.whatsappLink} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-bold transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp: {CLINIC_DETAILS.whatsappNumber}</span>
                </a>

                <a 
                  href={`mailto:${CLINIC_DETAILS.publicEmail}`} 
                  className="flex items-center gap-2 text-slate-300 hover:text-teal-300 transition text-[11px] truncate"
                >
                  <Mail className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span className="truncate">{CLINIC_DETAILS.publicEmail}</span>
                </a>
              </div>

              {/* Open in Google Maps */}
              <div className="pt-2">
                <a
                  href={CLINIC_DETAILS.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition active:scale-95"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Open in Google Maps</span>
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Strip */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-slate-400 text-[11px] gap-3">
          <div>
            © {new Date().getFullYear()} {CLINIC_DETAILS.name} • Addanki, Andhra Pradesh. All rights reserved.
          </div>
          <div className="flex items-center gap-3">
            <Link to="/privacy-policy" className="hover:underline text-slate-400">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link to="/admin/login" className="hover:underline flex items-center gap-1 text-slate-400 hover:text-teal-300">
              <Lock className="w-3 h-3" />
              <span>Staff Login</span>
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
};
