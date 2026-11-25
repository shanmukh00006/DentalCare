import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  ShieldCheck, 
  Star, 
  Sparkles, 
  Activity, 
  Award, 
  ArrowRight, 
  CheckCircle2, 
  MapPin, 
  Phone, 
  Zap, 
  AlertCircle,
  Scissors,
  Smile,
  Heart,
  ChevronRight
} from 'lucide-react';
import { DOCTORS, TREATMENTS, SYMPTOMS, SMILE_TRANSFORMATIONS } from '../data/mockData';
import { SmileSlider } from './SmileSlider';
import { Doctor, Treatment, SymptomGuide } from '../types';

interface HomeScreenProps {
  onOpenBooking: (opts?: { treatmentId?: string; doctorId?: string; date?: string }) => void;
  onNavigate: (screen: string) => void;
  onSelectTreatment: (treatment: Treatment) => void;
  onSelectDoctor: (doctor: Doctor) => void;
  onOpenEmergency: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onOpenBooking,
  onNavigate,
  onSelectTreatment,
  onSelectDoctor,
  onOpenEmergency
}) => {
  // Hero Quick-Book Widget State
  const [heroTreatment, setHeroTreatment] = useState<string>('rct');
  const [heroDate, setHeroDate] = useState<string>('Today (Mon, 23 Nov)');

  // Symptom Bar Active Selection
  const [selectedSymptomId, setSelectedSymptomId] = useState<string>(SYMPTOMS[0].id);

  const activeSymptom = SYMPTOMS.find((s) => s.id === selectedSymptomId) || SYMPTOMS[0];

  const handleHeroCheckSlots = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenBooking({ treatmentId: heroTreatment, date: heroDate });
  };

  return (
    <div className="space-y-16 pb-20">

      {/* 1. HERO SECTION WITH QUICK-BOOK WIDGET */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/60 via-white to-slate-50 pt-10 sm:pt-16 pb-14 border-b border-slate-100">
        {/* Soft background ambient blurs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-100/40 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-navy-100/30 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Hero Pitch */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100/90 text-teal-900 text-xs font-bold border border-teal-200">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                <span>VIJAY'S DENTAL CARE • Addanki, Andhra Pradesh</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
                Painless, Precision <br />
                <span className="bg-gradient-to-r from-teal-600 via-teal-700 to-[#0F2942] bg-clip-text text-transparent">
                  Dental Care
                </span> by Specialists.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Welcome to Vijay's Dental Care in Addanki. Modern pain-free dentistry powered by microscopic precision, dental implants, laser treatments, and patient-centered care. Experience gentle dental treatments with zero waiting protocol for scheduled patients.
              </p>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/90 border border-slate-200/70 shadow-sm">
                  <div className="p-1.5 rounded-lg bg-amber-50 text-amber-500">
                    <Star className="w-4 h-4 fill-amber-400" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">4.9★ Google Rating</div>
                    <div className="text-[10px] text-slate-500">500+ Verified Reviews</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/90 border border-slate-200/70 shadow-sm">
                  <div className="p-1.5 rounded-lg bg-teal-50 text-teal-600">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">100% Class-B Sterile</div>
                    <div className="text-[10px] text-slate-500">Zero Cross-Infection</div>
                  </div>
                </div>

                <div className="col-span-2 sm:col-span-1 flex items-center gap-2.5 p-2.5 rounded-xl bg-white/90 border border-slate-200/70 shadow-sm">
                  <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">Same-Day Relief</div>
                    <div className="text-[10px] text-slate-500">Emergency Care Unit</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Embedded Hero Quick-Book Widget */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-6 sm:p-7 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0F2942] via-teal-600 to-teal-500"></div>

                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Quick-Book Appointment
                    </h3>
                    <p className="text-xs text-slate-500">
                      Live doctor slots with 5-minute hold guarantee
                    </p>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-beacon"></span>
                </div>

                <form onSubmit={handleHeroCheckSlots} className="space-y-4">
                  {/* Select Symptom/Treatment */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Select Symptom or Procedure
                    </label>
                    <select
                      value={heroTreatment}
                      onChange={(e) => setHeroTreatment(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                    >
                      <option value="rct">Root Canal Treatment</option>
                      <option value="braces">Orthodontic Braces</option>
                      <option value="crowns_bridges">Crowns and Bridges</option>
                      <option value="implants">Dental Implants</option>
                      <option value="wisdom_tooth">Wisdom Tooth Extraction</option>
                      <option value="scaling_planing">Scaling and Root Planing</option>
                    </select>
                  </div>

                  {/* Select Preferred Date */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Consultation Date
                    </label>
                    <select
                      value={heroDate}
                      onChange={(e) => setHeroDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                    >
                      <option value="Today (Mon, 23 Nov)">Today (Mon, 23 Nov) - Live Shifts</option>
                      <option value="Tomorrow (Tue, 24 Nov)">Tomorrow (Tue, 24 Nov)</option>
                      <option value="Wed, 25 Nov">Wed, 25 Nov</option>
                      <option value="Thu, 26 Nov">Thu, 26 Nov</option>
                      <option value="Fri, 27 Nov">Fri, 27 Nov</option>
                      <option value="Sat, 28 Nov">Sat, 28 Nov (Weekend)</option>
                    </select>
                  </div>

                  <div className="p-3 bg-teal-50/70 rounded-xl border border-teal-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Doctors on duty:</span>
                    <span className="font-bold text-teal-900">2 Resident Doctors Online (Addanki)</span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm shadow-lg shadow-teal-600/30 active:scale-[0.98] transition flex items-center justify-center gap-2 group"
                  >
                    <span>Check Live Slots</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </form>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>₹0 Online Advance • In-Clinic Payment</span>
                  <span className="font-semibold text-teal-700">✓ Free Rescheduling</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE "WHAT BRINGS YOU IN?" SYMPTOM BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold text-teal-700 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Interactive Symptom Finder
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            What Brings You In Today?
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Tap your symptom below to see the recommended pain-free treatment and assigned specialist.
          </p>
        </div>

        {/* Horizontal Chips */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-3 no-scrollbar justify-start md:justify-center">
          {SYMPTOMS.map((symptom) => {
            const isSelected = symptom.id === selectedSymptomId;
            return (
              <button
                key={symptom.id}
                onClick={() => setSelectedSymptomId(symptom.id)}
                className={`flex-shrink-0 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-teal-600 text-white shadow-md shadow-teal-600/25 scale-105'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span>{symptom.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Symptom Preview Card */}
        <div className="mt-5 p-6 rounded-2xl bg-white border border-slate-200 shadow-md animate-in fade-in">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            <div className="md:col-span-8 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md border border-teal-200">
                  Recommended Protocol
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  Est. Chair Time: <strong>{activeSymptom.estimatedVisitTime}</strong>
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                {activeSymptom.treatmentTitle}
              </h3>

              <p className="text-sm text-slate-600 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0" />
                <span>{activeSymptom.keyHighlight}</span>
              </p>

              <div className="pt-2 text-xs text-slate-600 font-medium bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                <span>Both <strong>Dr. Jaganmohanarao Velaga (14+ yrs)</strong> & <strong>Dr. Kilaru Gayathri (9+ yrs)</strong> provide complete care for this treatment.</span>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col sm:flex-row md:flex-col gap-2.5 justify-end">
              <button
                onClick={() => onOpenBooking({ treatmentId: activeSymptom.treatmentId })}
                className="w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md shadow-teal-600/20 active:scale-95 transition flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Appointment</span>
              </button>

              <button
                onClick={() => {
                  const match = TREATMENTS.find((t) => t.id === activeSymptom.treatmentId);
                  if (match) onSelectTreatment(match);
                }}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition text-center"
              >
                View Procedure Details
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* 3. SPECIALTY DEPARTMENTS OVERVIEW (6-CARD GRID) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <span className="text-xs font-bold text-teal-700 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Multi-Specialty Care
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Our Specialty Departments
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Every procedure executed by board-certified specialists with zero compromise on quality.
            </p>
          </div>

          <button
            onClick={() => onNavigate('treatments')}
            className="inline-flex items-center gap-1.5 text-teal-700 hover:text-teal-800 font-bold text-sm group"
          >
            <span>View All Treatments</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TREATMENTS.map((treatment) => {
            return (
              <div
                key={treatment.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-6 hover:shadow-xl transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
                      {treatment.categoryLabel}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      In-Clinic Care
                    </span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-lg group-hover:text-teal-700 transition-colors">
                    {treatment.title}
                  </h3>

                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {treatment.shortDesc}
                  </p>

                  <div className="mt-4 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600 font-medium">
                    Available with both <strong>Dr. Jaganmohanarao</strong> & <strong>Dr. Kilaru Gayathri</strong>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onSelectTreatment(treatment)}
                    className="text-xs font-bold text-slate-700 hover:text-teal-700 transition"
                  >
                    View Procedure Details →
                  </button>

                  <button
                    onClick={() => onOpenBooking({ treatmentId: treatment.id })}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm transition"
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. TIMING AVAILABILITY STRIP: DOCTORS ON DUTY TODAY */}
      <section className="bg-[#0F2942] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-beacon"></span>
                <h3 className="text-xl sm:text-2xl font-black">
                  Doctors On Duty Today
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Real-time operatory status • Book direct walk-in or advance time slots
              </p>
            </div>

            <button
              onClick={() => onNavigate('doctors')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-300 hover:text-teal-200"
            >
              <span>View Full Duty Rosters</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 2 Doctors Centered Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-6">
            {DOCTORS.map((doc) => {
              const isAvailable = doc.liveStatus === 'available';
              return (
                <div 
                  key={doc.id}
                  className="bg-navy-900/90 rounded-2xl p-5 border border-slate-700 hover:border-teal-500/50 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isAvailable 
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}>
                        {isAvailable ? '● Available Now' : 'In Operatory'}
                      </span>
                      <span className="text-[11px] text-amber-300 font-bold">★ {doc.rating}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <img 
                        src={doc.image} 
                        alt={doc.name} 
                        className="w-12 h-12 rounded-full object-cover border-2 border-teal-500/50"
                      />
                      <div>
                        <h4 className="font-bold text-white text-sm">{doc.name}</h4>
                        <p className="text-[11px] text-slate-300">{doc.specialty}</p>
                      </div>
                    </div>

                    <div className="mt-3 text-xs text-teal-300 font-semibold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{doc.nextSlotText}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
                    <button
                      onClick={() => onSelectDoctor(doc)}
                      className="text-xs text-slate-300 hover:text-white font-medium"
                    >
                      View Doctor Profile
                    </button>

                    <button
                      onClick={() => onOpenBooking({ doctorId: doc.id })}
                      className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition"
                    >
                      Book with Doctor
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. BEFORE & AFTER SMILE TRANSFORMATION SLIDER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold text-teal-700 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Real Clinical Outcomes
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            Before & After Smile Transformations
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Drag the interactive slider handle left or right to inspect the precision results of our dental specialists.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SMILE_TRANSFORMATIONS.map((caseItem) => (
            <SmileSlider 
              key={caseItem.id} 
              caseData={caseItem} 
              onBookTreatment={() => onOpenBooking()}
            />
          ))}
        </div>
      </section>

      {/* 5.5 PATIENT REVIEWS TEASER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-teal-50/70 via-white to-navy-50/40 rounded-3xl p-6 sm:p-8 border border-teal-100 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>4.9 ★ Rated by 500+ Patients in Addanki</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900">
              Trusted by Families Across Addanki & Prakasam District
            </h3>
            <p className="text-sm text-slate-600 max-w-xl">
              From painless Single-Sitting RCTs to natural smile alignments, see real feedback from verified patients treated at Vijay's Dental Care.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('reviews')}
              className="px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-teal-600/20 transition flex items-center gap-2"
            >
              <span>Read Patient Reviews</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. CLINIC LOCATION & SPLIT TIMINGS FOOTER CARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0F2942] text-white rounded-3xl p-6 sm:p-10 shadow-2xl overflow-hidden relative border border-slate-800">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Address & Parking Details */}
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30">
                <MapPin className="w-3.5 h-3.5" />
                <span>VIJAY'S DENTAL CARE • Addanki, AP</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-black">
                Convenient Location in Addanki
              </h3>

              <p className="text-sm text-slate-300 leading-relaxed">
                Bunglow Road, opposite Sri Chaitanya School, NSP Colony, Addanki, Andhra Pradesh 523201. Easy road accessibility, ample parking space, and patient-first care.
              </p>

              {/* Split Timings Table */}
              <div className="p-4 rounded-xl bg-navy-900/90 border border-slate-700 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold border-b border-slate-700/80 pb-1.5 text-teal-300">
                  <span>Operating Shift</span>
                  <span>Clinic Timings</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Morning Shift (Mon – Sat):</span>
                  <span className="font-bold text-white">09:00 AM – 02:00 PM</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Evening Shift (Mon – Sat):</span>
                  <span className="font-bold text-white">05:00 PM – 08:00 PM</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Sunday Clinic & Consultation:</span>
                  <span className="font-bold text-amber-300">09:00 AM – 01:00 PM</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="tel:+919550954235"
                  className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-2 transition"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Emergency: +91 95509 54235</span>
                </a>

                <a
                  href="https://wa.me/919550954235"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 transition"
                >
                  <span>Chat on WhatsApp</span>
                </a>

                <button
                  onClick={() => onNavigate('clinic')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition"
                >
                  <span>Explore Clinic Facility</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Interactive Map / GPS Card */}
            <div className="lg:col-span-6">
              <div className="bg-navy-900 rounded-2xl p-4 border border-slate-700 shadow-inner">
                <div className="relative h-64 w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-700 flex items-center justify-center">
                  <img 
                    src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800" 
                    alt="Map Preview" 
                    className="absolute inset-0 w-full h-full object-cover opacity-30"
                  />
                  
                  {/* Pin Graphic */}
                  <div className="relative z-10 text-center p-4 bg-[#0F2942]/95 backdrop-blur-md rounded-2xl border border-teal-500/40 shadow-2xl max-w-xs">
                    <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center mx-auto mb-2 shadow-lg animate-bounce">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <h4 className="font-black text-white text-sm">VIJAY'S DENTAL CARE</h4>
                    <p className="text-[11px] text-slate-300 mt-1">Opp. Sri Chaitanya School, Bunglow Rd, Addanki</p>
                    <a
                      href="https://www.google.com/searchviewer/10?svid=CCYSESoPCg0vZy8xMWZtejR2bXg4GAo"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
                    >
                      <span>Open in Google Search / Maps</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="p-2 rounded-lg bg-[#0F2942]/80 text-slate-300">
                    <span className="block font-bold text-white">Landmark</span>
                    <span className="text-[10px] text-slate-400">Opp. Sri Chaitanya School</span>
                  </div>
                  <div className="p-2 rounded-lg bg-[#0F2942]/80 text-slate-300">
                    <span className="block font-bold text-white">Location</span>
                    <span className="text-[10px] text-slate-400">NSP Colony, Addanki, AP</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};
