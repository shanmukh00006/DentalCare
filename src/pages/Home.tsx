import React from 'react';
import { Link } from 'react-router-dom';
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
  ChevronRight,
  UserCheck,
  Check,
  Navigation,
  MessageCircle,
  FileText
} from 'lucide-react';
import { DOCTORS, TREATMENTS, CLINIC_DETAILS, CLINIC_TIMINGS, SMILE_TRANSFORMATIONS } from '../data/mockData';
import { SmileSlider } from '../components/SmileSlider';
import { Doctor, Treatment } from '../types';

interface HomePageProps {
  onOpenBooking: (opts?: { treatmentId?: string; doctorId?: string; date?: string }) => void;
  onSelectDoctor: (doctor: Doctor) => void;
  onSelectTreatment: (treatment: Treatment) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onOpenBooking,
  onSelectDoctor,
  onSelectTreatment,
}) => {
  // Core 6 treatments (excluding the general consultation card for the primary 6-grid, but with consultation highlighted)
  const core6Treatments = TREATMENTS.filter(t => t.id !== 'consultation');

  return (
    <div className="space-y-16 pb-16">

      {/* SECTION 1: HERO (Inspired by The Dental Point layout with Vijay's Dental Care Identity) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/50 via-white to-slate-50 pt-12 sm:pt-20 pb-16 border-b border-slate-100">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-teal-100/30 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-navy-100/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Headlines & High-Trust Pitch */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100/90 text-teal-900 text-xs font-bold border border-teal-200 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                <span>VIJAY'S DENTAL CARE • Addanki, Andhra Pradesh</span>
              </div>

              {/* Exact Master Headlines */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0F2942] tracking-tight leading-[1.12]">
                Your Smile, <br />
                <span className="bg-gradient-to-r from-teal-600 via-teal-700 to-[#0F2942] bg-clip-text text-transparent">
                  Our Priority.
                </span>
              </h1>

              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
                Trusted Dental Care for Every Smile in Addanki.
              </h2>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Experience personalized dental care with experienced doctors, modern treatment approaches and a commitment to your family's oral health.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => onOpenBooking()}
                  className="px-7 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm shadow-lg shadow-teal-600/30 active:scale-[0.98] transition flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book an Appointment</span>
                </button>

                <a
                  href={`tel:${CLINIC_DETAILS.phone}`}
                  className="px-6 py-3.5 rounded-xl bg-[#0F2942] hover:bg-slate-800 text-white font-bold text-sm shadow-md transition flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 text-teal-400" />
                  <span>Call the Clinic</span>
                </a>

                <Link
                  to="/treatments"
                  className="px-6 py-3.5 rounded-xl border-2 border-slate-300 hover:border-teal-600 text-slate-700 hover:text-teal-700 font-bold text-sm transition flex items-center gap-1.5"
                >
                  <span>Explore Treatments</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Payment Protocol Note */}
              <div className="p-3 bg-teal-50/70 rounded-xl border border-teal-200/60 flex items-center gap-2 text-xs text-teal-900 font-semibold max-w-lg">
                <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                <span>₹0 Online Advance — Direct Payment at Clinic Reception (Cash / UPI / Cards)</span>
              </div>
            </div>

            {/* Right Column: Hero Visual Showcase */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-900">
                <img 
                  src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=800" 
                  alt="Vijay's Dental Care Addanki Operatory"
                  className="w-full h-[420px] object-cover hover:scale-105 transition-transform duration-700 opacity-95" 
                />
                
                {/* Overlay Badge */}
                <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-[#0F2942]/95 backdrop-blur-md border border-teal-500/30 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-extrabold text-sm text-white flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-teal-400" />
                        <span>Advanced Dental Care & Implant Centre</span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        Opp. Sri Chaitanya School, Bunglow Rd, Addanki
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-1 rounded bg-teal-500/20 text-teal-300 border border-teal-500/40">
                      Walk-ins Welcome
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SECTION 2: CLINIC HIGHLIGHTS (Genuine, Verified Data Only) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="text-2xl sm:text-3xl font-black text-[#0F2942]">14+ Years</div>
            <div className="text-xs font-bold text-teal-700 mt-1">Clinical Experience</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Dr. Jaganmohanarao Velaga (MDS)</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="text-2xl sm:text-3xl font-black text-[#0F2942]">9+ Years</div>
            <div className="text-xs font-bold text-teal-700 mt-1">Clinical Experience</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Dr. Kilaru Gayathri (BDS)</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="text-2xl sm:text-3xl font-black text-[#0F2942]">2 Resident Doctors</div>
            <div className="text-xs font-bold text-teal-700 mt-1">Full-Time Specialist Care</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Comprehensive Family Dentistry</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="text-2xl sm:text-3xl font-black text-[#0F2942]">6 Core Treatments</div>
            <div className="text-xs font-bold text-teal-700 mt-1">Specialized Care Spectrum</div>
            <div className="text-[11px] text-slate-500 mt-0.5">RCT, Braces, Implants & Surgery</div>
          </div>

        </div>
      </section>

      {/* SECTION 3: ABOUT THE CLINIC */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
                About Vijay's Dental Care
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#0F2942]">
                Committed to Your Dental Health.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Located on Bunglow Road, opposite Sri Chaitanya School in Addanki, Vijay's Dental Care is dedicated to providing high-quality, patient-friendly dental treatments. Our clinic is led by resident specialists Dr. Jaganmohanarao Velaga (14+ years experience) and Dr. Kilaru Gayathri (9+ years experience).
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>Strict Class-B autoclave sterilization protocol</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>Gentle, pain-free treatment approaches</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>Care for children, adults and senior citizens</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>Wheelchair-accessible ground-floor facility</span>
                </div>
              </div>

              <div className="pt-4">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-bold text-teal-700 hover:text-teal-800 group"
                >
                  <span>Read More About Our Clinic & Facilities</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-800">
                <Clock className="w-4 h-4 text-teal-600" />
                <span>Operating Shifts</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between border-b border-slate-200 pb-1.5">
                  <span className="text-slate-600">Mon – Sat Morning:</span>
                  <span className="font-bold text-slate-900">09:00 AM – 02:00 PM</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-1.5">
                  <span className="text-slate-600">Mon – Sat Evening:</span>
                  <span className="font-bold text-slate-900">05:00 PM – 08:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Sunday Clinic:</span>
                  <span className="font-bold text-amber-700">09:00 AM – 01:00 PM</span>
                </div>
              </div>
              <button
                onClick={() => onOpenBooking()}
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition"
              >
                Schedule Consultation
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* SECTION 4: OUR DOCTORS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Resident Specialists • Vijay's Dental Care
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#0F2942] mt-2">
            Meet Our Doctors
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Both resident doctors have extensive clinical experience in Addanki and perform all six listed dental procedures.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto gap-8">
          {DOCTORS.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <img 
                    src={doc.image} 
                    alt={doc.name} 
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-slate-200 shadow-sm"
                  />
                  <div>
                    <h3 className="text-lg font-black text-slate-900 group-hover:text-teal-700 transition">
                      {doc.name}
                    </h3>
                    <p className="text-xs font-bold text-teal-800">{doc.degrees}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{doc.experienceYears}+ Years Clinical Experience</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {doc.bio}
                </p>

                <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Areas of Clinical Practice
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {doc.keyExpertise.map((exp, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium text-slate-700">
                        {exp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <Link
                  to="/doctors"
                  className="text-xs font-bold text-slate-700 hover:text-teal-700 transition"
                >
                  View Full Profile →
                </Link>

                <button
                  onClick={() => onOpenBooking({ doctorId: doc.id })}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm transition"
                >
                  Book with Doctor
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: OUR TREATMENTS (6 Core Cards + General Consultation Notice) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Multi-Specialty Clinical Services
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#0F2942] mt-2">
            Our Dental Treatments
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            All six procedures are executed with high-grade sterilization and transparent in-clinic billing. Not sure what you need? Select General Consultation.
          </p>
        </div>

        {/* General Consultation Highlight Banner */}
        <div className="max-w-5xl mx-auto mb-8 p-4 rounded-2xl bg-teal-50 border border-teal-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-600 text-white shrink-0">
              <Smile className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-slate-900 text-sm">Not sure which treatment to choose?</div>
              <p className="text-xs text-slate-600 mt-0.5">
                Start with a <strong>General Consultation</strong>. Our doctors evaluate your condition and guide you to the exact required treatment.
              </p>
            </div>
          </div>
          <button
            onClick={() => onOpenBooking({ treatmentId: 'consultation' })}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm transition shrink-0"
          >
            Book General Consultation
          </button>
        </div>

        {/* 6 Core Treatment Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {core6Treatments.map((treatment) => (
            <div
              key={treatment.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
            >
              <div>
                <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
                  {treatment.categoryLabel}
                </span>

                <h3 className="font-black text-slate-900 text-lg mt-3 group-hover:text-teal-700 transition">
                  {treatment.title}
                </h3>

                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {treatment.shortDesc}
                </p>

                <div className="mt-4 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
                  Available with both <strong>Dr. Jaganmohanarao</strong> & <strong>Dr. Kilaru Gayathri</strong>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <Link
                  to="/treatments"
                  className="text-xs font-bold text-slate-700 hover:text-teal-700 transition"
                >
                  Learn More →
                </Link>

                <button
                  onClick={() => onOpenBooking({ treatmentId: treatment.id })}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm transition"
                >
                  Book Treatment
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6: WHY CHOOSE US */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0F2942] text-white rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-800">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold text-teal-300 tracking-wider uppercase bg-teal-500/20 px-3 py-1 rounded-full border border-teal-500/30">
              Patient Trust & Safety
            </span>
            <h2 className="text-3xl sm:text-4xl font-black mt-2">
              Why Choose Vijay's Dental Care?
            </h2>
            <p className="text-sm text-slate-300 mt-2">
              Genuine clinic qualities and verified standards serving the Addanki community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-navy-900/80 rounded-2xl p-5 border border-slate-700">
              <Award className="w-6 h-6 text-teal-400 mb-3" />
              <h4 className="font-extrabold text-white text-base">Experienced Dental Professionals</h4>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                Led by Dr. Jaganmohanarao Velaga (14+ years MDS) and Dr. Kilaru Gayathri (9+ years BDS) dedicated to long-term community oral health.
              </p>
            </div>

            <div className="bg-navy-900/80 rounded-2xl p-5 border border-slate-700">
              <ShieldCheck className="w-6 h-6 text-teal-400 mb-3" />
              <h4 className="font-extrabold text-white text-base">Strict Sterilization Protocols</h4>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                Hospital-grade Class-B vacuum autoclave sterilization preventing cross-infection for every single consultation and procedure.
              </p>
            </div>

            <div className="bg-navy-900/80 rounded-2xl p-5 border border-slate-700">
              <Heart className="w-6 h-6 text-teal-400 mb-3" />
              <h4 className="font-extrabold text-white text-base">Patient-Focused Approach</h4>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                Gentle, pain-free techniques and friendly communication for patients of all ages, from young children to seniors.
              </p>
            </div>

            <div className="bg-navy-900/80 rounded-2xl p-5 border border-slate-700">
              <Activity className="w-6 h-6 text-teal-400 mb-3" />
              <h4 className="font-extrabold text-white text-base">Comprehensive Services</h4>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                Complete spectrum of care under one roof: root canals, orthodontic braces, implants, zirconia crowns, extractions, and deep gum therapy.
              </p>
            </div>

            <div className="bg-navy-900/80 rounded-2xl p-5 border border-slate-700">
              <Calendar className="w-6 h-6 text-teal-400 mb-3" />
              <h4 className="font-extrabold text-white text-base">Convenient Scheduling</h4>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                Morning and evening shifts Monday through Saturday, plus Sunday morning clinics, with custom and urgent appointment request options.
              </p>
            </div>

            <div className="bg-navy-900/80 rounded-2xl p-5 border border-slate-700">
              <Zap className="w-6 h-6 text-teal-400 mb-3" />
              <h4 className="font-extrabold text-white text-base">Transparent In-Clinic Payment</h4>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                Zero advance booking fees. All fees are clearly explained and payable directly at reception via Cash, UPI, GPay, PhonePe, or Cards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: APPOINTMENT CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-teal-600 via-teal-700 to-[#0F2942] rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 text-center md:text-left">
            <h2 className="text-3xl sm:text-4xl font-black">
              Your Dental Appointment Is Just a Few Steps Away.
            </h2>
            <p className="text-teal-100 text-sm sm:text-base max-w-xl">
              Choose a convenient time, book your consultation and visit Vijay's Dental Care in Addanki. Download your official OP slip instantly.
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => onOpenBooking()}
              className="px-8 py-4 rounded-xl bg-white text-[#0F2942] hover:bg-slate-100 font-black text-sm shadow-lg transition active:scale-95"
            >
              Book Your Appointment
            </button>
            <a
              href={`https://wa.me/${CLINIC_DETAILS.rawWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 8: PATIENT TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Authentic Patient Feedback
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#0F2942] mt-2">
            What Our Patients Say
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Real feedback from local patients and families treated at Vijay's Dental Care in Addanki.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center text-amber-400 gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed italic">
              "I had severe toothache and Dr. Jaganmohanarao Velaga completed my Root Canal Treatment painlessly in one sitting. Very clean hospital and gentle care."
            </p>
            <div className="pt-2 border-t border-slate-100">
              <div className="font-extrabold text-xs text-slate-900">Ravi Teja K.</div>
              <div className="text-[10px] text-slate-500">Root Canal Patient • Addanki</div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center text-amber-400 gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed italic">
              "Dr. Kilaru Gayathri treated my daughter's braces and scaling with great patience. Both doctors explain everything upfront without any pressure. Highly recommended."
            </p>
            <div className="pt-2 border-t border-slate-100">
              <div className="font-extrabold text-xs text-slate-900">Sujatha Kumari M.</div>
              <div className="text-[10px] text-slate-500">Braces & Family Care • Addanki</div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center text-amber-400 gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed italic">
              "Got my dental crown fixed after an implant consultation. Zero advance fees asked online, everything done directly at the clinic desk. Very honest and professional doctors."
            </p>
            <div className="pt-2 border-t border-slate-100">
              <div className="font-extrabold text-xs text-slate-900">Narayana Rao B.</div>
              <div className="text-[10px] text-slate-500">Crowns & Implants • Addanki</div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: CLINIC LOCATION & NAVIGATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
                Clinic Location & Directions
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-[#0F2942]">
                Visit Us in Addanki
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                <strong>{CLINIC_DETAILS.name}</strong><br />
                {CLINIC_DETAILS.address}
              </p>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
                <div><strong>Landmark:</strong> {CLINIC_DETAILS.landmark}</div>
                <div><strong>Phone / Helpline:</strong> <a href={`tel:${CLINIC_DETAILS.phone}`} className="text-teal-700 font-bold">{CLINIC_DETAILS.phone}</a></div>
                <div><strong>WhatsApp:</strong> <a href={`https://wa.me/${CLINIC_DETAILS.rawWhatsapp}`} target="_blank" rel="noopener noreferrer" className="text-emerald-700 font-bold">{CLINIC_DETAILS.whatsapp}</a></div>
                <div><strong>Email:</strong> <span className="font-semibold text-slate-800">{CLINIC_DETAILS.publicEmail}</span></div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={CLINIC_DETAILS.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition flex items-center gap-2"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Open in Google Maps / Directions</span>
                </a>

                <Link
                  to="/contact"
                  className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs transition flex items-center gap-1.5"
                >
                  <span>View Contact Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Responsive Embedded Map */}
            <div className="lg:col-span-6 h-80 rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100">
              <iframe
                title="Vijay's Dental Care Location"
                src="https://maps.google.com/maps?q=Vijay%27s+Dental+Care+Addanki+Andhra+Pradesh&t=&z=15&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};
