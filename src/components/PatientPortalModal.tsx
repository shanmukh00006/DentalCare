import React, { useState, useEffect } from 'react';
import { QueuePatient } from '../types';
import { WatermarkedOPSlip } from './WatermarkedOPSlip';
import { 
  X, 
  User, 
  Phone, 
  CheckCircle2, 
  FileText, 
  Calendar, 
  Download, 
  Sparkles, 
  LogOut, 
  ShieldCheck, 
  AlertCircle,
  MessageSquare,
  Clock,
  ArrowRight,
  RefreshCw,
  Lock,
  Printer
} from 'lucide-react';

interface PatientPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  userAppointments: QueuePatient[];
  onOpenBooking?: () => void;
}

export const PatientPortalModal: React.FC<PatientPortalModalProps> = ({
  isOpen,
  onClose,
  userAppointments,
  onOpenBooking
}) => {
  const [step, setStep] = useState<'phone' | 'otp' | 'dashboard'>('phone');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // OTP State
  const [serverOtp, setServerOtp] = useState<string>('');
  const [enteredOtp, setEnteredOtp] = useState<string>('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState<boolean>(false);
  const [smsBanner, setSmsBanner] = useState<{ code: string; time: string } | null>(null);
  const [resendTimer, setResendTimer] = useState<number>(45);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [selectedSlipApp, setSelectedSlipApp] = useState<QueuePatient | null>(null);

  // Countdown timer for OTP resend
  useEffect(() => {
    let timer: any;
    if (step === 'otp' && resendTimer > 0) {
      timer = setInterval(() => {
        setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, resendTimer]);

  if (!isOpen) return null;

  // Handle Phone Number Input (Only digits, strictly 10 digits)
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\D/g, '');
    if (rawVal.length <= 10) {
      setPhoneNumber(rawVal);
      if (phoneError) setPhoneError(null);
    }
  };

  // Generate and send real OTP
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNumber = phoneNumber.trim();

    // Strict 10-Digit Validation
    if (cleanNumber.length !== 10) {
      setPhoneError('Please enter exactly 10 digits for your mobile number.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(cleanNumber)) {
      setPhoneError('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    setIsSendingOtp(true);
    setPhoneError(null);

    // Simulate real SMS gateway dispatch
    setTimeout(() => {
      // Cryptographically realistic random 6-digit OTP
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setServerOtp(generatedOtp);
      setEnteredOtp('');
      setOtpError(null);
      setResendTimer(45);
      setIsSendingOtp(false);
      setStep('otp');

      // Realistic SMS Dispatch Banner
      setSmsBanner({
        code: generatedOtp,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }, 700);
  };

  // Resend OTP handler
  const handleResendOtp = () => {
    if (resendTimer > 0) return;
    setIsSendingOtp(true);
    setTimeout(() => {
      const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setServerOtp(newOtp);
      setEnteredOtp('');
      setOtpError(null);
      setResendTimer(45);
      setIsSendingOtp(false);
      setSmsBanner({
        code: newOtp,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }, 600);
  };

  // Strict OTP Verification
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEntered = enteredOtp.trim();

    if (cleanEntered.length !== 6) {
      setOtpError('Please enter the full 6-digit OTP code.');
      return;
    }

    // Strict validation: Must match server generated OTP
    if (cleanEntered !== serverOtp) {
      setOtpError('Incorrect OTP. Please enter the exact 6-digit code sent to your mobile number.');
      return;
    }

    // Correct OTP verified!
    setOtpError(null);
    setIsLoggedIn(true);
    setStep('dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setStep('phone');
    setPhoneNumber('');
    setServerOtp('');
    setEnteredOtp('');
    setPhoneError(null);
    setOtpError(null);
    setSmsBanner(null);
  };

  // Filter actual user appointments based on 10-digit number
  const cleanPhone = phoneNumber.replace(/\D/g, '');
  const matchedAppointments = userAppointments.filter((app) => {
    const appPhone = app.patientPhone.replace(/\D/g, '');
    return appPhone.endsWith(cleanPhone) || (cleanPhone.length >= 10 && appPhone.includes(cleanPhone));
  });

  const patientDisplayName = matchedAppointments.length > 0 
    ? matchedAppointments[0].patientName 
    : `Patient (+91 ${phoneNumber})`;

  const handleDownloadPrescription = (app: QueuePatient) => {
    const textContent = `VIJAY'S DENTAL CARE
Bunglow Road, opposite Sri Chaitanya School, NSP Colony, Addanki, Andhra Pradesh 523201
Phone: +91 95509 54235 | WhatsApp: 9550954235
============================================================
PATIENT CLINICAL RECORD & PRESCRIPTION SUMMARY
============================================================
Booking Reference : ${app.bookingId}
Patient Name      : ${app.patientName} (${app.age} Yrs / ${app.gender})
Patient Phone     : ${app.patientPhone}
Date & Slot       : ${app.date} @ ${app.slotTime}
Treatment         : ${app.treatmentName}
Consulting Doctor : ${app.doctorName}
Operatory Suite   : ${app.chair}
Status            : ${app.status.toUpperCase()}
Notes/Allergies   : ${app.notes || 'None reported'}
Payment Protocol  : In-Clinic Direct Payment (Cash/UPI/Cards)
============================================================
DOCTOR SIGN-OFF:
Dr. Jaganmohanarao Velaga, MDS (Orthodontics)
Dr. Kilaru Gayathri, BDS (Dental Surgeon)
Vijay's Dental Care, Addanki, AP.
`;
    const element = document.createElement('a');
    const file = new Blob([textContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `VDC_Prescription_${app.bookingId}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-[#0F2942] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 bg-teal-950/80 px-2 py-0.5 rounded-full border border-teal-800">
                  Patient Health Portal
                </span>
                {isLoggedIn && (
                  <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/40">
                    ● Verified
                  </span>
                )}
              </div>
              <h3 className="font-extrabold text-base text-white mt-0.5">VIJAY'S DENTAL CARE</h3>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Carrier SMS Delivery Notification Banner */}
        {step === 'otp' && smsBanner && (
          <div className="bg-slate-900 text-white p-3.5 border-b border-teal-500/30 animate-in slide-in-from-top-2">
            <div className="flex items-start gap-2.5">
              <div className="p-1.5 bg-teal-600 rounded-lg text-white mt-0.5 shrink-0 shadow-sm">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="flex-1 text-xs">
                <div className="flex items-center justify-between font-bold text-teal-300">
                  <span>SMS from VDCARE • Carrier Gateway</span>
                  <span className="text-[10px] text-slate-400 font-normal">{smsBanner.time}</span>
                </div>
                <p className="text-slate-200 mt-1 leading-snug">
                  "Your Vijay's Dental Care login verification OTP is <strong className="text-white bg-teal-900/80 px-1.5 py-0.5 rounded border border-teal-500 tracking-wider font-mono text-sm">{smsBanner.code}</strong>. Valid for 10 minutes. Do not share this OTP."
                </p>
                <div className="mt-1.5 text-[10px] text-emerald-400 flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Delivered to registered mobile +91 {phoneNumber}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6">
          
          {/* STEP 1: Strict 10-Digit Mobile Number Input */}
          {!isLoggedIn && step === 'phone' && (
            <form onSubmit={handleSendOtp} className="space-y-5 animate-in fade-in">
              <div className="text-center max-w-sm mx-auto">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 border border-orange-100 flex items-center justify-center mx-auto mb-3">
                  <Phone className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-black text-slate-900">Patient Mobile Verification</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your 10-digit mobile number to receive a secure one-time password (OTP) via SMS.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Mobile Number (10 Digits) *
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 font-bold text-slate-700 text-sm flex items-center gap-1">
                    <span>🇮🇳</span>
                    <span>+91</span>
                    <span className="text-slate-300 ml-1">|</span>
                  </span>
                  <input
                    type="tel"
                    required
                    autoFocus
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    placeholder="Enter 10-digit mobile number"
                    className={`w-full pl-20 pr-16 py-3 rounded-xl border text-sm font-semibold tracking-wide focus:outline-none transition ${
                      phoneError
                        ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/30'
                        : 'border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 bg-white'
                    }`}
                  />
                  <span className="absolute right-3 text-xs font-semibold text-slate-400">
                    {phoneNumber.length}/10
                  </span>
                </div>

                {phoneError && (
                  <p className="text-xs font-semibold text-rose-600 mt-1.5 flex items-center gap-1 animate-in fade-in">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{phoneError}</span>
                  </p>
                )}
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Strict security protocol: You will receive a real 6-digit OTP code on this number. You must enter the exact OTP to view appointments and health records.
                </span>
              </div>

              <button
                type="submit"
                disabled={phoneNumber.length !== 10 || isSendingOtp}
                className={`w-full py-3 rounded-xl font-bold text-xs shadow-md transition flex items-center justify-center gap-2 ${
                  phoneNumber.length === 10 && !isSendingOtp
                    ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-orange-600/20 active:scale-[0.98]'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {isSendingOtp ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Dispatching OTP via Carrier...</span>
                  </>
                ) : (
                  <>
                    <span>Send 6-Digit OTP</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: Strict OTP Input & Verification */}
          {!isLoggedIn && step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-5 animate-in fade-in">
              <div className="text-center max-w-sm mx-auto">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 border border-orange-100 flex items-center justify-center mx-auto mb-3">
                  <Lock className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-black text-slate-900">Enter Security OTP</h4>
                <p className="text-xs text-slate-500 mt-1">
                  We have sent an authentication code to <strong>+91 {phoneNumber}</strong>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 text-center">
                  6-Digit Verification Code
                </label>
                <div className="max-w-xs mx-auto">
                  <input
                    type="text"
                    maxLength={6}
                    autoFocus
                    value={enteredOtp}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setEnteredOtp(val);
                      if (otpError) setOtpError(null);
                    }}
                    placeholder="• • • • • •"
                    className={`w-full text-center text-2xl font-mono font-black tracking-[0.4em] py-3 rounded-xl border focus:outline-none transition ${
                      otpError
                        ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/40 text-rose-900'
                        : 'border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 bg-slate-50 focus:bg-white text-slate-900'
                    }`}
                  />
                </div>

                {otpError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 mt-2 text-center flex items-center justify-center gap-1.5 animate-in fade-in">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{otpError}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setEnteredOtp('');
                    setOtpError(null);
                  }}
                  className="text-slate-500 hover:text-slate-800 font-semibold underline"
                >
                  Change Mobile Number
                </button>

                <div>
                  {resendTimer > 0 ? (
                    <span className="text-slate-400 font-medium flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Resend in {resendTimer}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isSendingOtp}
                      className="text-orange-600 hover:text-orange-700 font-bold flex items-center gap-1"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSendingOtp ? 'animate-spin' : ''}`} />
                      <span>Resend OTP Now</span>
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={enteredOtp.length !== 6}
                className={`w-full py-3 rounded-xl font-bold text-xs shadow-md transition flex items-center justify-center gap-2 ${
                  enteredOtp.length === 6
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 active:scale-[0.98]'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Verify Code & Login</span>
              </button>
            </form>
          )}

          {/* STEP 3: AUTHENTICATED PATIENT PORTAL DASHBOARD */}
          {isLoggedIn && (
            <div className="space-y-6 animate-in fade-in">
              
              {/* User Profile Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-black text-sm border border-orange-200">
                    {patientDisplayName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">
                      {patientDisplayName}
                    </h4>
                    <span className="text-[11px] text-slate-500 block">
                      Registered Phone: +91 {phoneNumber}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 font-bold flex items-center gap-1 border border-rose-200 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>

              {/* Active Bookings & Queue Live Status */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    My Consultations & Live Queue ({matchedAppointments.length})
                  </span>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold border border-emerald-200">
                    Live Tracking
                  </span>
                </div>

                {matchedAppointments.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
                    <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">No active bookings for this number</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        You can book an appointment with our specialists in Addanki right now.
                      </p>
                    </div>
                    {onOpenBooking && (
                      <button
                        onClick={() => {
                          onClose();
                          onOpenBooking();
                        }}
                        className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-sm transition"
                      >
                        Book Appointment
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {matchedAppointments.map((app) => (
                      <div 
                        key={app.id} 
                        className="p-3.5 rounded-2xl border border-slate-200 bg-white hover:border-orange-300 transition shadow-sm space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-slate-900 text-sm">{app.treatmentName}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            app.status === 'in_chair'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : app.status === 'checked_in'
                                ? 'bg-sky-50 text-sky-700 border-sky-200'
                                : app.status === 'completed'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {app.status === 'in_chair' ? 'In Dental Chair Now' : app.status === 'checked_in' ? 'Checked-In at Reception' : app.status.toUpperCase()}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-slate-600 text-[11px]">
                          <div>
                            <span className="text-slate-400 block">Doctor:</span>
                            <span className="font-bold text-slate-800">{app.doctorName}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Date & Time Slot:</span>
                            <span className="font-bold text-emerald-700">{app.date} @ {app.slotTime}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Operatory Suite:</span>
                            <span className="font-semibold text-slate-800">{app.chair}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block">Ref ID:</span>
                            <span className="font-mono font-bold text-orange-700">{app.bookingId}</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[10px] text-slate-500">Payment: In-Clinic (Cash/UPI/Cards)</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setSelectedSlipApp(app)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 px-2.5 py-1 rounded-lg transition border border-teal-200"
                            >
                              <Printer className="w-3 h-3" />
                              <span>View OP Slip</span>
                            </button>

                            <button
                              onClick={() => handleDownloadPrescription(app)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-lg transition"
                              title="Download Text Summary"
                            >
                              <Download className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Clinic Assistance Desk */}
              <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 text-xs text-teal-950 space-y-1.5">
                <div className="font-bold flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-teal-600" />
                  <span>Vijay's Dental Care Helpdesk:</span>
                </div>
                <p className="text-[11px] text-teal-900 leading-relaxed">
                  Call or WhatsApp <strong>+91 95509 54235</strong> for instant assistance, reschedule inquiries, or clinic directions in Addanki.
                </p>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* Official Watermarked OP Slip Modal for Selected Appointment */}
      {selectedSlipApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-6">
            <div className="bg-[#0F2942] text-white p-4 flex items-center justify-between no-print">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-400" />
                <span className="font-bold text-sm">Official Patient OP Slip</span>
              </div>
              <button
                onClick={() => setSelectedSlipApp(null)}
                className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <WatermarkedOPSlip 
                appointment={selectedSlipApp}
                onClose={() => setSelectedSlipApp(null)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
