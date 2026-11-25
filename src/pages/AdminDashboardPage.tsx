import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminDashboard } from '../components/AdminDashboard';
import { QueuePatient } from '../types';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [queue, setQueue] = useState<QueuePatient[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Check admin session
  useEffect(() => {
    const token = sessionStorage.getItem('vdc_admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    fetch('/api/admin/check-session', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (!data.authenticated) {
          sessionStorage.removeItem('vdc_admin_token');
          sessionStorage.removeItem('vdc_admin_email');
          navigate('/admin/login');
        } else {
          setIsAuthenticated(true);
          loadAppointments();
        }
      })
      .catch(() => {
        sessionStorage.removeItem('vdc_admin_token');
        navigate('/admin/login');
      });
  }, [navigate]);

  const loadAppointments = async () => {
    try {
      const res = await fetch('/api/appointments');
      const data = await res.json();
      if (data.success && data.appointments) {
        // Map AppointmentRecord to QueuePatient
        const mapped: QueuePatient[] = data.appointments.map((a: any) => ({
          id: a.id,
          bookingId: a.op_token,
          patientName: a.patient_name,
          patientPhone: a.patient_phone,
          age: a.age,
          gender: a.gender,
          treatmentName: a.treatment_name,
          doctorName: a.doctor_name,
          doctorId: a.doctor_id,
          slotTime: a.appointment_time,
          date: a.appointment_date,
          isUrgent: a.urgent_request,
          status: a.booking_status === 'waiting_lounge' ? 'checked_in' : (a.booking_status as any),
          chair: a.operatory_chair,
          notes: a.chief_complaint || a.notes,
          paymentMode: 'In-Clinic Payment (₹0 Advance)',
        }));
        setQueue(mapped);
      }
    } catch (err) {
      console.error('Failed to load appointments from server:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateQueueStatus = async (
    id: string,
    newStatus: 'booked' | 'checked_in' | 'in_chair' | 'completed'
  ) => {
    const token = sessionStorage.getItem('vdc_admin_token');
    const dbStatus = newStatus === 'checked_in' ? 'waiting_lounge' : newStatus === 'in_chair' ? 'in_dental_chair' : newStatus;

    // Optimistic UI update
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );

    try {
      await fetch(`/api/appointments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ booking_status: dbStatus }),
      });
      loadAppointments();
    } catch (err) {
      console.error('Failed to patch appointment status:', err);
    }
  };

  const handleAddWalkIn = async (patient: QueuePatient) => {
    const token = sessionStorage.getItem('vdc_admin_token');
    try {
      const res = await fetch('/api/appointments/walkin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          patient_name: patient.patientName,
          patient_phone: patient.patientPhone,
          age: patient.age,
          gender: patient.gender,
          doctor_name: patient.doctorName,
          doctor_id: patient.doctorId,
          treatment_name: patient.treatmentName,
          appointment_date: patient.date,
          appointment_time: patient.slotTime,
          chief_complaint: patient.notes,
          urgent_request: patient.isUrgent,
          operatory_chair: patient.chair,
        }),
      });
      const data = await res.json();
      if (data.success) {
        loadAppointments();
      }
    } catch (err) {
      console.error('Failed to add walk-in patient:', err);
    }
  };

  const handleAttachReport = (
    patientId: string,
    report: { title: string; type: 'xray' | 'prescription' | '3dscan'; url: string }
  ) => {
    setQueue((prev) =>
      prev.map((item) => {
        if (item.id === patientId) {
          const existingReports = item.reports || [];
          return {
            ...item,
            reports: [
              ...existingReports,
              {
                id: `rep-${Date.now()}`,
                type: report.type,
                title: report.title,
                date: 'Just now',
                url: report.url,
              },
            ],
          };
        }
        return item;
      })
    );
  };

  const handleLogout = async () => {
    const token = sessionStorage.getItem('vdc_admin_token');
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // safe fallback
    }
    sessionStorage.removeItem('vdc_admin_token');
    sessionStorage.removeItem('vdc_admin_email');
    navigate('/admin/login');
  };

  if (isAuthenticated === null || isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-bold text-slate-600">Verifying administrator security session...</p>
      </div>
    );
  }

  return (
    <div className="py-6">
      <AdminDashboard
        queue={queue}
        onUpdateQueueStatus={handleUpdateQueueStatus}
        onAddWalkIn={handleAddWalkIn}
        onAttachReport={handleAttachReport}
        onLogout={handleLogout}
        onRefreshQueue={loadAppointments}
      />
    </div>
  );
};
