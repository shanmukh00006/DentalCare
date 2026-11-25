import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, Link } from 'react-router-dom';
import { User, Phone, Lock, ArrowLeft, ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';
import { fetchVerificationStatus, fetchPatientAppointments } from '../services/api';
import { CLINIC_DETAILS } from '../constants/clinic';

export const PatientLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [opToken, setOpToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verificationInfo, setVerificationInfo] = useState<{
    smsAvailable: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    fetchVerificationStatus()
      .then((info) => setVerificationInfo(info))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanMobile = mobile.replace(/\D/g, '').slice(-10);
    if (cleanMobile.length !== 10 || !/^[6-9]/.test(cleanMobile)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsLoading(true);
    try {
      const appointments = await fetchPatientAppointments(cleanMobile, opToken.trim() || undefined);
      if (appointments.length === 0) {
        setErrorMsg('No appointment records found for this mobile number or OP token.');
        setIsLoading(false);
        return;
      }

      // Store in session storage for patient view
      sessionStorage.setItem('vdc_patient_mobile', cleanMobile);
      sessionStorage.setItem('vdc_patient_appointments', JSON.stringify(appointments));
      navigate('/patient/appointments');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to verify patient identity. Please check your token and phone number.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Patient Portal Login — {CLINIC_DETAILS.name}</title>
      </Helmet>

      <div className="py-16 max-w-md mx-auto px-4 text-left">
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-teal-700 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Public Website</span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#0F2942] text-teal-300 flex items-center justify-center mx-auto shadow-md">
              <User className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-[#0F2942] tracking-tight">
              Patient Health Portal
            </h1>
            <p className="text-xs text-slate-500">
              Access your appointment confirmations, active tokens, and printable OP slips.
            </p>
          </div>

          {/* SMS Status Banner */}
          {verificationInfo && !verificationInfo.smsAvailable && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-snug">
              <strong>Verified Access:</strong> Mobile SMS gateway is not configured. Instant verified access is provided via your <strong>10-digit Mobile Number</strong> and optional <strong>OP Token</strong>.
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                10-Digit Mobile Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-xs">
                  +91
                </div>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="9876543210"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full pl-11 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                OP Token Number <span className="text-slate-400 font-normal">(Optional, for exact slip)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. VDC-2026-104"
                value={opToken}
                onChange={(e) => setOpToken(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-slate-50 focus:bg-white uppercase"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-xl font-black text-xs text-white shadow-md transition ${
                isLoading
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-teal-600 hover:bg-teal-700 active:scale-95'
              }`}
            >
              {isLoading ? 'Verifying Credentials...' : 'Access My Consultations'}
            </button>
          </form>

          <div className="text-center pt-2">
            <span className="text-[11px] text-slate-500 block">
              Haven't booked an appointment yet?
            </span>
            <Link
              to="/book-appointment"
              className="text-xs font-bold text-teal-700 hover:text-teal-900 underline mt-1 inline-block"
            >
              Book an Appointment Desk (₹0 Advance)
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
