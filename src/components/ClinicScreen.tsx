import React, { useState } from 'react';
import { CLINIC_ROOMS } from '../data/mockData';
import { ClinicRoom } from '../types';
import { 
  MapPin, 
  Clock, 
  Phone, 
  ShieldCheck, 
  CheckCircle2, 
  Navigation, 
  Compass, 
  Car, 
  Accessibility, 
  Camera, 
  AlertCircle,
  X
} from 'lucide-react';

interface ClinicScreenProps {
  onOpenBooking: () => void;
  onOpenEmergency: () => void;
}

export const ClinicScreen: React.FC<ClinicScreenProps> = ({
  onOpenBooking,
  onOpenEmergency
}) => {
  const [selectedRoom, setSelectedRoom] = useState<ClinicRoom | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Clinic Areas' },
    { id: 'operatory', label: 'Dental Operatories' },
    { id: 'sterilization', label: 'Class-B Autoclave Lab' },
    { id: 'reception', label: 'Reception & Lounge' },
  ];

  const filteredRooms = filterCategory === 'all'
    ? CLINIC_ROOMS
    : CLINIC_ROOMS.filter((r) => r.category === filterCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
          Clinic Tour & Location • Addanki
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3">
          Virtual Tour, Location & Clinic Timings
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
          Modern dental facility located on Bunglow Road, opposite Sri Chaitanya School, Addanki. 100% Class-B autoclave sterilization, digital diagnostics, and patient-first comfort.
        </p>
      </div>

      {/* 1. VIRTUAL CLINIC TOUR GALLERY */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
              <Camera className="w-5 h-5 text-sky-600" />
              <span>Virtual Clinic Tour</span>
            </h2>
            <p className="text-xs text-slate-500">Tap any room to inspect medical equipment and sterilization protocols</p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => {
              const isActive = filterCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setFilterCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => (
            <div
              key={room.id}
              onClick={() => setSelectedRoom(room)}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition cursor-pointer group"
            >
              <div className="relative h-52 w-full overflow-hidden bg-slate-900">
                <img 
                  src={room.image} 
                  alt={room.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                  {room.category}
                </div>
              </div>

              <div className="p-4 space-y-2">
                <h3 className="font-bold text-slate-900 text-base group-hover:text-sky-600 transition">
                  {room.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2">
                  {room.description}
                </p>

                <div className="pt-2 flex flex-wrap gap-1.5">
                  {room.specs.map((spec, sIdx) => (
                    <span key={sIdx} className="text-[10px] font-semibold bg-sky-50 text-sky-800 px-2 py-0.5 rounded-md border border-sky-100">
                      ✓ {spec}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. FULL ADDRESS & NAVIGATION CARD */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Address & Accessibility Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">Hospital Address & Transit</h3>
              <p className="text-xs text-slate-500">Central landmark location with multi-modal accessibility</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-sm text-slate-800">
            <div className="font-black text-slate-900 text-base">VIJAY'S DENTAL CARE</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bunglow Road, opposite Sri Chaitanya School, NSP Colony,<br />
              Addanki, Andhra Pradesh 523201
            </p>
          </div>

          {/* Parking & Accessibility Amenities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-white flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 mt-0.5">
                <Car className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-xs">Easy Parking on Bunglow Road</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Convenient parking space for two-wheelers and cars directly outside the clinic premises.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white flex items-start gap-3">
              <div className="p-2 rounded-lg bg-orange-50 text-orange-600 mt-0.5">
                <Accessibility className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-xs">Wheelchair Friendly Access</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Convenient ground floor access with support for elderly and walk-in patients.
                </p>
              </div>
            </div>
          </div>

          {/* Navigation CTA */}
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="https://www.google.com/searchviewer/10?svid=CCYSESoPCg0vZy8xMWZtejR2bXg4GAo"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition flex items-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Driving Directions (Google Search/Maps)</span>
            </a>

            <button
              onClick={onOpenBooking}
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs transition"
            >
              Book Before Arriving
            </button>
          </div>
        </div>

        {/* Operating Hours & Emergency Desk */}
        <div className="lg:col-span-5 bg-[#0F2942] text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-teal-500/20 text-teal-300">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-black">Operating Hours & Split Shifts</h3>
                <p className="text-xs text-teal-200">Continuous patient care throughout the week</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Morning Shift (Mon – Sat)</span>
                  <span className="text-[11px] text-slate-400">Consultation & Dental Procedures</span>
                </div>
                <span className="font-bold text-emerald-400 text-sm">09:00 AM – 02:00 PM</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Evening Shift (Mon – Sat)</span>
                  <span className="text-[11px] text-slate-400">Evening Appointments & Aligners</span>
                </div>
                <span className="font-bold text-emerald-400 text-sm">05:00 PM – 08:00 PM</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Sunday Clinic</span>
                  <span className="text-[11px] text-amber-300">Sunday Morning Consultations</span>
                </div>
                <span className="font-bold text-amber-300 text-sm">09:00 AM – 01:00 PM</span>
              </div>
            </div>
          </div>

          {/* Emergency 24/7 Desk */}
          <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-800/50 space-y-3">
            <div className="flex items-center gap-2 text-rose-300 font-bold text-xs uppercase tracking-wider">
              <AlertCircle className="w-4 h-4 text-rose-400" />
              <span>24/7 Dental Trauma Desk</span>
            </div>
            <p className="text-xs text-rose-100">
              Knocked out teeth, sudden midnight abscesses, or facial jaw injuries are admitted round-the-clock.
            </p>
            <a
              href="tel:+919550954235"
              className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shadow-md transition flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>Call Trauma Helpline: +91 95509 54235</span>
            </a>
          </div>
        </div>

      </section>

      {/* ROOM DETAIL MODAL */}
      {selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden">
            <div className="relative h-64 w-full bg-slate-900">
              <img 
                src={selectedRoom.image} 
                alt={selectedRoom.title} 
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedRoom(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-2 py-0.5 rounded">
                  {selectedRoom.category}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">{selectedRoom.title}</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{selectedRoom.description}</p>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-1.5">
                  Installed Clinical Hardware & Sterility
                </span>
                <div className="space-y-1.5">
                  {selectedRoom.specs.map((spec, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{spec}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setSelectedRoom(null)}
                  className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
                >
                  Close Room Inspector
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
