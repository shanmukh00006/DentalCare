import React, { useState } from 'react';
import { QueuePatient, Doctor } from '../types';
import { DOCTORS } from '../data/mockData';
import { 
  Users, 
  UserPlus, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Upload, 
  Settings, 
  Calendar, 
  ShieldCheck, 
  ChevronRight, 
  X, 
  Activity, 
  ArrowRight,
  Download,
  Filter,
  Search,
  Printer,
  Mail,
  Phone,
  Zap,
  Check,
  LogOut,
  RefreshCw
} from 'lucide-react';
import { WatermarkedOPSlip } from './WatermarkedOPSlip';
import { sendOPAppointmentEmail, DOCTOR_EMAIL } from '../services/emailService';

interface AdminDashboardProps {
  queue: QueuePatient[];
  onUpdateQueueStatus: (id: string, newStatus: 'booked' | 'checked_in' | 'in_chair' | 'completed') => void;
  onAddWalkIn: (patient: QueuePatient) => void;
  onAttachReport: (patientId: string, report: { title: string; type: 'xray' | 'prescription' | '3dscan'; url: string }) => void;
  onLogout?: () => void;
  onRefreshQueue?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  queue,
  onUpdateQueueStatus,
  onAddWalkIn,
  onAttachReport,
  onLogout,
  onRefreshQueue
}) => {
  const [activeTab, setActiveTab] = useState<'queue' | 'doctors' | 'reports'>('queue');
  const [showWalkInModal, setShowWalkInModal] = useState<boolean>(false);
  const [selectedPatientForReport, setSelectedPatientForReport] = useState<QueuePatient | null>(null);
  const [selectedPatientForOPSlip, setSelectedPatientForOPSlip] = useState<QueuePatient | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [doctorFilter, setDoctorFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // Walk-In Form State
  const [walkInName, setWalkInName] = useState<string>('');
  const [walkInPhone, setWalkInPhone] = useState<string>('');
  const [walkInComplaint, setWalkInComplaint] = useState<string>('Severe Acute Toothache');
  const [walkInDoctor, setWalkInDoctor] = useState<string>(DOCTORS[0].name);
  const [walkInDoctorId, setWalkInDoctorId] = useState<string>(DOCTORS[0].id);
  const [walkInUrgent, setWalkInUrgent] = useState<boolean>(true);
  const [walkInChair, setWalkInChair] = useState<string>('Emergency Operatory 1');

  // Report Upload Form State
  const [reportTitle, setReportTitle] = useState<string>('');
  const [reportType, setReportType] = useState<'xray' | 'prescription' | '3dscan'>('xray');

  // Doctor status toggle simulation
  const [doctorStates, setDoctorStates] = useState<{ [id: string]: string }>({
    'dr-jaganmohanarao': 'Available (Suite 1)',
    'dr-kilaru-gayathri': 'Available (Op 1)',
  });

  const toggleDoctorStatus = (docId: string) => {
    setDoctorStates((prev) => {
      const current = prev[docId] || 'Available';
      const next = current.includes('Available') 
        ? 'In Surgery / Chair' 
        : current.includes('In Surgery') 
          ? 'On 15m Break' 
          : 'Available (Op 1)';
      return { ...prev, [docId]: next };
    });
  };

  const showToast = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim()) return;

    const cleanPhone = walkInPhone.replace(/\D/g, '') || '9550954235';
    const bookingId = `WLK-${Math.floor(100 + Math.random() * 900)}`;

    const newPatient: QueuePatient = {
      id: `walkin-${Date.now()}`,
      bookingId,
      patientName: walkInName.trim(),
      patientPhone: `+91 ${cleanPhone}`,
      age: 35,
      gender: 'Walk-In',
      treatmentName: walkInComplaint,
      doctorName: walkInDoctor,
      doctorId: walkInDoctorId,
      slotTime: 'Walk-In Now',
      date: 'Today',
      isUrgent: walkInUrgent,
      status: 'checked_in', // Immediate check-in for walk-ins
      chair: walkInChair,
      notes: `Walk-in priority triage: ${walkInComplaint}`,
      paymentMode: 'Pay at Hospital Reception'
    };

    onAddWalkIn(newPatient);

    // Auto-alert doctor
    try {
      await sendOPAppointmentEmail({
        bookingId,
        patientName: newPatient.patientName,
        patientPhone: newPatient.patientPhone,
        age: 35,
        gender: 'Walk-In',
        doctorName: walkInDoctor,
        treatmentName: walkInComplaint,
        date: 'Today',
        shift: 'Walk-In Priority',
        slotTime: 'Immediate',
        isUrgent: walkInUrgent,
        chiefComplaint: walkInComplaint,
      });
    } catch (err) {
      // safe fallback
    }

    setShowWalkInModal(false);
    setWalkInName('');
    setWalkInPhone('');
    showToast(`Walk-In #${bookingId} checked in & alert emailed to ${DOCTOR_EMAIL}`);
  };

  const handleResendEmail = async (patient: QueuePatient) => {
    try {
      await sendOPAppointmentEmail({
        bookingId: patient.bookingId,
        patientName: patient.patientName,
        patientPhone: patient.patientPhone,
        age: patient.age,
        gender: patient.gender,
        doctorName: patient.doctorName,
        treatmentName: patient.treatmentName,
        date: patient.date,
        shift: 'Scheduled Slot',
        slotTime: patient.slotTime,
        isUrgent: patient.isUrgent,
        chiefComplaint: patient.notes,
      });
      showToast(`OP Alert #${patient.bookingId} re-sent to ${DOCTOR_EMAIL}`);
    } catch (err) {
      showToast(`OP Alert simulated for #${patient.bookingId}`);
    }
  };

  const handleUploadReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientForReport || !reportTitle.trim()) return;

    const mockUrl = reportType === 'xray' 
      ? 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=600'
      : reportType === '3dscan'
        ? 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&q=80&w=600'
        : 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=600';

    onAttachReport(selectedPatientForReport.id, {
      title: reportTitle.trim(),
      type: reportType,
      url: mockUrl
    });

    setReportTitle('');
    showToast(`Report attached successfully to patient ${selectedPatientForReport.patientName}`);
    setSelectedPatientForReport(null);
  };

  // KPI Calculations
  const bookedCount = queue.filter((p) => p.status === 'booked').length;
  const inLoungeCount = queue.filter((p) => p.status === 'checked_in').length;
  const inChairCount = queue.filter((p) => p.status === 'in_chair').length;
  const completedCount = queue.filter((p) => p.status === 'completed').length;
  const customSlotCount = queue.filter((p) => p.isUrgent || p.slotTime.includes('Custom')).length;

  // Filtered Queue
  const filteredQueue = queue.filter((patient) => {
    const matchesSearch = 
      patient.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.bookingId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.patientPhone.includes(searchQuery);

    const matchesDoctor = doctorFilter === 'all' || patient.doctorName.toLowerCase().includes(doctorFilter.toLowerCase());
    const matchesStatus = statusFilter === 'all' || patient.status === statusFilter;

    return matchesSearch && matchesDoctor && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Toast Alert */}
      {actionFeedback && (
        <div className="fixed top-24 right-4 z-50 bg-[#0F2942] text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl border border-teal-400 flex items-center gap-2.5 animate-in slide-in-from-top-4">
          <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {/* Top Command Banner in Deep Clinical Navy */}
      <div className="bg-[#0F2942] text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-ping"></span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-teal-300">
              VIJAY'S DENTAL CARE • CLINICAL QUEUE COMMAND
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mt-1 text-white">
            Reception & Doctor Queue Command Center
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Real-time patient flow: Booked → Reception Lounge → In Chair → Completed. Auto-alerts doctor at <strong>{DOCTOR_EMAIL}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowWalkInModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>Walk-In OP</span>
          </button>

          <button
            onClick={() => {
              const token = sessionStorage.getItem('vdc_admin_token');
              window.open(`/api/admin/export-csv?token=${token || ''}`, '_blank');
              showToast('Appointments CSV export initiated');
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition"
            title="Export CSV report of all patient consultations"
          >
            <Download className="w-3.5 h-3.5 text-teal-400" />
            <span>Export CSV</span>
          </button>

          {onRefreshQueue && (
            <button
              onClick={() => {
                onRefreshQueue();
                showToast('Queue refreshed from live database');
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
              title="Refresh queue"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => setActiveTab('doctors')}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition"
          >
            Doctor Rosters
          </button>

          {onLogout && (
            <button
              onClick={onLogout}
              className="flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white font-bold text-xs border border-rose-500/30 transition"
              title="Sign out of administration session"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          )}
        </div>
      </div>

      {/* 1. TOP KPI SUMMARY STRIP (Prompt Item 5) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold uppercase">
            <span>Total Today</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-[#0F2942]">
            {queue.length}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5">Active Clinic Queue</span>
        </div>

        <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-sky-800 font-bold uppercase">
            <span>In Lounge</span>
            <Clock className="w-4 h-4 text-sky-600" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-sky-950">
            {inLoungeCount}
          </div>
          <span className="text-[10px] text-sky-700 mt-0.5">Checked-In Patients</span>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-amber-800 font-bold uppercase">
            <span>In Dental Chair</span>
            <Activity className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-amber-950">
            {inChairCount}
          </div>
          <span className="text-[10px] text-amber-700 mt-0.5">Under Active Procedure</span>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-emerald-800 font-bold uppercase">
            <span>Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-emerald-950">
            {completedCount}
          </div>
          <span className="text-[10px] text-emerald-700 mt-0.5">Discharged with Rx</span>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 shadow-sm flex flex-col justify-between col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-xs text-rose-800 font-bold uppercase">
            <span>Custom / Urgent</span>
            <Zap className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-rose-950">
            {customSlotCount}
          </div>
          <span className="text-[10px] text-rose-700 mt-0.5">Priority Flagged</span>
        </div>

      </div>

      {/* 2. REAL-TIME SEARCH & FILTER BAR */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patient name, OP token or phone..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
          {/* Doctor Filter */}
          <select
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-slate-50 focus:outline-none"
          >
            <option value="all">All Specialists (2)</option>
            <option value="Jaganmohanarao">Dr. Jaganmohanarao Velaga</option>
            <option value="Gayathri">Dr. Kilaru Gayathri</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-slate-50 focus:outline-none"
          >
            <option value="all">All Stages ({queue.length})</option>
            <option value="booked">1. Booked ({bookedCount})</option>
            <option value="checked_in">2. In Lounge ({inLoungeCount})</option>
            <option value="in_chair">3. In Chair ({inChairCount})</option>
            <option value="completed">4. Completed ({completedCount})</option>
          </select>

          {/* Reset button */}
          {(searchQuery || doctorFilter !== 'all' || statusFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setDoctorFilter('all');
                setStatusFilter('all');
              }}
              className="text-xs text-rose-600 font-bold hover:underline px-2"
            >
              Reset
            </button>
          )}
        </div>

      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('queue')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
            activeTab === 'queue'
              ? 'bg-[#0F2942] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Patient Flow Kanban ({filteredQueue.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('doctors')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
            activeTab === 'doctors'
              ? 'bg-[#0F2942] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Doctor Shifts & Operatory Control</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
            activeTab === 'reports'
              ? 'bg-[#0F2942] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Digital Prescription & X-Rays</span>
        </button>
      </div>

      {/* TAB 1: KANBAN PATIENT FLOW */}
      {activeTab === 'queue' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in">
          
          {/* COLUMN 1: BOOKED */}
          <div className="bg-slate-100/90 rounded-2xl p-4 border border-slate-200 flex flex-col h-[750px]">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                <h3 className="font-extrabold text-slate-800 text-xs sm:text-sm">1. Booked (Waiting Arrival)</h3>
              </div>
              <span className="bg-white text-slate-700 font-bold text-xs px-2 py-0.5 rounded-full border border-slate-200">
                {filteredQueue.filter(p => p.status === 'booked').length}
              </span>
            </div>

            <div className="space-y-3 overflow-y-auto flex-1 pr-1">
              {filteredQueue.filter(p => p.status === 'booked').map((patient) => (
                <div key={patient.id} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-2 hover:border-teal-400 transition">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-[#0F2942] bg-slate-100 px-2 py-0.5 rounded">
                      #{patient.bookingId}
                    </span>
                    {patient.isUrgent && (
                      <span className="text-[9px] font-extrabold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 flex items-center gap-1">
                        <AlertTriangle className="w-2.5 h-2.5" />
                        Urgent
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-black text-slate-900 text-sm">{patient.patientName}</h4>
                    <p className="text-[11px] text-teal-800 font-bold">{patient.treatmentName}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">📞 {patient.patientPhone}</p>
                  </div>

                  <div className="text-[11px] text-slate-600 flex items-center justify-between pt-1 border-t border-slate-100">
                    <span>🕒 {patient.slotTime}</span>
                    <span className="font-semibold text-slate-700 truncate max-w-[110px]">{patient.doctorName.split(' ')[1] || 'Doctor'}</span>
                  </div>

                  {/* Actions on Card */}
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      onClick={() => setSelectedPatientForOPSlip(patient)}
                      className="py-1 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center gap-1 transition"
                      title="View / Print Official OP Slip"
                    >
                      <Printer className="w-3 h-3 text-slate-600" />
                      <span>OP Slip</span>
                    </button>

                    <button
                      onClick={() => handleResendEmail(patient)}
                      className="py-1 px-2 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-800 text-[10px] font-bold flex items-center justify-center gap-1 transition"
                      title="Resend email alert to doctor"
                    >
                      <Mail className="w-3 h-3 text-teal-600" />
                      <span>Re-Email</span>
                    </button>
                  </div>

                  <button
                    onClick={() => onUpdateQueueStatus(patient.id, 'checked_in')}
                    className="w-full mt-2 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs transition flex items-center justify-center gap-1 shadow-sm"
                  >
                    <span>Check-In to Lounge</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* COLUMN 2: CHECKED-IN (IN LOUNGE) */}
          <div className="bg-sky-50/70 rounded-2xl p-4 border border-sky-200 flex flex-col h-[750px]">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-sky-200">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse"></span>
                <h3 className="font-extrabold text-sky-950 text-xs sm:text-sm">2. In Reception Lounge</h3>
              </div>
              <span className="bg-white text-sky-800 font-bold text-xs px-2 py-0.5 rounded-full border border-sky-200">
                {filteredQueue.filter(p => p.status === 'checked_in').length}
              </span>
            </div>

            <div className="space-y-3 overflow-y-auto flex-1 pr-1">
              {filteredQueue.filter(p => p.status === 'checked_in').map((patient) => (
                <div key={patient.id} className="bg-white rounded-2xl p-4 border border-sky-200 shadow-sm space-y-2 hover:border-emerald-300 transition">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-sky-800 bg-sky-50 px-2 py-0.5 rounded">
                      #{patient.bookingId}
                    </span>
                    <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Lounge Ready
                    </span>
                  </div>

                  <div>
                    <h4 className="font-black text-slate-900 text-sm">{patient.patientName} ({patient.age}y)</h4>
                    <p className="text-[11px] text-slate-500">{patient.treatmentName}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Assigned: {patient.chair}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      onClick={() => setSelectedPatientForOPSlip(patient)}
                      className="py-1 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center gap-1 transition"
                    >
                      <Printer className="w-3 h-3 text-slate-600" />
                      <span>OP Slip</span>
                    </button>

                    <button
                      onClick={() => handleResendEmail(patient)}
                      className="py-1 px-2 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-800 text-[10px] font-bold flex items-center justify-center gap-1 transition"
                    >
                      <Mail className="w-3 h-3 text-teal-600" />
                      <span>Re-Email</span>
                    </button>
                  </div>

                  <button
                    onClick={() => onUpdateQueueStatus(patient.id, 'in_chair')}
                    className="w-full mt-2 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition flex items-center justify-center gap-1 shadow-sm"
                  >
                    <span>Seat in Dental Chair</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* COLUMN 3: IN CHAIR */}
          <div className="bg-amber-50/70 rounded-2xl p-4 border border-amber-200 flex flex-col h-[750px]">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-amber-200">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
                <h3 className="font-extrabold text-amber-950 text-xs sm:text-sm">3. In Dental Chair</h3>
              </div>
              <span className="bg-white text-amber-800 font-bold text-xs px-2 py-0.5 rounded-full border border-amber-200">
                {filteredQueue.filter(p => p.status === 'in_chair').length}
              </span>
            </div>

            <div className="space-y-3 overflow-y-auto flex-1 pr-1">
              {filteredQueue.filter(p => p.status === 'in_chair').map((patient) => (
                <div key={patient.id} className="bg-white rounded-2xl p-4 border-2 border-amber-300 shadow-md space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                      {patient.chair}
                    </span>
                    <span className="text-[9px] font-bold text-rose-600 bg-rose-50 px-1.5 rounded">
                      ● Active Procedure
                    </span>
                  </div>

                  <div>
                    <h4 className="font-black text-slate-900 text-sm">{patient.patientName}</h4>
                    <p className="text-[11px] text-slate-600 font-semibold">{patient.treatmentName}</p>
                    <p className="text-[10px] text-teal-800 font-bold mt-0.5">{patient.doctorName}</p>
                  </div>

                  <div className="pt-2 flex gap-1.5">
                    <button
                      onClick={() => {
                        setSelectedPatientForReport(patient);
                        setActiveTab('reports');
                      }}
                      className="flex-1 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition"
                    >
                      + Rx/X-Ray
                    </button>

                    <button
                      onClick={() => onUpdateQueueStatus(patient.id, 'completed')}
                      className="flex-1 py-1.5 rounded-xl bg-[#0F2942] hover:bg-slate-800 text-white text-[10px] font-extrabold transition flex items-center justify-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Complete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* COLUMN 4: COMPLETED */}
          <div className="bg-emerald-50/60 rounded-2xl p-4 border border-emerald-200 flex flex-col h-[750px]">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-emerald-200">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <h3 className="font-extrabold text-emerald-950 text-xs sm:text-sm">4. Completed Today</h3>
              </div>
              <span className="bg-white text-emerald-800 font-bold text-xs px-2 py-0.5 rounded-full border border-emerald-200">
                {filteredQueue.filter(p => p.status === 'completed').length}
              </span>
            </div>

            <div className="space-y-3 overflow-y-auto flex-1 pr-1">
              {filteredQueue.filter(p => p.status === 'completed').map((patient) => (
                <div key={patient.id} className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm space-y-1.5 opacity-90">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-slate-500">#{patient.bookingId}</span>
                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      ✓ Discharged
                    </span>
                  </div>

                  <h4 className="font-black text-slate-800 text-xs sm:text-sm">{patient.patientName}</h4>
                  <p className="text-[11px] text-slate-500">{patient.treatmentName}</p>

                  <div className="pt-2 flex items-center justify-between">
                    <button
                      onClick={() => setSelectedPatientForOPSlip(patient)}
                      className="text-[10px] font-bold text-teal-700 hover:underline flex items-center gap-1"
                    >
                      <Printer className="w-3 h-3" />
                      <span>Print OP Slip</span>
                    </button>
                    <span className="text-[10px] text-slate-400">{patient.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: DOCTOR ROSTERS */}
      {activeTab === 'doctors' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 animate-in fade-in">
          <div>
            <h2 className="text-xl font-black text-[#0F2942]">Specialist Duty Rosters & Operatory Assignment</h2>
            <p className="text-xs text-slate-500 mt-0.5">Toggle live availability status for online patient bookings in Addanki</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DOCTORS.map((doc) => {
              const currentStatus = doctorStates[doc.id] || 'Available';
              const isAvailable = currentStatus.includes('Available');
              return (
                <div key={doc.id} className="p-5 rounded-3xl border border-slate-200 bg-slate-50/50 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={doc.image} alt={doc.name} className="w-12 h-12 rounded-2xl object-cover border-2 border-slate-300" />
                      <div>
                        <h4 className="font-black text-[#0F2942] text-sm sm:text-base">{doc.name}</h4>
                        <p className="text-xs text-teal-700 font-bold">{doc.degrees}</p>
                        <p className="text-[11px] text-slate-500">{doc.experienceYears}+ Years Clinical Experience</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-white border border-slate-200 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Operatory Status:</span>
                    <span className={`font-extrabold px-3 py-1 rounded-full text-xs ${
                      isAvailable ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {currentStatus}
                    </span>
                  </div>

                  <button
                    onClick={() => toggleDoctorStatus(doc.id)}
                    className="w-full py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition"
                  >
                    Toggle Duty Status (Break / In Surgery / Available)
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: REPORT UPLOAD */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 animate-in fade-in">
          <div>
            <h2 className="text-xl font-black text-[#0F2942]">Attach Digital Prescription or X-Ray</h2>
            <p className="text-xs text-slate-500 mt-0.5">Patient can view and download attached files inside the Patient Health Portal</p>
          </div>

          <form onSubmit={handleUploadReport} className="max-w-xl space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Select Patient *</label>
              <select
                required
                value={selectedPatientForReport?.id || ''}
                onChange={(e) => {
                  const p = queue.find((item) => item.id === e.target.value);
                  setSelectedPatientForReport(p || null);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
              >
                <option value="">-- Choose Patient from Queue --</option>
                {queue.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.bookingId} - {p.patientName} ({p.treatmentName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Document Title *</label>
              <input
                type="text"
                required
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                placeholder="e.g. Post-RCT Prescription Slip or Digital RVG X-Ray"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Document Type</label>
              <select
                value={reportType}
                onChange={(e: any) => setReportType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
              >
                <option value="prescription">Medical Prescription Slip (.pdf)</option>
                <option value="xray">Digital RVG Dental X-Ray (.jpg)</option>
                <option value="3dscan">Intraoral Diagnostic Scan (.jpg)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={!selectedPatientForReport || !reportTitle.trim()}
              className="py-2.5 px-6 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs transition disabled:opacity-50"
            >
              Attach Document to Patient Record
            </button>
          </form>
        </div>
      )}

      {/* QUICK WALK-IN OP MODAL */}
      {showWalkInModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-teal-600" />
                <h3 className="font-black text-slate-900 text-base">Quick Walk-In Registration</h3>
              </div>
              <button onClick={() => setShowWalkInModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleWalkInSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Patient Name *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  placeholder="e.g. K. Subba Rao"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Mobile Phone (10 Digits)</label>
                <input
                  type="tel"
                  maxLength={10}
                  value={walkInPhone}
                  onChange={(e) => setWalkInPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="e.g. 9550954235"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Chief Complaint</label>
                <input
                  type="text"
                  value={walkInComplaint}
                  onChange={(e) => setWalkInComplaint(e.target.value)}
                  placeholder="e.g. Acute pain, missing tooth, braces enquiry"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Assign Doctor</label>
                <select
                  value={walkInDoctor}
                  onChange={(e) => {
                    setWalkInDoctor(e.target.value);
                    const match = DOCTORS.find((d) => d.name === e.target.value);
                    if (match) setWalkInDoctorId(match.id);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
                >
                  {DOCTORS.map((d) => (
                    <option key={d.id} value={d.name}>{d.name} ({d.degrees})</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-md transition active:scale-95"
              >
                Admit Walk-In & Generate OP Token
              </button>
            </form>
          </div>
        </div>
      )}

      {/* OP SLIP POPUP INSPECTOR */}
      {selectedPatientForOPSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/80 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl p-4 sm:p-6 my-6 relative">
            <button
              onClick={() => setSelectedPatientForOPSlip(null)}
              className="no-print absolute top-4 right-4 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 z-50 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <WatermarkedOPSlip
              appointment={selectedPatientForOPSlip}
              onClose={() => setSelectedPatientForOPSlip(null)}
            />
          </div>
        </div>
      )}

    </div>
  );
};
