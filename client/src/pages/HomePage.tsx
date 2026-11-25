import React from 'react';
import { Helmet } from 'react-helmet-async';
import { HeroSection } from '../components/home/HeroSection';
import { HighlightsSection } from '../components/home/HighlightsSection';
import { AboutSection } from '../components/home/AboutSection';
import { DoctorsSection } from '../components/home/DoctorsSection';
import { TreatmentsSection } from '../components/home/TreatmentsSection';
import { WhyChooseUsSection } from '../components/home/WhyChooseUsSection';
import { CtaSection } from '../components/home/CtaSection';
import { TestimonialsSection } from '../components/home/TestimonialsSection';
import { LocationSection } from '../components/home/LocationSection';
import { CLINIC_DETAILS } from '../constants/clinic';

interface HomePageProps {
  onOpenBookingModal: (treatmentId?: string, doctorId?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onOpenBookingModal }) => {
  return (
    <>
      <Helmet>
        <title>{CLINIC_DETAILS.name} — Advanced Dental Care & Implant Centre | Addanki</title>
        <meta
          name="description"
          content="Official website of VIJAY'S DENTAL CARE in Addanki, AP. Experienced resident specialists Dr. Jaganmohanarao Velaga (14+ yrs) & Dr. Kilaru Gayathri (9+ yrs). Instant slot booking with ₹0 advance."
        />
        <link rel="canonical" href="https://vijaydentalcare.com/" />
      </Helmet>

      {/* 10 Sections strictly in requested order */}
      <div className="space-y-4">
        {/* 1. Hero */}
        <HeroSection onOpenBookingModal={() => onOpenBookingModal()} />

        {/* 2. Highlights */}
        <HighlightsSection />

        {/* 3. About */}
        <AboutSection />

        {/* 4. Our Doctors */}
        <DoctorsSection onOpenBookingModal={(docId) => onOpenBookingModal(undefined, docId)} />

        {/* 5. Our Treatments */}
        <TreatmentsSection onOpenBookingModal={(trId) => onOpenBookingModal(trId)} />

        {/* 6. Why Choose Us */}
        <WhyChooseUsSection />

        {/* 7. Appointment CTA */}
        <CtaSection onOpenBookingModal={() => onOpenBookingModal()} />

        {/* 8. Testimonials */}
        <TestimonialsSection />

        {/* 9. Location & Directions */}
        <LocationSection />
      </div>
    </>
  );
};
