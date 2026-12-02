import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  User, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  ChevronRight, 
  ChevronLeft, 
  CreditCard,
  Sparkles,
  Phone,
  Mail,
  Zap,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DOCTORS, TREATMENTS, sanitizeIndianMobileInput } from '../../constants/clinic';
import { Appointment, AvailableSlot, BookingFormData } from '../../types';
import { bookAppointment, fetchAvailableSlots } from '../../services/api';
import { WatermarkedOPSlip } from '../shared/WatermarkedOPSlip';

interface BookingWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTreatmentId?: string;
  initialDoctorId?: string;
  initialDate?: string;
  onAppointmentBooked?: (appointment: Appointment) => void;
  isStandalonePage?: boolean;
}

export const BookingWizardModal: React.FC<BookingWizardModalProps> = ({
  isOpen,
  onClose,
  initialTreatmentId,
  initialDoctorId,
  initialDate,
  onAppointmentBooked,
  isStandalonePage = false,
}) => {
  const [step, setStep] = useState<number>(1);

  // Form State
  const [formData, setFormData] = useState<BookingFormData>({
    patient_name: '',
    mobile: '',
    age: '',
    gender: 'Male',
    email: '',
    doctor_id: initialDoctorId || 'any-available',
    treatment_id: initialTreatmentId || 'consultation',
    appointment_date: initialDate || getNextDateString(0),
    appointment_time: '10:00 AM',
    shift: 'morning',
    is_custom_timing: false,
    custom_time_input: '11:15 AM',
    is_urgent: false,
    chief_complaint: '',
    consent_privacy: true,
  });

  // Dynamic Slots State
  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);

  // Helper to generate date options for next 14 days
  function getNextDateString(offsetDays: number): string {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  const dateOptions = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dayOfWeek = d.getDay();
    const isSunday = dayOfWeek === 0;
    const label = d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    });
    const fullDate = d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    return {
      label,
      fullDate,
      isSunday,
      dayOfWeek,
      badge: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : isSunday ? 'Sun (9AM-1PM)' : '',
    };
  });

  const selectedDateObj = dateOptions.find((d) => d.fullDate === formData.appointment_date) || dateOptions[0];
  const isSunday = selectedDateObj.isSunday;

  // Auto-switch away from evening on Sunday
  useEffect(() => {
    if (isSunday && formData.shift === 'evening') {
      setFormData((prev) => ({ ...prev, shift: 'morning' }));
    }
  }, [isSunday, formData.shift]);

  // Load available slots from server when doctor or date changes
  useEffect(() => {
    if (step === 2 && !formData.is_custom_timing) {
      setLoadingSlots(true);
      fetchAvailableSlots(formData.doctor_id, formData.appointment_date, selectedDateObj.dayOfWeek)
        .then((slots) => {
          setAvailableSlots(slots);
          const firstAvail = slots.find((s) => s.shift === formData.shift && s.available);
          if (firstAvail) {
            setFormData((prev) => ({ ...prev, appointment_time: firstAvail.time }));
          }
        })
        .catch(() => {
          // Fallback slots if network blip
          setAvailableSlots([]);
        })
        .finally(() => setLoadingSlots(false));
    }
  }, [step, formData.doctor_id, formData.appointment_date, formData.shift, formData.is_custom_timing, selectedDateObj.dayOfWeek]);

  // Sync initial selection and reset wizard state whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSubmitError(null);
      setConfirmedAppointment(null);
      setFormData({
        patient_name: '',
        mobile: '',
        age: '',
        gender: 'Male',
        email: '',
        doctor_id: initialDoctorId || 'any-available',
        treatment_id: initialTreatmentId || 'consultation',
        appointment_date: initialDate || getNextDateString(0),
        appointment_time: '10:00 AM',
        shift: 'morning',
        is_custom_timing: false,
        custom_time_input: '11:15 AM',
        is_urgent: false,
        chief_complaint: '',
        consent_privacy: true,
      });
    }
  }, [isOpen, initialDoctorId, initialTreatmentId, initialDate]);

  const handleBookAnother = () => {
    setStep(1);
    setSubmitError(null);
    setConfirmedAppointment(null);
    setFormData((prev) => ({
      ...prev,
      patient_name: '',
      mobile: '',
      age: '',
      gender: 'Male',
      email: '',
      doctor_id: initialDoctorId || 'any-available',
      treatment_id: initialTreatmentId || 'consultation',
      appointment_date: initialDate || getNextDateString(0),
      chief_complaint: '',
      consent_privacy: true,
    }));
  };

  if (!isOpen && !isStandalonePage) return null;

  const handleNext = () => {
    setSubmitError(null);
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    // Validate phone
    const cleanPhone = formData.mobile.replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
      setSubmitError('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    if (!formData.patient_name.trim()) {
      setSubmitError('Please enter the patient full name.');
      return;
    }

    if (!formData.age || Number(formData.age) < 1 || Number(formData.age) > 120) {
      setSubmitError('Please enter a valid age between 1 and 120.');
      return;
    }

    if (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      setSubmitError('Please enter a valid email address to receive your confirmation slip.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await bookAppointment(formData);
      setConfirmedAppointment(response.appointment);
      if (onAppointmentBooked) {
        onAppointmentBooked(response.appointment);
      }

      // Celebrate with confetti
      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // safe fallback
      }
    } catch (err: any) {
      setSubmitError(err?.message || 'Failed to confirm booking. Please try another slot or call reception.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalContent = (
    <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-3xl overflow-hidden my-4 sm:my-6">
      
      {/* Header Strip in Deep Clinical Navy */}
      <div className="bg-[#0F2942] text-white px-6 py-4 flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 font-extrabold text-[10px] tracking-wider uppercase border border-teal-500/30">
            <Sparkles className="w-3 h-3 text-teal-400" />
            VIJAY'S DENTAL CARE • APPOINTMENT DESK
          </span>
          <h2 className="text-xl font-black mt-1 text-white">
            {confirmedAppointment ? 'Consultation Confirmed' : 'Book Your Dental Consultation'}
          </h2>
        </div>

        {!isStandalonePage && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Multi-Step Wizard Progress Bar */}
      {!confirmedAppointment && (
        <div className="px-6 pt-4 pb-2 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span className={step >= 1 ? 'text-teal-700 font-black' : ''}>1. Doctor & Treatment</span>
            <span className={step >= 2 ? 'text-teal-700 font-black' : ''}>2. Date & Time Slot</span>
            <span className={step >= 3 ? 'text-teal-700 font-black' : ''}>3. Patient Details</span>
          </div>
          <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-teal-600 transition-all duration-300 rounded-full"
              style={{ width: `${(step / 3) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Wizard Body */}
      <div className="p-6">
        
        {/* Error Alert */}
        {submitError && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2 animate-in fade-in">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{submitError}</span>
          </div>
        )}

        {/* STEP 1: Select Doctor & Treatment */}
        {step === 1 && !confirmedAppointment && (
          <div className="space-y-6 animate-in fade-in">
            {/* Doctor Selection */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2.5">
                1. Select Consulting Specialist
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Any Available Doctor (Default) */}
                <div
                  onClick={() => setFormData({ ...formData, doctor_id: 'any-available' })}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition text-left flex flex-col justify-between ${
                    formData.doctor_id === 'any-available'
                      ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-7 h-7 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
                      ★
                    </div>
                    {formData.doctor_id === 'any-available' && (
                      <span className="w-4 h-4 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px]">
                        ✓
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-slate-900 leading-tight">
                      Any Available Doctor
                    </h4>
                    <span className="text-[10px] text-teal-700 font-bold block mt-0.5">
                      Fastest Available Slot
                    </span>
                    <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                      Dr. Jaganmohanarao or Dr. Gayathri (both perform all procedures)
                    </p>
                  </div>
                </div>

                {/* Doctor 1: Dr. Jaganmohanarao Velaga */}
                <div
                  onClick={() => setFormData({ ...formData, doctor_id: 'dr-jaganmohanarao' })}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition text-left flex flex-col justify-between ${
                    formData.doctor_id === 'dr-jaganmohanarao'
                      ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-7 h-7 rounded-xl bg-[#0F2942] text-teal-400 flex items-center justify-center font-bold text-xs">
                      JV
                    </div>
                    {formData.doctor_id === 'dr-jaganmohanarao' && (
                      <span className="w-4 h-4 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px]">
                        ✓
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-slate-900 leading-tight">
                      Dr. Jaganmohanarao Velaga
                    </h4>
                    <span className="text-[10px] text-teal-700 font-bold block mt-0.5">
                      MDS (Orthodontics) • 14+ Yrs
                    </span>
                    <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                      Orthodontics, implants, and comprehensive dental surgery
                    </p>
                  </div>
                </div>

                {/* Doctor 2: Dr. Kilaru Gayathri */}
                <div
                  onClick={() => setFormData({ ...formData, doctor_id: 'dr-kilaru-gayathri' })}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition text-left flex flex-col justify-between ${
                    formData.doctor_id === 'dr-kilaru-gayathri'
                      ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-7 h-7 rounded-xl bg-[#0F2942] text-teal-400 flex items-center justify-center font-bold text-xs">
                      KG
                    </div>
                    {formData.doctor_id === 'dr-kilaru-gayathri' && (
                      <span className="w-4 h-4 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px]">
                        ✓
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-slate-900 leading-tight">
                      Dr. Kilaru Gayathri
                    </h4>
                    <span className="text-[10px] text-teal-700 font-bold block mt-0.5">
                      BDS (Dental Surgeon) • 9+ Yrs
                    </span>
                    <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                      Root canals, crowns, bridges, and family dentistry
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Treatment Selection (General Consultation highlighted as Default) */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  2. Select Treatment or Consultation (Default: General Consultation)
                </label>
                <span className="text-[11px] text-teal-700 font-bold">
                  ₹0 Advance Required
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TREATMENTS.map((tr) => {
                  const isSelected = formData.treatment_id === tr.id;
                  return (
                    <div
                      key={tr.id}
                      onClick={() => setFormData({ ...formData, treatment_id: tr.id })}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition text-left ${
                        isSelected
                          ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-teal-600' : 'bg-slate-400'}`}></span>
                          <strong className="text-xs text-slate-900 font-bold">{tr.name}</strong>
                        </div>
                        {tr.isDefault && (
                          <span className="text-[9px] px-1.5 py-0.5 bg-teal-200 text-teal-900 rounded font-black uppercase">
                            Recommended
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 leading-snug pl-4">
                        {tr.shortDesc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition flex items-center gap-1.5"
              >
                <span>Continue to Date & Time</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Date & Slot Selection */}
        {step === 2 && !confirmedAppointment && (
          <div className="space-y-6 animate-in fade-in">
            {/* Date Carousel Grid */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                1. Select Consultation Date
              </label>

              <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
                {dateOptions.map((d) => {
                  const isSelected = formData.appointment_date === d.fullDate;
                  return (
                    <button
                      key={d.fullDate}
                      type="button"
                      onClick={() => setFormData({ ...formData, appointment_date: d.fullDate })}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center justify-center text-center ${
                        isSelected
                          ? 'bg-[#0F2942] text-white border-[#0F2942] shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="text-[11px] font-semibold">{d.label.split(' ')[0]}</span>
                      <span className="text-xs font-black">{d.label.split(' ')[1] || ''}</span>
                      {d.badge && (
                        <span className={`text-[8.5px] px-1 py-0.2 rounded mt-1 font-bold ${
                          isSelected ? 'bg-teal-500 text-white' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {d.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shift Picker */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  2. Choose Clinic Shift
                </label>
                <span className="text-[11px] text-teal-800 font-bold bg-teal-50 px-2.5 py-0.5 rounded border border-teal-200">
                  {isSunday ? 'Sunday Morning Only (9 AM – 1 PM)' : 'Mon – Sat: 9 AM–2 PM & 5 PM–8 PM'}
                </span>
              </div>

              <div className="flex gap-2.5 mb-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, shift: 'morning' })}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5 ${
                    formData.shift === 'morning'
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>Morning Shift (09:00 AM – 02:00 PM)</span>
                </button>

                <button
                  type="button"
                  disabled={isSunday}
                  onClick={() => setFormData({ ...formData, shift: 'evening' })}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5 ${
                    isSunday
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed line-through'
                      : formData.shift === 'evening'
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>Evening Shift (05:00 PM – 08:00 PM)</span>
                </button>
              </div>

              {/* Time Slots Grid */}
              {!formData.is_custom_timing ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-500">Available Time Slots (30-min intervals)</span>
                    {loadingSlots && <span className="text-[10px] text-teal-600 font-bold">Checking availability...</span>}
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {availableSlots.filter((s) => s.shift === formData.shift).map((s) => {
                      const isSelected = formData.appointment_time === s.time;
                      return (
                        <button
                          key={s.time}
                          type="button"
                          disabled={!s.available}
                          onClick={() => setFormData({ ...formData, appointment_time: s.time })}
                          className={`py-2 px-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                            isSelected
                              ? 'bg-teal-600 text-white shadow-xs'
                              : s.available
                                ? 'bg-white border border-slate-200 hover:border-teal-400 text-slate-800'
                                : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed line-through'
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          <span>{s.time}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Custom Time Input Form */
                <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-3">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                    <Zap className="w-4 h-4 text-amber-600" />
                    <span>Request Custom or Priority Slot</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    If standard slots don't fit your work hours or you require an urgent appointment, enter your preferred time. It will be queued directly for specialist review.
                  </p>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Preferred Consultation Time
                    </label>
                    <input
                      type="text"
                      value={formData.custom_time_input}
                      onChange={(e) => setFormData({ ...formData, custom_time_input: e.target.value })}
                      placeholder="e.g. 11:15 AM or 06:45 PM"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>
                </div>
              )}

              {/* Custom Time Toggle */}
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, is_custom_timing: !formData.is_custom_timing })}
                  className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1.5 transition"
                >
                  <span>{formData.is_custom_timing ? '← Back to Standard Slots Grid' : 'Need an Urgent or Custom Time Slot?'}</span>
                </button>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition flex items-center gap-1.5"
              >
                <span>Continue to Patient Details</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Patient Information Form */}
        {step === 3 && !confirmedAppointment && (
          <form onSubmit={handleSubmit} className="space-y-4 animate-in fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              {/* Full Name */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                  Patient Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Suresh Kumar"
                  value={formData.patient_name}
                  onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white"
                />
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                  10-Digit Mobile Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 font-bold text-xs">
                    +91
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[6-9][0-9]{9}"
                    autoComplete="tel-national"
                    required
                    maxLength={10}
                    placeholder="9876543210"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: sanitizeIndianMobileInput(e.target.value) })}
                    className="w-full pl-11 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white tracking-wide"
                  />
                </div>
              </div>

              {/* Age & Gender */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                    Age <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={120}
                    placeholder="e.g. 35"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value === '' ? '' : Number(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                    Gender
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Email Address (Required for Confirmation & OP Slip) */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                  Email Address <span className="text-rose-500">*</span> <span className="text-slate-400 font-normal">(Required to receive digital OP slip & confirmation)</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="patient@gmail.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white"
                />
              </div>

              {/* Chief Complaint / Notes */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                  Chief Complaint / Dental Symptoms <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Describe your tooth pain, sensitivity, alignment concern, or checkup requirement..."
                  value={formData.chief_complaint}
                  onChange={(e) => setFormData({ ...formData, chief_complaint: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white resize-none"
                />
              </div>

            </div>

            {/* In-Clinic Payment Clarity Banner */}
            <div className="p-3 rounded-2xl bg-teal-50 border border-teal-200 text-teal-950 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-teal-700 shrink-0" />
                <span>
                  <strong>₹0 Online Advance:</strong> Pay directly at reception via Cash, UPI, or Card.
                </span>
              </div>
              <span className="text-[10px] font-black uppercase text-teal-800 bg-teal-200/80 px-2 py-0.5 rounded">
                Transparent
              </span>
            </div>

            {/* Privacy Consent Checkbox */}
            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="consent_privacy"
                required
                checked={formData.consent_privacy}
                onChange={(e) => setFormData({ ...formData, consent_privacy: e.target.checked })}
                className="mt-0.5 rounded text-teal-600 focus:ring-teal-500"
              />
              <label htmlFor="consent_privacy" className="text-[11px] text-slate-600 leading-tight">
                I agree to the clinic's privacy policy and consent to receiving appointment alerts on the provided mobile number.
              </label>
            </div>

            <div className="flex justify-between pt-3">
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-6 py-2.5 rounded-xl font-extrabold text-xs text-white shadow-md transition flex items-center gap-1.5 ${
                  isSubmitting
                    ? 'bg-slate-400 cursor-not-allowed'
                    : 'bg-teal-600 hover:bg-teal-700 shadow-teal-600/20 active:scale-95'
                }`}
              >
                {isSubmitting ? (
                  <span>Reserving Slot & Notifying Clinic...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm & Generate OP Slip</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* STEP 4: Confirmation Screen with Watermarked OP Slip */}
        {confirmedAppointment && (
          <div className="space-y-4 animate-in zoom-in-95 duration-200">
            <WatermarkedOPSlip 
              appointment={confirmedAppointment} 
              onClose={onClose} 
            />

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleBookAnother}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-teal-600 text-teal-700 hover:bg-teal-50 text-xs font-extrabold transition"
              >
                + Book Another Appointment
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
              >
                Done & Return to Website
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );

  if (isStandalonePage) {
    return (
      <div className="w-full flex justify-center py-4">
        {modalContent}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      {modalContent}
    </div>
  );
};
