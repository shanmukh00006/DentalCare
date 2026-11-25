import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Phone, 
  Calendar, 
  Lock, 
  Menu, 
  X, 
  MapPin, 
  User, 
  MessageCircle, 
  Clock, 
  Sparkles 
} from 'lucide-react';
import { CLINIC_DETAILS, CLINIC_TIMINGS } from '../../constants/clinic';

interface HeaderProps {
  onOpenBookingModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenBookingModal }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About Us' },
    { path: '/doctors', label: 'Doctors' },
    { path: '/treatments', label: 'Treatments' },
    { path: '/contact', label: 'Contact Us' },
  ];

  return (
    <>
      {/* Top Clinical Ticker Bar in Deep Navy */}
      <div className="bg-[#0F2942] text-white text-xs font-medium py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 font-bold text-[11px] border border-teal-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping"></span>
              Mon–Sat: {CLINIC_TIMINGS.weekdayMorning} & {CLINIC_TIMINGS.weekdayEvening} | Sun: {CLINIC_TIMINGS.sundayMorning}
            </span>
            <span className="hidden md:inline-flex text-slate-300 items-center gap-1 text-[11px]">
              <MapPin className="w-3.5 h-3.5 text-teal-400" />
              Bunglow Road, Opp. Sri Chaitanya School, Addanki, AP
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <a 
              href={`tel:${CLINIC_DETAILS.phoneRaw}`}
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white transition group"
            >
              <Phone className="w-3.5 h-3.5 text-teal-400 group-hover:scale-110 transition" />
              <span>Helpline: <strong>{CLINIC_DETAILS.phone}</strong></span>
            </a>

            <span className="text-slate-600 hidden sm:inline">|</span>

            <a
              href={CLINIC_DETAILS.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1 text-emerald-300 hover:text-white transition"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp: {CLINIC_DETAILS.whatsappNumber}</span>
            </a>

            <span className="text-slate-600 hidden sm:inline">|</span>

            {/* Patient Portal Link */}
            <Link
              to="/patient/login"
              className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-teal-300 transition"
              title="Access patient consultations & OP slip"
            >
              <User className="w-3 h-3 text-slate-400" />
              <span>Patient Portal</span>
            </Link>

            <span className="text-slate-600 hidden sm:inline">|</span>

            {/* Discreet Admin Lock Icon */}
            <Link
              to="/admin/login"
              className="inline-flex items-center p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-teal-300 transition"
              title="Authorized Doctor & Staff Portal"
            >
              <Lock className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-xs border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          
          {/* Clinic Brand & Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-[#0F2942] text-white flex items-center justify-center font-black text-xl shadow-md border border-teal-500/30 group-hover:scale-105 transition">
              <span className="text-teal-400">V</span>
            </div>
            <div>
              <div className="text-lg sm:text-xl font-black text-[#0F2942] tracking-tight leading-none group-hover:text-teal-700 transition">
                VIJAY'S <span className="text-teal-600">DENTAL CARE</span>
              </div>
              <span className="text-[10px] sm:text-[11px] text-slate-500 font-semibold block mt-1 tracking-wide">
                Advanced Dental Care & Implant Centre • Addanki
              </span>
            </div>
          </Link>

          {/* Clean Single-Row Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/70 p-1.5 rounded-2xl border border-slate-200">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-150 ${
                    isActive
                      ? 'text-[#0F2942] bg-white shadow-xs ring-1 ring-slate-200'
                      : 'text-slate-600 hover:text-[#0F2942] hover:bg-white/60'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-2.5">
            <a
              href={`tel:${CLINIC_DETAILS.phoneRaw}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-400 bg-white text-xs font-bold transition"
            >
              <Phone className="w-3.5 h-3.5 text-teal-600" />
              <span>Call Clinic</span>
            </a>

            {onOpenBookingModal ? (
              <button
                onClick={onOpenBookingModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black text-white bg-teal-600 hover:bg-teal-700 shadow-md shadow-teal-600/20 active:scale-95 transition"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Appointment</span>
              </button>
            ) : (
              <Link
                to="/book-appointment"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black text-white bg-teal-600 hover:bg-teal-700 shadow-md shadow-teal-600/20 active:scale-95 transition"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Appointment</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/book-appointment"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black text-white bg-teal-600 shadow-xs"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book</span>
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 shadow-2xl animate-in fade-in">
            <div className="space-y-1 pb-3 border-b border-slate-100">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between ${
                      isActive ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="w-2 h-2 rounded-full bg-teal-600"></span>}
                  </Link>
                );
              })}

              <Link
                to="/patient/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-2"
              >
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Patient Health Portal</span>
              </Link>

              <Link
                to="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-700 flex items-center gap-2"
              >
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>Doctor / Staff Login</span>
              </Link>
            </div>

            <div className="pt-4 space-y-2.5">
              <Link
                to="/book-appointment"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm shadow-md"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Consultation Slot (₹0 Advance)</span>
              </Link>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${CLINIC_DETAILS.phoneRaw}`}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 text-slate-800 font-bold text-xs"
                >
                  <Phone className="w-3.5 h-3.5 text-teal-600" />
                  <span>Call Hospital</span>
                </a>

                <a
                  href={CLINIC_DETAILS.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-500 text-white font-bold text-xs"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
