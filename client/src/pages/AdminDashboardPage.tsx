import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Calendar, 
  Download, 
  Search, 
  LogOut, 
  RefreshCw, 
  Plus, 
  Printer, 
  Phone,
  CreditCard,
  Check,
  X,
  ShieldCheck,
  ChevronRight,
  Filter,
  Loader2,
  Ban,
  KeyRound,
  ChevronLeft,
  History,
  ListChecks,
  CalendarDays
} from 'lucide-react';
import { Appointment, AdminStats, AdminUser } from '../types';
import { 
  checkAdminSession, 
  logoutAdmin, 
  changeAdminPassword,
  fetchAdminAppointments, 
  fetchAdminKPIStats, 
  updateAppointmentStatus, 
  createWalkInAppointment,
  approveCustomRequest,
  rejectCustomRequest,
  downloadAdminCSV
} from '../services/api';
import { WatermarkedOPSlip } from '../components/shared/WatermarkedOPSlip';
import {
  CLINIC_DETAILS,
  DOCTORS,
  TREATMENTS,
  sanitizeIndianMobileInput,
  toIsoDateKey,
  formatBookingDate,
} from '../constants/clinic';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Dashboard Data State
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // View & Calendar State
  const [activeTab, setActiveTab] = useState<'queue' | 'calendar'>('queue');
  const todayIso = toIsoDateKey(new Date()) || '';
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>(todayIso);
  const [calendarMonth, setCalendarMonth] = useState<{ year: number; month: number }>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  // Filters State
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [customFilter, setCustomFilter] = useState(false);

  // Modal States
  const [selectedSlipAppointment, setSelectedSlipAppointment] = useState<Appointment | null>(null);
  const [walkInModalOpen, setWalkInModalOpen] = useState(false);
  const [patientHistoryMobile, setPatientHistoryMobile] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Action & Feedback States
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Walk-in Form State
  const [walkInData, setWalkInData] = useState({
    patient_name: '',
    mobile: '',
    age: '',
    gender: 'Male',
    email: '',
    doctor_id: 'dr-jaganmohanarao',
    treatment_id: 'consultation',
    appointment_date: new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }),
    appointment_time: '10:00 AM',
    shift: 'morning',
    operatory_chair: 'Dental Chair 1',
    chief_complaint: '',
  });

  // Verify Session on Load
  useEffect(() => {
    checkAdminSession()
      .then((res) => {
        if (res.authenticated) {
          setCurrentUser(res.user);
          loadDashboardData();
        } else {
          navigate('/admin/login');
        }
      })
      .catch(() => {
        navigate('/admin/login');
      })
      .finally(() => setLoadingAuth(false));
  }, [navigate]);

  const loadDashboardData = async () => {
    setLoadingData(true);
    try {
      const [statsRes, appsRes] = await Promise.all([
        fetchAdminKPIStats(),
        fetchAdminAppointments({}),
      ]);
      setStats(statsRes);
      setAllAppointments(appsRes.appointments);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  // Filtered appointments for Queue List view (supports both ISO and locale date strings)
  const appointments = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return allAppointments.filter((app) => {
      if (q) {
        const matchText =
          app.patient_name.toLowerCase().includes(q) ||
          app.mobile.toLowerCase().includes(q) ||
          app.op_token.toLowerCase().includes(q);
        if (!matchText) return false;
      }
      if (statusFilter && app.status !== statusFilter) return false;
      if (doctorFilter && app.doctor_id !== doctorFilter) return false;
      if (customFilter && !app.is_custom_timing && !app.is_urgent) return false;
      if (dateFilter && toIsoDateKey(app.appointment_date) !== dateFilter) return false;
      return true;
    });
  }, [allAppointments, search, statusFilter, doctorFilter, customFilter, dateFilter]);

  // Group all appointments by canonical YYYY-MM-DD date key for calendar counting & past lookup
  const appointmentsByDate = React.useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    for (const app of allAppointments) {
      const key = toIsoDateKey(app.appointment_date);
      if (!key) continue;
      if (!map[key]) map[key] = [];
      map[key].push(app);
    }
    return map;
  }, [allAppointments]);

  // Group appointments by normalized 10-digit patient mobile for Second-Sitting / Past Visit tracking
  const patientVisitsByMobile = React.useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    for (const app of allAppointments) {
      const mobileKey = sanitizeIndianMobileInput(app.mobile) || app.mobile;
      if (!map[mobileKey]) map[mobileKey] = [];
      map[mobileKey].push(app);
    }
    // Sort chronological oldest -> newest so sitting #1, #2, #3 order is exact
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => {
        const da = toIsoDateKey(a.appointment_date) || a.created_at;
        const db = toIsoDateKey(b.appointment_date) || b.created_at;
        return da.localeCompare(db);
      });
    }
    return map;
  }, [allAppointments]);

  const getPatientVisitMeta = (app: Appointment) => {
    const mobileKey = sanitizeIndianMobileInput(app.mobile) || app.mobile;
    const visits = patientVisitsByMobile[mobileKey] || [app];
    const index = visits.findIndex((v) => v.id === app.id);
    return {
      mobileKey,
      visits,
      totalCount: visits.length,
      sittingNumber: index >= 0 ? index + 1 : 1,
    };
  };

  const formatDisplayDateFromIso = (isoKey: string): string => {
    const [y, m, d] = isoKey.split('-').map(Number);
    if (!y || !m || !d) return isoKey;
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const openWalkInForDate = (isoDateKey?: string, prefillPatient?: Appointment) => {
    const formattedDate = isoDateKey
      ? formatDisplayDateFromIso(isoDateKey)
      : new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
    setWalkInData((prev) => ({
      ...prev,
      patient_name: prefillPatient?.patient_name || '',
      mobile: prefillPatient ? sanitizeIndianMobileInput(prefillPatient.mobile) : '',
      age: prefillPatient ? String(prefillPatient.age) : '',
      gender: prefillPatient?.gender || 'Male',
      email: prefillPatient?.email || '',
      doctor_id: prefillPatient?.doctor_id || 'dr-jaganmohanarao',
      treatment_id: prefillPatient?.treatment_id || 'consultation',
      appointment_date: formattedDate,
      chief_complaint: prefillPatient ? 'Follow-up / Next Sitting' : '',
    }));
    setWalkInModalOpen(true);
  };

  const handleLogout = async () => {
    await logoutAdmin().catch(() => {});
    sessionStorage.removeItem('vdc_admin_email');
    sessionStorage.removeItem('vdc_admin_role');
    navigate('/admin/login');
  };

  const handleStatusChange = async (id: string, newStatus: string, chair?: string, notes?: string) => {
    setUpdatingId(id);
    try {
      const res = await updateAppointmentStatus(id, newStatus, chair, notes);
      if (res.success) {
        await loadDashboardData();
        const label =
          newStatus === 'cancelled'
            ? `Appointment #${res.appointment.op_token} cancelled and slot freed.`
            : newStatus === 'waiting_lounge'
              ? `Patient #${res.appointment.op_token} checked in to Waiting Lounge.`
              : newStatus === 'in_chair'
                ? `Patient #${res.appointment.op_token} moved to Dental Chair.`
                : newStatus === 'completed'
                  ? `Consultation #${res.appointment.op_token} marked Completed.`
                  : `Appointment #${res.appointment.op_token} updated to ${newStatus.replace('_', ' ')}.`;
        showToast('success', label);
        return true;
      }
      return false;
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to update appointment status');
      return false;
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    const reasonText = cancelReason.trim() || 'Cancelled by clinic reception / admin';
    const ok = await handleStatusChange(cancelTarget.id, 'cancelled', undefined, reasonText);
    if (ok) {
      setCancelTarget(null);
      setCancelReason('');
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    if (passwordForm.next.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (passwordForm.next !== passwordForm.confirm) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await changeAdminPassword(passwordForm.current, passwordForm.next);
      if (res.success) {
        setCurrentUser((prev) => (prev ? { ...prev, must_change_password: false } : prev));
        setPasswordModalOpen(false);
        setPasswordForm({ current: '', next: '', confirm: '' });
        showToast('success', 'Administrator password updated successfully.');
      }
    } catch (err: any) {
      setPasswordError(err?.message || 'Failed to update password.');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleExportCSV = async () => {
    setExportingCsv(true);
    try {
      await downloadAdminCSV();
      showToast('success', 'Appointments CSV exported successfully.');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to export CSV');
    } finally {
      setExportingCsv(false);
    }
  };

  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createWalkInAppointment({
        ...walkInData,
        age: Number(walkInData.age),
      });
      if (res.success) {
        setWalkInModalOpen(false);
        setWalkInData({
          patient_name: '',
          mobile: '',
          age: '',
          gender: 'Male',
          email: '',
          doctor_id: 'dr-jaganmohanarao',
          treatment_id: 'consultation',
          appointment_date: new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }),
          appointment_time: '10:00 AM',
          shift: 'morning',
          operatory_chair: 'Dental Chair 1',
          chief_complaint: '',
        });
        await loadDashboardData();
        showToast('success', `Walk-in patient #${res.appointment.op_token} admitted to queue.`);
      }
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to admit walk-in patient');
    }
  };

  const handleApproveCustom = async (app: Appointment) => {
    setUpdatingId(app.id);
    try {
      const res = await approveCustomRequest(app.id, {
        appointment_date: app.appointment_date,
        appointment_time: app.appointment_time,
        shift: app.shift,
        operatory_chair: 'Dental Chair 1',
      });
      if (res.success) {
        await loadDashboardData();
        showToast('success', `Custom request #${app.op_token} approved.`);
      }
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to approve custom request');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRejectCustom = async (id: string) => {
    const reason = prompt('Please enter reason for declining this custom timing request:');
    if (!reason) return;
    setUpdatingId(id);
    try {
      await rejectCustomRequest(id, reason);
      await loadDashboardData();
      showToast('success', 'Custom timing request declined.');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to reject request');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-bold text-slate-600">Verifying secure administrative session...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Doctor & Staff Command Portal — {CLINIC_DETAILS.name}</title>
      </Helmet>

      <div className="min-h-screen bg-slate-100/70 pb-16">
        
        {/* Top Clinical Header */}
        <div className="bg-[#0F2942] text-white px-4 sm:px-8 py-4 border-b border-slate-800">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center font-black text-lg">
                V
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tight leading-none">
                  VIJAY'S DENTAL CARE • CLINIC COMMAND
                </h1>
                <span className="text-[10px] text-teal-300 font-semibold block mt-0.5">
                  Logged in as {currentUser?.email} ({currentUser?.role.toUpperCase()})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
              >
                Public Site
              </Link>

              <button
                onClick={loadDashboardData}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
                title="Refresh Queue"
              >
                <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
              </button>

              <button
                onClick={() => {
                  setPasswordError(null);
                  setPasswordModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition flex items-center gap-1.5"
                title="Change Password"
              >
                <KeyRound className="w-3.5 h-3.5 text-teal-300" />
                <span className="hidden sm:inline">Password</span>
              </button>

              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-bold transition flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">

          {/* Mandatory First-Login Password Rotation Notice */}
          {currentUser?.must_change_password && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5 text-xs">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <strong className="font-extrabold">Security Action Required:</strong> You are using the initial setup password. Please update your administrator password for clinic security.
                </div>
              </div>
              <button
                onClick={() => {
                  setPasswordError(null);
                  setPasswordModalOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black transition"
              >
                Update Password Now
              </button>
            </div>
          )}

          {/* Toast Feedback Banner */}
          {toast && (
            <div
              role="status"
              className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 shadow-md animate-in fade-in ${
                toast.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2">
                {toast.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{toast.message}</span>
              </div>
              <button
                onClick={() => setToast(null)}
                className="p-1 rounded-lg hover:bg-black/5 transition"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          
          {/* 6 Operational KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-left">
              <span className="text-[10px] font-black uppercase text-slate-500 block">Total Patients</span>
              <div className="text-2xl font-black text-[#0F2942] mt-1">{stats?.todayTotal || 0}</div>
              <span className="text-[10px] text-teal-700 font-bold block mt-0.5">Active Clinic Load</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-left">
              <span className="text-[10px] font-black uppercase text-teal-700 block">Scheduled Slots</span>
              <div className="text-2xl font-black text-teal-700 mt-1">{stats?.totalUpcoming || 0}</div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Booked & Confirmed</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-left">
              <span className="text-[10px] font-black uppercase text-amber-700 block">Waiting Lounge</span>
              <div className="text-2xl font-black text-amber-700 mt-1">{stats?.waitingLounge || 0}</div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Checked-in Patients</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-left">
              <span className="text-[10px] font-black uppercase text-indigo-700 block">In Dental Chair</span>
              <div className="text-2xl font-black text-indigo-700 mt-1">{stats?.inDentalChair || 0}</div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Active Procedures</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-left">
              <span className="text-[10px] font-black uppercase text-emerald-700 block">Completed</span>
              <div className="text-2xl font-black text-emerald-700 mt-1">{stats?.completed || 0}</div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Consultations Done</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs text-left">
              <span className="text-[10px] font-black uppercase text-rose-700 block">Pending Custom</span>
              <div className="text-2xl font-black text-rose-700 mt-1">{stats?.pendingRequests || 0}</div>
              <span className="text-[10px] text-slate-500 block mt-0.5">Needs Approval</span>
            </div>
          </div>

          {/* View Mode Switcher & Primary Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <button
                type="button"
                onClick={() => setActiveTab('queue')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                  activeTab === 'queue'
                    ? 'bg-[#0F2942] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0F2942]'
                }`}
              >
                <ListChecks className="w-4 h-4" />
                <span>Queue List ({appointments.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('calendar')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                  activeTab === 'calendar'
                    ? 'bg-[#0F2942] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0F2942]'
                }`}
              >
                <CalendarDays className="w-4 h-4" />
                <span>Booking Calendar & Past Visits</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openWalkInForDate()}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs shadow-xs transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Admit Walk-In / Follow-Up</span>
              </button>

              <button
                type="button"
                onClick={handleExportCSV}
                disabled={exportingCsv}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-500 text-white font-bold text-xs transition flex items-center gap-1.5"
              >
                {exportingCsv ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>{exportingCsv ? 'Exporting...' : 'Export CSV'}</span>
              </button>
            </div>
          </div>

          {activeTab === 'queue' ? (
            <>
              {/* Queue Filters Strip */}
              <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-2.5">
                {/* Search Bar */}
                <div className="relative flex-1 min-w-[210px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search by patient name, phone, or OP token..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
                >
                  <option value="">All Statuses</option>
                  <option value="booked">Booked</option>
                  <option value="checked_in">Checked In</option>
                  <option value="waiting_lounge">Waiting Lounge</option>
                  <option value="in_chair">In Dental Chair</option>
                  <option value="completed">Completed</option>
                  <option value="pending_approval">Pending Approval</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                {/* Doctor Filter */}
                <select
                  value={doctorFilter}
                  onChange={(e) => setDoctorFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
                >
                  <option value="">All Doctors</option>
                  {DOCTORS.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>

                {/* Date Filter */}
                <div className="flex items-center gap-1">
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    aria-label="Filter by appointment date"
                    className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
                  />
                  {dateFilter && (
                    <button
                      type="button"
                      onClick={() => setDateFilter('')}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-bold"
                      title="Clear Date Filter"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Custom Filter Toggle */}
                <button
                  type="button"
                  onClick={() => setCustomFilter(!customFilter)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                    customFilter
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Pending Requests Only
                </button>
              </div>

              {/* Appointments Queue Table */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden text-left">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-[#0F2942] text-white uppercase text-[10px] font-black tracking-wider">
                      <tr>
                        <th className="py-3.5 px-4">OP Token</th>
                        <th className="py-3.5 px-4">Patient Name & Phone</th>
                        <th className="py-3.5 px-4">Doctor</th>
                        <th className="py-3.5 px-4">Treatment</th>
                        <th className="py-3.5 px-4">Scheduled Slot</th>
                        <th className="py-3.5 px-4">Status & Chair</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800">
                      {appointments.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                            No appointments found matching your filters.
                          </td>
                        </tr>
                      ) : (
                        appointments.map((app) => {
                          const isPending = app.status === 'pending_approval';
                          const isCancellable = ['booked', 'checked_in', 'waiting_lounge', 'in_chair'].includes(app.status);
                          const isRowUpdating = updatingId === app.id;
                          const visitMeta = getPatientVisitMeta(app);
                          return (
                            <tr key={app.id} className="hover:bg-slate-50/80 transition">
                              {/* Token */}
                              <td className="py-3.5 px-4 font-black text-[#0F2942]">
                                #{app.op_token}
                                {app.booking_source === 'walk_in' && (
                                  <span className="block text-[9px] text-amber-700 font-extrabold uppercase mt-0.5">
                                    Walk-In
                                  </span>
                                )}
                              </td>

                              {/* Patient */}
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-extrabold text-slate-900">{app.patient_name}</span>
                                  {visitMeta.totalCount > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => setPatientHistoryMobile(visitMeta.mobileKey)}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-[9px] font-black transition"
                                      title="View all past & upcoming sittings for this patient"
                                    >
                                      <History className="w-2.5 h-2.5" />
                                      <span>Sitting #{visitMeta.sittingNumber} ({visitMeta.totalCount} visits)</span>
                                    </button>
                                  )}
                                </div>
                                <div className="text-[11px] text-slate-500 font-medium flex items-center gap-2 mt-0.5">
                                  <span>{app.mobile} • {app.age}y / {app.gender}</span>
                                  {visitMeta.totalCount === 1 && (
                                    <button
                                      type="button"
                                      onClick={() => setPatientHistoryMobile(visitMeta.mobileKey)}
                                      className="text-[10px] font-bold text-teal-700 hover:underline"
                                    >
                                      History
                                    </button>
                                  )}
                                </div>
                                {app.chief_complaint && (
                                  <div className="text-[10px] text-slate-400 italic truncate max-w-[200px]">
                                    "{app.chief_complaint}"
                                  </div>
                                )}
                              </td>

                              {/* Doctor */}
                              <td className="py-3.5 px-4 font-bold text-slate-700">
                                {app.doctor_name}
                              </td>

                              {/* Treatment */}
                              <td className="py-3.5 px-4">
                                <span className="font-bold text-teal-800">{app.treatment_name}</span>
                              </td>

                              {/* Slot */}
                              <td className="py-3.5 px-4">
                                <div className="font-extrabold text-slate-900">{app.appointment_date}</div>
                                <div className="text-[11px] text-teal-700 font-bold">{app.appointment_time} ({app.shift})</div>
                              </td>

                              {/* Status & Chair */}
                              <td className="py-3.5 px-4">
                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                  app.status === 'completed'
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : app.status === 'in_chair'
                                      ? 'bg-indigo-100 text-indigo-900 animate-pulse'
                                      : app.status === 'waiting_lounge'
                                        ? 'bg-amber-100 text-amber-900'
                                        : app.status === 'cancelled' || app.status === 'rejected'
                                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                          : app.status === 'no_show'
                                            ? 'bg-slate-200 text-slate-700'
                                            : app.status === 'pending_approval'
                                              ? 'bg-rose-100 text-rose-900'
                                              : 'bg-teal-100 text-teal-900'
                                }`}>
                                  {app.status.replace('_', ' ')}
                                </span>
                                <div className="text-[10px] text-slate-500 font-semibold mt-0.5">
                                  {app.operatory_chair || 'Dental Chair 1'}
                                </div>
                              </td>

                              {/* 1-Click Status Actions */}
                              <td className="py-3.5 px-4 text-right space-x-1">
                                {/* If pending approval */}
                                {isPending ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      onClick={() => handleApproveCustom(app)}
                                      disabled={isRowUpdating}
                                      className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-[11px]"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => handleRejectCustom(app.id)}
                                      disabled={isRowUpdating}
                                      className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-[11px]"
                                    >
                                      Decline
                                    </button>
                                  </div>
                                ) : (
                                  /* 1-Click Status Progression Pipeline + Cancel Action */
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    {(app.status === 'booked' || app.status === 'checked_in') && (
                                      <button
                                        onClick={() => handleStatusChange(app.id, 'waiting_lounge')}
                                        disabled={isRowUpdating}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold text-[10px] transition"
                                      >
                                        {isRowUpdating && <Loader2 className="w-3 h-3 animate-spin" />}
                                        <span>Check In</span>
                                      </button>
                                    )}

                                    {app.status === 'waiting_lounge' && (
                                      <button
                                        onClick={() => handleStatusChange(app.id, 'in_chair', 'Dental Chair 1')}
                                        disabled={isRowUpdating}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-[10px] transition"
                                      >
                                        {isRowUpdating && <Loader2 className="w-3 h-3 animate-spin" />}
                                        <span>To Chair</span>
                                      </button>
                                    )}

                                    {app.status === 'in_chair' && (
                                      <button
                                        onClick={() => handleStatusChange(app.id, 'completed')}
                                        disabled={isRowUpdating}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-[10px] transition"
                                      >
                                        {isRowUpdating && <Loader2 className="w-3 h-3 animate-spin" />}
                                        <span>Complete</span>
                                      </button>
                                    )}

                                    {isCancellable && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setCancelReason('');
                                          setCancelTarget(app);
                                        }}
                                        disabled={isRowUpdating}
                                        title="Cancel Appointment & Free Slot"
                                        aria-label={`Cancel appointment ${app.op_token}`}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 hover:border-rose-600 disabled:opacity-50 font-bold text-[10px] transition"
                                      >
                                        <Ban className="w-3 h-3" />
                                        <span>Cancel</span>
                                      </button>
                                    )}

                                    <button
                                      onClick={() => setSelectedSlipAppointment(app)}
                                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                      title="Print OP Slip"
                                      aria-label={`Print OP slip ${app.op_token}`}
                                    >
                                      <Printer className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            /* Interactive Monthly Booking Calendar & Past/Second-Sitting Tracker */
            (() => {
              const { year, month } = calendarMonth;
              const firstDayOfMonth = new Date(year, month, 1).getDay();
              const daysInMonth = new Date(year, month + 1, 0).getDate();
              const monthLabel = new Date(year, month, 1).toLocaleDateString('en-IN', {
                month: 'long',
                year: 'numeric',
              });
              const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;

              let monthActiveBookings = 0;
              Object.entries(appointmentsByDate).forEach(([k, list]) => {
                if (k.startsWith(monthPrefix)) {
                  monthActiveBookings += list.filter((a) => !['cancelled', 'rejected'].includes(a.status)).length;
                }
              });

              const selectedDayList = appointmentsByDate[selectedCalendarDate] || [];
              const selectedDayActiveCount = selectedDayList.filter(
                (a) => !['cancelled', 'rejected'].includes(a.status)
              ).length;
              const selectedDayCompletedCount = selectedDayList.filter((a) => a.status === 'completed').length;

              const changeMonth = (delta: number) => {
                const d = new Date(year, month + delta, 1);
                setCalendarMonth({ year: d.getFullYear(), month: d.getMonth() });
              };

              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
                  {/* Left: Interactive Calendar with Per-Date Booking Counts */}
                  <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-lg p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-black text-base text-[#0F2942]">{monthLabel}</h3>
                        <p className="text-[11px] text-slate-500 font-semibold">
                          {monthActiveBookings} patient appointment{monthActiveBookings === 1 ? '' : 's'} booked this month
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => changeMonth(-1)}
                          className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700"
                          title="Previous Month"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const now = new Date();
                            setCalendarMonth({ year: now.getFullYear(), month: now.getMonth() });
                            setSelectedCalendarDate(todayIso);
                          }}
                          className="px-2.5 py-1 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] font-extrabold"
                        >
                          Today
                        </button>
                        <button
                          type="button"
                          onClick={() => changeMonth(1)}
                          className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700"
                          title="Next Month"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Weekday Labels */}
                    <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black uppercase text-slate-400 pt-1">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                        <div key={d} className="py-1">{d}</div>
                      ))}
                    </div>

                    {/* Calendar Cells */}
                    <div className="grid grid-cols-7 gap-1.5">
                      {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                        <div key={`empty-${idx}`} className="h-14 rounded-xl bg-slate-50/40" />
                      ))}
                      {Array.from({ length: daysInMonth }).map((_, idx) => {
                        const dayNum = idx + 1;
                        const isoKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                        const dayApps = appointmentsByDate[isoKey] || [];
                        const activeCount = dayApps.filter((a) => !['cancelled', 'rejected'].includes(a.status)).length;
                        const cancelledCount = dayApps.filter((a) => ['cancelled', 'rejected'].includes(a.status)).length;
                        const isSelected = selectedCalendarDate === isoKey;
                        const isToday = isoKey === todayIso;
                        const isPast = isoKey < todayIso;

                        return (
                          <button
                            key={isoKey}
                            type="button"
                            onClick={() => setSelectedCalendarDate(isoKey)}
                            className={`h-14 p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                              isSelected
                                ? 'bg-[#0F2942] text-white border-[#0F2942] shadow-md ring-2 ring-teal-500/30'
                                : isToday
                                  ? 'bg-teal-50/70 border-teal-400 text-[#0F2942]'
                                  : activeCount > 0
                                    ? 'bg-white border-slate-200 hover:border-teal-400 text-slate-800'
                                    : 'bg-slate-50/60 border-slate-100 hover:border-slate-300 text-slate-500'
                            }`}
                          >
                            <span className={`text-[11px] font-black leading-none ${isSelected ? 'text-white' : ''}`}>
                              {dayNum}
                            </span>

                            <div className="flex items-center justify-between gap-0.5">
                              {activeCount > 0 ? (
                                <span
                                  className={`px-1.5 py-0.5 rounded-md text-[9px] font-black leading-none ${
                                    isSelected
                                      ? 'bg-teal-400 text-[#0F2942]'
                                      : isPast
                                        ? 'bg-slate-200 text-slate-700'
                                        : 'bg-teal-100 text-teal-800'
                                  }`}
                                >
                                  {activeCount}
                                </span>
                              ) : (
                                <span></span>
                              )}
                              {cancelledCount > 0 && (
                                <span
                                  className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0"
                                  title={`${cancelledCount} cancelled`}
                                />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded bg-teal-100 border border-teal-300"></span>
                          Upcoming / Active Count
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded bg-slate-200"></span>
                          Past Date Count
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                        Has Cancelled
                      </span>
                    </div>
                  </div>

                  {/* Right: Selected Date Appointments Roster & Second-Sitting Verification */}
                  <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-lg p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-black text-base text-[#0F2942]">
                            {formatDisplayDateFromIso(selectedCalendarDate)}
                          </h3>
                          {selectedCalendarDate === todayIso && (
                            <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-black uppercase">
                              Today
                            </span>
                          )}
                          {selectedCalendarDate < todayIso && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-black uppercase">
                              Past Record
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 font-semibold mt-0.5">
                          <strong className="text-[#0F2942]">{selectedDayActiveCount}</strong> active/booked appointment{selectedDayActiveCount === 1 ? '' : 's'}
                          {selectedDayCompletedCount > 0 ? ` • ${selectedDayCompletedCount} completed` : ''}
                          {selectedDayList.length > selectedDayActiveCount
                            ? ` • ${selectedDayList.length - selectedDayActiveCount} cancelled/declined`
                            : ''}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => openWalkInForDate(selectedCalendarDate)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black shadow-xs transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add / Walk-In on Date</span>
                      </button>
                    </div>

                    {selectedDayList.length === 0 ? (
                      <div className="py-12 text-center space-y-2 text-slate-400">
                        <Calendar className="w-8 h-8 mx-auto text-slate-300" />
                        <p className="text-xs font-bold text-slate-500">No appointments booked on this date.</p>
                        <p className="text-[11px] text-slate-400">
                          Click any highlighted date on the left calendar to inspect past bookings or count daily patients.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedDayList.map((app) => {
                          const isPending = app.status === 'pending_approval';
                          const isCancellable = ['booked', 'checked_in', 'waiting_lounge', 'in_chair'].includes(app.status);
                          const isRowUpdating = updatingId === app.id;
                          const visitMeta = getPatientVisitMeta(app);

                          return (
                            <div
                              key={app.id}
                              className="p-4 rounded-2xl border border-slate-200 hover:border-teal-300 bg-slate-50/50 transition space-y-3"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-black text-xs text-[#0F2942] bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                                      #{app.op_token}
                                    </span>
                                    <span className="font-extrabold text-sm text-slate-900">{app.patient_name}</span>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                      app.status === 'completed'
                                        ? 'bg-emerald-100 text-emerald-900'
                                        : app.status === 'in_chair'
                                          ? 'bg-indigo-100 text-indigo-900'
                                          : app.status === 'waiting_lounge'
                                            ? 'bg-amber-100 text-amber-900'
                                            : app.status === 'cancelled' || app.status === 'rejected'
                                              ? 'bg-rose-100 text-rose-800'
                                              : 'bg-teal-100 text-teal-900'
                                    }`}>
                                      {app.status.replace('_', ' ')}
                                    </span>
                                  </div>
                                  <div className="text-xs text-slate-600 font-medium">
                                    {app.mobile} • {app.age}y/{app.gender} • <strong className="text-teal-800">{app.treatment_name}</strong>
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    {app.doctor_name} • <strong className="text-slate-700">{app.appointment_time}</strong> ({app.shift})
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => setPatientHistoryMobile(visitMeta.mobileKey)}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-black border transition ${
                                    visitMeta.totalCount > 1
                                      ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border-indigo-200'
                                      : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200'
                                  }`}
                                >
                                  <History className="w-3 h-3" />
                                  <span>
                                    {visitMeta.totalCount > 1
                                      ? `Sitting #${visitMeta.sittingNumber} (${visitMeta.totalCount} Visits)`
                                      : 'Check Visit History'}
                                  </span>
                                </button>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                                <span className="text-[10px] text-slate-400">
                                  Booked: {formatBookingDate(app.created_at)}
                                </span>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  {isPending ? (
                                    <>
                                      <button
                                        onClick={() => handleApproveCustom(app)}
                                        disabled={isRowUpdating}
                                        className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-[10px]"
                                      >
                                        Approve
                                      </button>
                                      <button
                                        onClick={() => handleRejectCustom(app.id)}
                                        disabled={isRowUpdating}
                                        className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px]"
                                      >
                                        Decline
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      {(app.status === 'booked' || app.status === 'checked_in') && (
                                        <button
                                          onClick={() => handleStatusChange(app.id, 'waiting_lounge')}
                                          disabled={isRowUpdating}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px]"
                                        >
                                          {isRowUpdating && <Loader2 className="w-3 h-3 animate-spin" />}
                                          <span>Check In</span>
                                        </button>
                                      )}
                                      {app.status === 'waiting_lounge' && (
                                        <button
                                          onClick={() => handleStatusChange(app.id, 'in_chair', 'Dental Chair 1')}
                                          disabled={isRowUpdating}
                                          className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px]"
                                        >
                                          To Chair
                                        </button>
                                      )}
                                      {app.status === 'in_chair' && (
                                        <button
                                          onClick={() => handleStatusChange(app.id, 'completed')}
                                          disabled={isRowUpdating}
                                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px]"
                                        >
                                          Complete
                                        </button>
                                      )}
                                      {isCancellable && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setCancelReason('');
                                            setCancelTarget(app);
                                          }}
                                          disabled={isRowUpdating}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-[10px] transition"
                                        >
                                          <Ban className="w-3 h-3" />
                                          <span>Cancel</span>
                                        </button>
                                      )}
                                    </>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => openWalkInForDate(todayIso, app)}
                                    className="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold text-[10px]"
                                    title="Confirm / Admit Next Sitting for this patient"
                                  >
                                    + Next Sitting
                                  </button>

                                  <button
                                    onClick={() => setSelectedSlipAppointment(app)}
                                    className="p-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-700 border border-slate-200"
                                    title="Print OP Slip"
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()
          )}

        </div>

        {/* Modal: View & Print OP Slip */}
        {selectedSlipAppointment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-3xl w-full p-6 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <h3 className="font-black text-sm text-[#0F2942]">Hospital OP Slip Preview</h3>
                <button
                  onClick={() => setSelectedSlipAppointment(null)}
                  className="p-1 rounded-xl bg-slate-100 text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <WatermarkedOPSlip 
                appointment={selectedSlipAppointment} 
                onClose={() => setSelectedSlipAppointment(null)} 
              />
            </div>
          </div>
        )}

        {/* Modal: Walk-In Admission Desk */}
        {walkInModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 text-left">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <h3 className="font-black text-base text-[#0F2942]">In-Clinic Walk-In Admission Desk</h3>
                <button
                  onClick={() => setWalkInModalOpen(false)}
                  className="p-1 rounded-xl bg-slate-100 text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleWalkInSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Patient Full Name *</label>
                  <input
                    type="text"
                    required
                    value={walkInData.patient_name}
                    onChange={(e) => setWalkInData({ ...walkInData, patient_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">10-Digit Mobile *</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[6-9][0-9]{9}"
                      required
                      maxLength={10}
                      placeholder="9876543210"
                      value={walkInData.mobile}
                      onChange={(e) => setWalkInData({ ...walkInData, mobile: sanitizeIndianMobileInput(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Age *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={120}
                      value={walkInData.age}
                      onChange={(e) => setWalkInData({ ...walkInData, age: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Doctor *</label>
                    <select
                      value={walkInData.doctor_id}
                      onChange={(e) => setWalkInData({ ...walkInData, doctor_id: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    >
                      {DOCTORS.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Procedure *</label>
                    <select
                      value={walkInData.treatment_id}
                      onChange={(e) => setWalkInData({ ...walkInData, treatment_id: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    >
                      {TREATMENTS.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Appointment Date *</label>
                    <input
                      type="text"
                      required
                      value={walkInData.appointment_date}
                      onChange={(e) => setWalkInData({ ...walkInData, appointment_date: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Time Slot *</label>
                    <input
                      type="text"
                      required
                      value={walkInData.appointment_time}
                      onChange={(e) => setWalkInData({ ...walkInData, appointment_time: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                      placeholder="10:00 AM"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Chief Complaint</label>
                  <input
                    type="text"
                    value={walkInData.chief_complaint}
                    onChange={(e) => setWalkInData({ ...walkInData, chief_complaint: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    placeholder="e.g. Acute tooth pain"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setWalkInModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black shadow-xs"
                  >
                    Admit to Queue
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Patient Past Visits & Second-Sitting Verification */}
        {patientHistoryMobile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
            {(() => {
              const historyList = (patientVisitsByMobile[patientHistoryMobile] || []).slice().reverse();
              const latestRecord = historyList[0];
              const completedCount = historyList.filter((v) => v.status === 'completed').length;
              return (
                <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 text-left shadow-2xl border border-slate-200">
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-[10px] font-black uppercase border border-indigo-200">
                        <History className="w-3 h-3" />
                        <span>Patient Visit & Second-Sitting Record</span>
                      </span>
                      <h3 className="font-black text-lg text-[#0F2942] mt-1">
                        {latestRecord?.patient_name || 'Patient History'}
                      </h3>
                      <p className="text-xs text-slate-500 font-semibold">
                        Mobile: {latestRecord?.mobile || patientHistoryMobile} • Total Bookings: <strong>{historyList.length}</strong> • Completed Sittings: <strong>{completedCount}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPatientHistoryMobile(null)}
                      className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="max-h-[360px] overflow-y-auto space-y-2.5 pr-1">
                    {historyList.map((visit, idx) => (
                      <div
                        key={visit.id}
                        className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-black px-2 py-0.5 rounded bg-[#0F2942] text-white">
                              Sitting #{historyList.length - idx}
                            </span>
                            <span className="font-black text-xs text-[#0F2942]">#{visit.op_token}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                              visit.status === 'completed'
                                ? 'bg-emerald-100 text-emerald-900'
                                : visit.status === 'cancelled' || visit.status === 'rejected'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-teal-100 text-teal-900'
                            }`}>
                              {visit.status.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-slate-800">
                            {visit.treatment_name} • {visit.doctor_name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Slot: <strong>{visit.appointment_date}</strong> @ {visit.appointment_time} ({visit.shift})
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {(visit.status === 'booked' || visit.status === 'checked_in') && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(visit.id, 'waiting_lounge')}
                              disabled={updatingId === visit.id}
                              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-black"
                            >
                              Check In
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedSlipAppointment(visit)}
                            className="p-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700"
                            title="View OP Slip"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (latestRecord) {
                          setPatientHistoryMobile(null);
                          openWalkInForDate(todayIso, latestRecord);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Check-In / Confirm New Sitting Today</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPatientHistoryMobile(null)}
                      className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
                    >
                      Close
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Modal: Confirm Appointment Cancellation */}
        {cancelTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 text-left shadow-2xl border border-slate-200">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Confirm Appointment Cancellation</h3>
                    <p className="text-[11px] text-slate-500">Token #{cancelTarget.op_token}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  disabled={updatingId === cancelTarget.id}
                  className="p-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div><span className="text-slate-500">Patient:</span> <strong className="text-slate-900">{cancelTarget.patient_name}</strong> ({cancelTarget.mobile})</div>
                <div><span className="text-slate-500">Doctor:</span> <strong className="text-slate-900">{cancelTarget.doctor_name}</strong></div>
                <div><span className="text-slate-500">Slot:</span> <strong className="text-teal-700">{cancelTarget.appointment_date} @ {cancelTarget.appointment_time}</strong></div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Cancelling this appointment will mark token <strong>#{cancelTarget.op_token}</strong> as <strong>Cancelled</strong> and immediately free this time slot for other patients.
              </p>

              <form onSubmit={handleConfirmCancel} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Cancellation Reason (Optional)
                  </label>
                  <input
                    type="text"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="e.g. Patient requested reschedule / no longer able to visit"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCancelTarget(null)}
                    disabled={updatingId === cancelTarget.id}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition"
                  >
                    Keep Appointment
                  </button>
                  <button
                    type="submit"
                    disabled={updatingId === cancelTarget.id}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white text-xs font-black shadow-xs transition"
                  >
                    {updatingId === cancelTarget.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{updatingId === cancelTarget.id ? 'Cancelling...' : 'Confirm Cancellation'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Change Administrator Password */}
        {passwordModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 text-left shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-teal-600" />
                  <h3 className="font-black text-sm text-[#0F2942]">Update Administrator Password</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="p-1 rounded-xl bg-slate-100 text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {passwordError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  {passwordError}
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Current Password *</label>
                  <input
                    type="password"
                    required
                    value={passwordForm.current}
                    onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">New Password (min 8 chars) *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={passwordForm.next}
                    onChange={(e) => setPasswordForm({ ...passwordForm, next: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Confirm New Password *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={passwordForm.confirm}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPasswordModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={passwordSaving}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0F2942] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-black"
                  >
                    {passwordSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{passwordSaving ? 'Saving...' : 'Save Password'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </>
  );
};
