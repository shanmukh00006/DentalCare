import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileStickyFooter } from './components/MobileStickyFooter';
import { BookingWizardModal } from './components/BookingWizardModal';
import { PatientPortalModal } from './components/PatientPortalModal';
import { EmergencyModal } from './components/EmergencyModal';
import { WhatsAppChatModal } from './components/WhatsAppChatModal';
import { HomePage } from './pages/Home';
import { AboutPage } from './pages/About';
import { DoctorsPage } from './pages/Doctors';
import { TreatmentsPage } from './pages/Treatments';
import { ContactPage } from './pages/Contact';
import { BookingPage } from './pages/Booking';
import { AdminLoginPage } from './pages/AdminLogin';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { INITIAL_QUEUE } from './data/mockData';
import { QueuePatient, Treatment, Doctor } from './types';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

function MainLayout() {
  const location = useLocation();
  const isAdminDashboard = location.pathname.startsWith('/admin/dashboard');
  const isAdminLogin = location.pathname === '/admin/login';

  const [queue, setQueue] = useState<QueuePatient[]>(INITIAL_QUEUE);

  // Global Modal States
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [bookingInitialData, setBookingInitialData] = useState<{
    treatmentId?: string;
    doctorId?: string;
    date?: string;
    isUrgent?: boolean;
  }>({});

  const [selectedTreatmentModal, setSelectedTreatmentModal] = useState<Treatment | null>(null);
  const [selectedDoctorModal, setSelectedDoctorModal] = useState<Doctor | null>(null);
  const [isLoginOpen, setIsLoginOpen] = useState<boolean>(false);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState<boolean>(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const handleOpenBooking = (opts?: {
    treatmentId?: string;
    doctorId?: string;
    date?: string;
    isUrgent?: boolean;
  }) => {
    setBookingInitialData(opts || {});
    setIsBookingOpen(true);
  };

  const handleAppointmentBooked = (newAppointment: QueuePatient) => {
    setQueue((prev) => [newAppointment, ...prev]);
    showToast(`Appointment ${newAppointment.bookingId} booked and confirmed!`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <ScrollToTop />

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-24 right-4 z-50 bg-[#0F2942] text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl border border-teal-500/40 flex items-center gap-2.5 animate-in slide-in-from-top-4">
          <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Global Navbar (Shown on all pages except full-screen admin dashboard) */}
      {!isAdminDashboard && (
        <Navbar
          onOpenBooking={() => handleOpenBooking()}
          onOpenLogin={() => setIsLoginOpen(true)}
          onOpenEmergency={() => setIsEmergencyOpen(true)}
          queueCount={queue.filter((q) => q.status !== 'completed').length}
        />
      )}

      {/* Main Content Router */}
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onOpenBooking={handleOpenBooking}
                onSelectDoctor={(doctor) => setSelectedDoctorModal(doctor)}
                onSelectTreatment={(treatment) => setSelectedTreatmentModal(treatment)}
              />
            }
          />
          <Route
            path="/about"
            element={<AboutPage onOpenBooking={() => handleOpenBooking()} />}
          />
          <Route
            path="/doctors"
            element={
              <DoctorsPage
                onOpenBooking={handleOpenBooking}
                selectedDoctorModal={selectedDoctorModal}
                onCloseModal={() => setSelectedDoctorModal(null)}
              />
            }
          />
          <Route
            path="/treatments"
            element={
              <TreatmentsPage
                onOpenBooking={handleOpenBooking}
                selectedTreatmentModal={selectedTreatmentModal}
                onCloseModal={() => setSelectedTreatmentModal(null)}
                onSelectTreatmentModal={(t) => setSelectedTreatmentModal(t)}
              />
            }
          />
          <Route
            path="/contact"
            element={<ContactPage onOpenBooking={() => handleOpenBooking()} />}
          />
          <Route
            path="/book-appointment"
            element={<BookingPage />}
          />
          <Route
            path="/admin/login"
            element={<AdminLoginPage />}
          />
          <Route
            path="/admin/dashboard"
            element={<AdminDashboardPage />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Global Footer (Public views) */}
      {!isAdminDashboard && !isAdminLogin && (
        <Footer
          onOpenBooking={() => handleOpenBooking()}
          onOpenLogin={() => setIsLoginOpen(true)}
          onOpenEmergency={() => setIsEmergencyOpen(true)}
        />
      )}

      {/* Mobile Sticky Footer Bar */}
      {!isAdminDashboard && !isAdminLogin && (
        <MobileStickyFooter
          onOpenBooking={() => handleOpenBooking()}
          onOpenEmergency={() => setIsEmergencyOpen(true)}
          onOpenWhatsApp={() => setIsWhatsAppOpen(true)}
        />
      )}

      {/* GLOBAL MODALS */}

      {/* 1. Slot-Based Booking Wizard Modal */}
      <BookingWizardModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        initialTreatmentId={bookingInitialData.treatmentId}
        initialDoctorId={bookingInitialData.doctorId}
        initialDate={bookingInitialData.date}
        onAppointmentBooked={handleAppointmentBooked}
      />

      {/* 2. Patient Health Portal (10-Digit OTP Login & OP History) */}
      <PatientPortalModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        userAppointments={queue}
        onOpenBooking={() => {
          setIsLoginOpen(false);
          handleOpenBooking();
        }}
      />

      {/* 3. Emergency Triage Modal */}
      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
        onOpenBooking={(opts) => {
          setIsEmergencyOpen(false);
          handleOpenBooking({ isUrgent: true, ...opts });
        }}
      />

      {/* 4. WhatsApp Help Desk Modal */}
      <WhatsAppChatModal
        isOpen={isWhatsAppOpen}
        onClose={() => setIsWhatsAppOpen(false)}
        onOpenBooking={() => {
          setIsWhatsAppOpen(false);
          handleOpenBooking();
        }}
      />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <MainLayout />
    </BrowserRouter>
  );
}
export default App;
