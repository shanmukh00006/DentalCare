import React, { useState } from 'react';
import { DOCTORS } from '../data/mockData';
import { Doctor } from '../types';
import { 
  Star, 
  Clock, 
  Calendar, 
  Award, 
  CheckCircle, 
  X, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles,
  Phone,
  UserCheck
} from 'lucide-react';

interface DoctorsScreenProps {
  onOpenBooking: (opts?: { doctorId?: string; date?: string; timeSlot?: string }) => void;
  selectedDoctorModal?: Doctor | null;
  onCloseModal?: () => void;
}

export const DoctorsScreen: React.FC<DoctorsScreenProps> = ({
  onOpenBooking,
  selectedDoctorModal,
  onCloseModal
}) => {
  const [detailDoctor, setDetailDoctor] = useState<Doctor | null>(selectedDoctorModal || null);

  React.useEffect(() => {
    if (selectedDoctorModal) {
      setDetailDoctor(selectedDoctorModal);
    }
  }, [selectedDoctorModal]);

  const handleOpenDetail = (doc: Doctor) => {
    setDetailDoctor(doc);
  };

  const handleCloseDetail = () => {
    setDetailDoctor(null);
    if (onCloseModal) onCloseModal();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
          Resident Specialists • Vijay's Dental Care
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3">
          Our Doctors & Dental Specialists
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
          Meet our resident doctors serving Addanki: <strong>Dr. Jaganmohanarao Velaga, MDS (Orthodontics)</strong> with 14+ years experience, and <strong>Dr. Kilaru Gayathri, BDS (Dental Surgeon)</strong> with 9+ years experience. Both doctors provide comprehensive treatment for all procedures.
        </p>
      </div>

      {/* Notice Banner */}
      <div className="max-w-4xl mx-auto p-4 rounded-2xl bg-teal-50/80 border border-teal-200 flex items-center justify-between text-xs text-teal-950">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-teal-600 flex-shrink-0" />
          <span>Both doctors are available during clinic hours. Appointments & walk-ins welcome with direct in-clinic payment.</span>
        </div>
        <span className="font-bold text-slate-800 bg-white px-2.5 py-1 rounded-lg border border-teal-200 shrink-0">
          Addanki, AP
        </span>
      </div>

      {/* Doctors Cards Grid (2 Doctors Max-Width Centered) */}
      <div className="grid grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto gap-8">
        {DOCTORS.map((doc) => {
          const isAvailable = doc.liveStatus === 'available';
          return (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between overflow-hidden group"
            >
              <div className="p-6">
                
                {/* Status & Rating Bar */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 ${
                    isAvailable
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isAvailable ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`}></span>
                    {doc.statusText}
                  </span>

                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{doc.rating}</span>
                    <span className="text-slate-400 text-[10px]">({doc.reviewsCount} reviews)</span>
                  </span>
                </div>

                {/* Doctor Avatar & Identity */}
                <div className="flex items-center gap-4">
                  <img 
                    src={doc.image} 
                    alt={doc.name} 
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-200 shadow-sm group-hover:scale-105 transition-transform"
                  />
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base group-hover:text-teal-700 transition-colors">
                      {doc.name}
                    </h3>
                    <p className="text-xs font-semibold text-teal-800 mt-0.5">{doc.degrees}</p>
                    <p className="text-[11px] text-slate-500">{doc.specialty}</p>
                  </div>
                </div>

                {/* Experience & Procedures strip */}
                <div className="mt-4 grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Experience</span>
                    <span className="font-extrabold text-slate-800">{doc.experienceYears}+ Years</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Clinical Care</span>
                    <span className="font-extrabold text-teal-700">All 6 Treatments</span>
                  </div>
                </div>

                {/* Bio snippet */}
                <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {doc.bio}
                </p>

                {/* Next Slot pill */}
                <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-600">
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  <span>{doc.nextSlotText}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleOpenDetail(doc)}
                  className="text-xs font-bold text-slate-700 hover:text-teal-700 transition flex items-center gap-1"
                >
                  <span>Schedule & Profile</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => onOpenBooking({ doctorId: doc.id })}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm transition"
                >
                  Book Slot
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* DOCTOR DETAIL & CLINICAL HISTORY DASHBOARD MODAL */}
      {detailDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-3xl overflow-hidden my-6 max-h-[90vh] flex flex-col">
            
            {/* Modal Top Header */}
            <div className="bg-[#0F2942] text-white p-6 flex items-start justify-between">
              <div className="flex items-center gap-4">
                <img 
                  src={detailDoctor.image} 
                  alt={detailDoctor.name} 
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-teal-400/40 shadow-lg"
                />
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-teal-300 bg-teal-500/20 px-2 py-0.5 rounded-full border border-teal-500/30">
                    VIJAY'S DENTAL CARE • RESIDENT SPECIALIST
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black mt-1 text-white">
                    {detailDoctor.name}
                  </h2>
                  <p className="text-xs text-teal-200 font-medium">{detailDoctor.degrees}</p>
                  <p className="text-[11px] text-slate-300">{detailDoctor.experienceYears}+ Years Dedicated Clinical Practice in Addanki</p>
                </div>
              </div>

              <button
                onClick={handleCloseDetail}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 space-y-6 overflow-y-auto">

              {/* 1. Clinical Overview Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-teal-50 border border-teal-100">
                  <span className="text-xs text-slate-500 block">Experience</span>
                  <span className="text-xl font-black text-teal-900">{detailDoctor.experienceYears}+ Years</span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                  <span className="text-xs text-slate-500 block">Patient Rating</span>
                  <span className="text-xl font-black text-emerald-800">★ {detailDoctor.rating}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 col-span-2 sm:col-span-1">
                  <span className="text-xs text-slate-500 block">Treatments Handled</span>
                  <span className="text-sm font-black text-slate-800 mt-1 block">All 6 Procedures</span>
                </div>
              </div>

              {/* 2. Doctor Bio & Philosophy */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Clinical Bio & Background
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                  {detailDoctor.bio}
                </p>
              </div>

              {/* 3. Key Clinical Treatments Handled */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-orange-600" />
                  <span>Procedures Performed</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {detailDoctor.keyExpertise.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800">
                      <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Live Weekly Duty Schedule Grid with Clickable Green Slots */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-orange-600" />
                    <span>Weekly Shift Schedule (Click Any Slot to Book)</span>
                  </div>
                  <span className="text-[11px] font-normal text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Mon–Sat 9AM–2PM & 5PM–8PM | Sun 9AM–1PM
                  </span>
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {detailDoctor.weeklySchedule.map((sched, idx) => {
                    const allShifts = [...sched.morningShifts, ...sched.eveningShifts];
                    return (
                      <div 
                        key={idx} 
                        className={`p-3 rounded-xl border text-xs ${
                          sched.isToday 
                            ? 'bg-orange-50/80 border-orange-300 ring-1 ring-orange-400/30' 
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold text-slate-900 border-b border-slate-100 pb-1 mb-2">
                          <span>{sched.day}</span>
                          {sched.isToday && (
                            <span className="text-[9px] bg-orange-600 text-white px-1.5 rounded uppercase font-bold">
                              Today
                            </span>
                          )}
                        </div>

                        {allShifts.length === 0 ? (
                          <div className="text-[11px] text-slate-400 italic py-2 text-center">Off Duty</div>
                        ) : (
                          <div className="space-y-1">
                            {allShifts.slice(0, 3).map((slot, sIdx) => (
                              <button
                                key={sIdx}
                                onClick={() => {
                                  handleCloseDetail();
                                  onOpenBooking({ 
                                    doctorId: detailDoctor.id, 
                                    date: sched.isToday ? 'Today (Mon, 23 Nov)' : `${sched.day}`, 
                                    timeSlot: slot 
                                  });
                                }}
                                className="w-full text-left px-2 py-1 rounded bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white font-semibold text-[10px] transition flex items-center justify-between border border-emerald-200/60"
                              >
                                <span>{slot}</span>
                                <span className="text-[8px] uppercase">Book</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5. In-Clinic Payment Note */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                <span className="font-bold text-slate-800 block">In-Clinic Consultation & Billing:</span>
                <span>Consultation and treatment payments are done directly at the clinic desk via Cash, UPI (GPay, PhonePe, Paytm), or Cards. No online advance payment required.</span>
              </div>

            </div>

            {/* Modal Bottom CTA */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Location: Opp. Sri Chaitanya School, Addanki
              </span>

              <button
                onClick={() => {
                  handleCloseDetail();
                  onOpenBooking({ doctorId: detailDoctor.id });
                }}
                className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition flex items-center gap-1.5"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Appointment with {detailDoctor.name.split(' ')[1]}</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
