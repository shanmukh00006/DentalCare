import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Calendar, 
  Phone, 
  User, 
  ShieldCheck, 
  Clock, 
  Menu, 
  X, 
  MapPin, 
  Lock, 
  MessageCircle,
  Star,
  Sparkles
} from 'lucide-react';
import { HospitalLogo } from './HospitalLogo';

interface NavbarProps {
  onOpenBooking: () => void;
  onOpenLogin: () => void;
  onOpenEmergency?: () => void;
  queueCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenBooking,
  onOpenLogin,
  queueCount = 0
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Primary navigation routes as specified in Master Transformation
  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About Us' },
    { path: '/treatments', label: 'Treatments' },
    { path: '/doctors', label: 'Our Doctors' },
    { path: '/contact', label: 'Contact & Location' },
  ];

  return (
    <>
      {/* Top Clinical Ticker Bar in Deep Navy */}
      <div className="bg-[#0F2942] text-white text-xs font-medium py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 font-bold text-[11px] border border-teal-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping"></span>
              Mon–Sat: 9:00 AM–2:00 PM & 5:00 PM–8:00 PM | Sun: 9:00 AM–1:00 PM
            </span>
            <span className="hidden md:inline-flex text-slate-300 items-center gap-1 text-[11px]">
              <MapPin className="w-3.5 h-3.5 text-orange-400" />
              Bunglow Road, Opp. Sri Chaitanya School, Addanki, AP
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <a 
              href="tel:+919550954235"
              className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white transition group"
            >
              <Phone className="w-3.5 h-3.5 text-teal-400 group-hover:scale-110 transition" />
              <span>Helpline: <strong>+91 95509 54235</strong></span>
            </a>

            <span className="text-slate-600 hidden sm:inline">|</span>

            <a
              href="https://wa.me/919550954235"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1 text-emerald-300 hover:text-white transition"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp: 9550954235</span>
            </a>

            <span className="text-slate-600 hidden sm:inline">|</span>

            {/* Discreet Admin / Staff Portal Access */}
            <Link
              to="/admin/login"
              className="hidden sm:inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition"
              title="Authorized Doctor & Staff Portal"
            >
              <Lock className="w-3 h-3 text-teal-400" />
              <span>Staff Desk</span>
              {queueCount > 0 && (
                <span className="bg-orange-500 text-white text-[10px] px-1.5 rounded-full font-bold ml-1">
                  {queueCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Glassmorphic Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
          
          {/* Signboard Logo on Left */}
          <Link 
            to="/"
            className="cursor-pointer flex-shrink-0"
            title="VIJAY'S DENTAL CARE - Go to Home"
          >
            <HospitalLogo />
          </Link>

          {/* Single-Row Clean Navigation in Center */}
          <nav className="hidden xl:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/80">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-150 flex items-center gap-1.5 ${
                    isActive
                      ? 'text-[#0F2942] bg-white shadow-sm ring-1 ring-slate-300'
                      : 'text-slate-600 hover:text-[#0F2942] hover:bg-white/60'
                  }`}
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Pills & Book Appointment CTA */}
          <div className="hidden lg:flex items-center gap-2.5 flex-shrink-0">
            
            {/* Quick Call Pill */}
            <a
              href="tel:+919550954235"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-400 bg-white hover:bg-teal-50/50 text-xs font-bold transition shadow-2xs"
              title="Call Vijay's Dental Care"
            >
              <Phone className="w-3.5 h-3.5 text-teal-600" />
              <span>95509 54235</span>
            </a>

            {/* Quick WhatsApp Pill */}
            <a
              href="https://wa.me/919550954235"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition shadow-2xs"
              title="Chat on WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>WhatsApp</span>
            </a>

            {/* Patient Portal Login */}
            <button
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-[#0F2942] hover:bg-slate-100 border border-slate-200 transition"
              title="View your consultations & OP slip"
            >
              <User className="w-3.5 h-3.5 text-slate-500" />
              <span>Patient Login</span>
            </button>

            {/* Primary "Book Appointment" CTA Button */}
            <button
              onClick={onOpenBooking}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs xl:text-sm font-extrabold text-white bg-teal-600 hover:bg-teal-700 shadow-md shadow-teal-600/25 hover:shadow-lg hover:shadow-teal-600/35 active:scale-[0.98] transition-all"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>

          </div>

          {/* Mobile Buttons */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={onOpenBooking}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold text-white bg-teal-600 shadow-sm"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Slot</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 shadow-2xl animate-in fade-in slide-in-from-top-2">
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
                to="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-2"
              >
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>Doctor / Admin Login</span>
              </Link>
            </div>

            <div className="pt-4 space-y-2.5">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBooking();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm shadow-md shadow-teal-600/20"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Live Appointment</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href="tel:+919550954235"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
                >
                  <Phone className="w-3.5 h-3.5 text-teal-600" />
                  <span>Call Hospital</span>
                </a>

                <a
                  href="https://wa.me/919550954235"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50"
              >
                <User className="w-4 h-4" />
                <span>Patient Health Portal Login</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
