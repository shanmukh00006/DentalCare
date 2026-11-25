import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, Link } from 'react-router-dom';
import { Appointment } from '../types';
import { WatermarkedOPSlip } from '../components/shared/WatermarkedOPSlip';
import { CLINIC_DETAILS } from '../constants/clinic';
import { User, Calendar, Clock, ArrowLeft, LogOut, CheckCircle2, ChevronRight } from 'lucide-react';

export const PatientAppointmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [mobile, setMobile] = useState('');

  useEffect(() => {
    const storedMobile = sessionStorage.getItem('vdc_patient_mobile');
    const storedAppointments = sessionStorage.getItem('vdc_patient_appointments');

    if (!storedMobile || !storedAppointments) {
      navigate('/patient/login');
      return;
    }

    setMobile(storedMobile);
    try {
      const parsed = JSON.parse(storedAppointments);
      setAppointments(parsed);
      if (parsed.length > 0) {
        setSelectedAppointment(parsed[0]);
      }
    } catch {
      navigate('/patient/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem('vdc_patient_mobile');
    sessionStorage.removeItem('vdc_patient_appointments');
    navigate('/');
  };

  return (
    <>
      <Helmet>
        <title>My Consultations — {CLINIC_DETAILS.name}</title>
      </Helmet>

      <div className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-left">
        
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              Verified Patient Session (+91 {mobile})
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F2942] tracking-tight mt-1">
              My Clinical Consultations
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/book-appointment"
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs"
            >
              Book New Appointment
            </Link>

            <button
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5 text-slate-500" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* 2-Column: Left = List of Consultations, Right = Selected Watermarked OP Slip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* List of Consultations */}
          <div className="lg:col-span-4 space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500 block">
              Appointment Records ({appointments.length})
            </span>

            <div className="space-y-2.5">
              {appointments.map((app) => {
                const isSelected = selectedAppointment?.id === app.id;
                return (
                  <div
                    key={app.id}
                    onClick={() => setSelectedAppointment(app)}
                    className={`p-4 rounded-2xl border cursor-pointer transition text-left space-y-2 ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/70 shadow-xs ring-2 ring-teal-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#0F2942]">
                        #{app.op_token}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.2 rounded-full bg-slate-100 text-slate-700">
                        {app.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div>
                      <div className="text-xs font-bold text-slate-800">{app.treatment_name}</div>
                      <div className="text-[11px] text-teal-700 font-medium">{app.doctor_name}</div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                      <span>{app.appointment_date}</span>
                      <span>{app.appointment_time}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Watermarked OP Slip View */}
          <div className="lg:col-span-8">
            {selectedAppointment ? (
              <WatermarkedOPSlip appointment={selectedAppointment} />
            ) : (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-500 text-xs">
                Select an appointment to preview the printable watermarked OP slip.
              </div>
            )}
          </div>

        </div>

      </div>
    </>
  );
};
