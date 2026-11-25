import React, { useState } from 'react';
import { TREATMENTS, DOCTORS } from '../data/mockData';
import { Treatment } from '../types';
import { 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Calendar, 
  X, 
  ArrowRight, 
  Sparkles, 
  Info,
  UserCheck,
  CreditCard
} from 'lucide-react';

interface TreatmentsScreenProps {
  onOpenBooking: (opts?: { treatmentId?: string }) => void;
  selectedTreatmentModal?: Treatment | null;
  onCloseModal?: () => void;
  onSelectTreatmentModal?: (treatment: Treatment) => void;
}

export const TreatmentsScreen: React.FC<TreatmentsScreenProps> = ({
  onOpenBooking,
  selectedTreatmentModal,
  onCloseModal,
  onSelectTreatmentModal
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [detailModalTreatment, setDetailModalTreatment] = useState<Treatment | null>(selectedTreatmentModal || null);

  React.useEffect(() => {
    if (selectedTreatmentModal) {
      setDetailModalTreatment(selectedTreatmentModal);
    }
  }, [selectedTreatmentModal]);

  const categories = [
    { id: 'all', label: 'All Treatments (6)' },
    { id: 'endodontics', label: 'Root Canal' },
    { id: 'orthodontics', label: 'Braces' },
    { id: 'prosthetics', label: 'Crowns & Bridges' },
    { id: 'implants', label: 'Implants' },
    { id: 'surgery', label: 'Wisdom Tooth' },
    { id: 'periodontics', label: 'Scaling & Gums' },
  ];

  const filteredTreatments = activeCategory === 'all'
    ? TREATMENTS
    : TREATMENTS.filter((t) => t.category === activeCategory);

  const handleOpenDetail = (treatment: Treatment) => {
    setDetailModalTreatment(treatment);
    if (onSelectTreatmentModal) onSelectTreatmentModal(treatment);
  };

  const handleCloseDetail = () => {
    setDetailModalTreatment(null);
    if (onCloseModal) onCloseModal();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-bold text-teal-800 tracking-wider uppercase bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
          Comprehensive Dental Care • Addanki
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3">
          Our Dental Treatments & Services
        </h1>
        <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
          All treatments are expertly performed by resident doctors <strong>Dr. Jaganmohanarao Velaga (14+ yrs)</strong> and <strong>Dr. Kilaru Gayathri (9+ yrs)</strong> at Vijay's Dental Care. Transparent in-clinic consultation and treatment protocol.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 justify-start sm:justify-center no-scrollbar">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Treatments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTreatments.map((treatment) => {
          return (
            <div
              key={treatment.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between overflow-hidden group"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
                    {treatment.categoryLabel}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    In-Clinic Care
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-teal-700 transition-colors">
                  {treatment.title}
                </h3>

                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {treatment.shortDesc}
                </p>

                {/* Procedure Highlights */}
                <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs text-slate-700">
                  <div className="flex items-center gap-1.5 font-medium text-slate-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                    <span>{treatment.procedureSteps.length} Clinical Steps Protocol</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                    <span>Gentle, pain-free procedure with sterile instruments</span>
                  </div>
                </div>

                {/* Doctor Availability Pill */}
                <div className="mt-4 p-2.5 rounded-xl bg-teal-50/60 border border-teal-100 text-[11px] text-teal-900 font-medium flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-teal-600 flex-shrink-0" />
                  <span>Available with both <strong>Dr. Jaganmohanarao</strong> & <strong>Dr. Kilaru Gayathri</strong></span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleOpenDetail(treatment)}
                  className="text-xs font-bold text-slate-700 hover:text-teal-700 transition flex items-center gap-1"
                >
                  <span>Procedure Timeline</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => onOpenBooking({ treatmentId: treatment.id })}
                  className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm transition"
                >
                  Book Slot
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* DEDICATED TREATMENT DETAIL VIEW / MODAL */}
      {detailModalTreatment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-3xl overflow-hidden my-6 max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-[#0F2942] text-white p-6 flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-teal-300 uppercase tracking-wider bg-teal-500/20 px-2.5 py-0.5 rounded-full border border-teal-500/30">
                  {detailModalTreatment.categoryLabel}
                </span>
                <h2 className="text-2xl font-black mt-2 text-white">
                  {detailModalTreatment.title}
                </h2>
                <p className="text-xs text-slate-300 mt-1 max-w-xl">
                  {detailModalTreatment.shortDesc}
                </p>
              </div>

              <button
                onClick={handleCloseDetail}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-6 space-y-6 overflow-y-auto">

              {/* 1. Plain English Overview */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-teal-600" />
                  <span>Procedure Overview</span>
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                  {detailModalTreatment.fullOverview}
                </p>
              </div>

              {/* 2. Who Needs It Checklist */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Who Needs This Treatment?</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {detailModalTreatment.whoNeedsIt.map((item, index) => (
                    <div key={index} className="flex items-start gap-2 p-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 flex-shrink-0"></span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Step-by-Step Procedure Timeline */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-teal-600" />
                  <span>Step-by-Step Clinical Procedure</span>
                </h3>
                <div className="space-y-3">
                  {detailModalTreatment.procedureSteps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-teal-50/50 border border-teal-100">
                      <div className="w-8 h-8 rounded-full bg-teal-600 text-white font-black text-xs flex items-center justify-center flex-shrink-0">
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-slate-900 text-sm">{step.step}: {step.title}</h4>
                          <span className="text-[11px] font-semibold text-teal-900 bg-white px-2 py-0.5 rounded border border-teal-200">
                            {step.duration}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. In-Clinic Payment & Transparent Billing Information */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white space-y-2">
                <div className="flex items-center gap-2 text-orange-400 font-bold text-xs uppercase tracking-wider">
                  <CreditCard className="w-4 h-4" />
                  <span>In-Clinic Transparent Billing & Payment</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  All consultation and treatment fees are discussed upfront and payable directly at the clinic reception desk. We accept <strong>Cash, UPI (Google Pay / PhonePe / Paytm), and Debit / Credit Cards</strong>. No advance payment or online fees required when booking.
                </p>
              </div>

              {/* 5. Assigned Specialists Note */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Doctors Available for this Treatment
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DOCTORS.map((doc) => (
                    <div key={doc.id} className="p-3 rounded-xl bg-white border border-slate-200 flex items-center gap-3">
                      <img 
                        src={doc.image} 
                        alt={doc.name} 
                        className="w-10 h-10 rounded-full object-cover border border-slate-300"
                      />
                      <div className="text-xs">
                        <div className="font-bold text-slate-900">{doc.name}</div>
                        <div className="text-[11px] text-orange-700 font-semibold">{doc.degrees}</div>
                        <div className="text-[10px] text-slate-500">{doc.experienceYears}+ Years Clinical Experience</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Bottom CTA */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-600 font-medium">
                Clinic Timings: Mon–Sat 9AM–2PM & 5PM–8PM | Sun 9AM–1PM
              </span>

              <button
                onClick={() => {
                  handleCloseDetail();
                  onOpenBooking({ treatmentId: detailModalTreatment.id });
                }}
                className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition flex items-center gap-1.5"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Appointment</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
