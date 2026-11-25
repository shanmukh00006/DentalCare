import React from 'react';
import { TreatmentsScreen } from '../components/TreatmentsScreen';
import { Treatment } from '../types';

interface TreatmentsPageProps {
  onOpenBooking: (opts?: { treatmentId?: string }) => void;
  selectedTreatmentModal?: Treatment | null;
  onCloseModal?: () => void;
  onSelectTreatmentModal?: (treatment: Treatment) => void;
}

export const TreatmentsPage: React.FC<TreatmentsPageProps> = ({
  onOpenBooking,
  selectedTreatmentModal,
  onCloseModal,
  onSelectTreatmentModal
}) => {
  return (
    <TreatmentsScreen
      onOpenBooking={onOpenBooking}
      selectedTreatmentModal={selectedTreatmentModal}
      onCloseModal={onCloseModal}
      onSelectTreatmentModal={onSelectTreatmentModal}
    />
  );
};
