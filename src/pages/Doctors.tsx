import React from 'react';
import { DoctorsScreen } from '../components/DoctorsScreen';
import { Doctor } from '../types';

interface DoctorsPageProps {
  onOpenBooking: (opts?: { doctorId?: string; date?: string; timeSlot?: string }) => void;
  selectedDoctorModal?: Doctor | null;
  onCloseModal?: () => void;
}

export const DoctorsPage: React.FC<DoctorsPageProps> = ({
  onOpenBooking,
  selectedDoctorModal,
  onCloseModal
}) => {
  return (
    <DoctorsScreen
      onOpenBooking={onOpenBooking}
      selectedDoctorModal={selectedDoctorModal}
      onCloseModal={onCloseModal}
    />
  );
};
