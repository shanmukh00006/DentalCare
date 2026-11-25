import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { MobileStickyBar } from './components/layout/MobileStickyBar';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { BookingWizardModal } from './components/booking/BookingWizardModal';

// Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { TreatmentsPage } from './pages/TreatmentsPage';
import { TreatmentDetailPage } from './pages/TreatmentDetailPage';
import { ContactPage } from './pages/ContactPage';
import { BookingPage } from './pages/BookingPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { PatientLoginPage } from './pages/PatientLoginPage';
import { PatientAppointmentsPage } from './pages/PatientAppointmentsPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  // Global Booking Wizard Modal state
  const [bookingModal, setBookingModal] = useState<{
    isOpen: boolean;
    initialTreatmentId?: string;
    initialDoctorId?: string;
  }>({
    isOpen: false,
    initialTreatmentId: undefined,
    initialDoctorId: undefined,
  });

  const handleOpenBookingModal = (treatmentId?: string, doctorId?: string) => {
    setBookingModal({
      isOpen: true,
      initialTreatmentId: treatmentId,
      initialDoctorId: doctorId,
    });
  };

  const handleCloseBookingModal = () => {
    setBookingModal((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans selection:bg-teal-500 selection:text-white pb-14 md:pb-0">
      <ScrollToTop />

      {/* Public Header - Hidden on Admin Dashboard */}
      {!isAdminRoute && (
        <Header onOpenBookingModal={() => handleOpenBookingModal()} />
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={<HomePage onOpenBookingModal={handleOpenBookingModal} />}
          />
          <Route
            path="/about"
            element={<AboutPage onOpenBookingModal={handleOpenBookingModal} />}
          />
          <Route
            path="/doctors"
            element={<DoctorsPage onOpenBookingModal={handleOpenBookingModal} />}
          />
          <Route
            path="/treatments"
            element={<TreatmentsPage onOpenBookingModal={handleOpenBookingModal} />}
          />
          <Route
            path="/treatments/:slug"
            element={<TreatmentDetailPage onOpenBookingModal={handleOpenBookingModal} />}
          />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/book-appointment" element={<BookingPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />

          {/* Patient Portal Routes */}
          <Route path="/patient/login" element={<PatientLoginPage />} />
          <Route path="/patient/appointments" element={<PatientAppointmentsPage />} />

          {/* Admin Command Portal Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

          {/* Fallback 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {/* Public Footer & Mobile Action Bar - Hidden on Admin Dashboard */}
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && (
        <MobileStickyBar onOpenBookingModal={() => handleOpenBookingModal()} />
      )}

      {/* Global Booking Wizard Modal */}
      <BookingWizardModal
        isOpen={bookingModal.isOpen}
        onClose={handleCloseBookingModal}
        initialTreatmentId={bookingModal.initialTreatmentId}
        initialDoctorId={bookingModal.initialDoctorId}
      />
    </div>
  );
};
export default App;
