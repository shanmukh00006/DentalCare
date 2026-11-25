export interface Doctor {
  id: string;
  name: string;
  degrees: string;
  specialty: string;
  experienceYears: number;
  rating: number;
  reviewsCount: number;
  image: string;
  liveStatus: 'available' | 'in_operatory' | 'next_slot' | 'off_duty';
  statusText: string;
  nextSlotText: string;
  bio: string;
  keyExpertise: string[];
  weeklySchedule: {
    day: string;
    isToday?: boolean;
    morningShifts: string[];
    eveningShifts: string[];
  }[];
}

export interface Treatment {
  id: string;
  title: string;
  category: string;
  categoryLabel: string;
  icon: string;
  shortDesc: string;
  fullOverview: string;
  whoNeedsIt: string[];
  procedureSteps: {
    step: string;
    title: string;
    description: string;
    duration: string;
  }[];
  doctorsAvailable: string;
}

export interface SymptomGuide {
  id: string;
  label: string;
  icon: string;
  treatmentId: string;
  treatmentTitle: string;
  estimatedVisitTime: string;
  keyHighlight: string;
}

export interface SmileTransformation {
  id: string;
  title: string;
  tag: string;
  treatmentName: string;
  patientAge: number;
  duration: string;
  beforeImg: string;
  afterImg: string;
  caseSummary: string;
}

export interface QueuePatient {
  id: string;
  bookingId: string;
  patientName: string;
  patientPhone: string;
  age: number;
  gender: string;
  treatmentName: string;
  doctorName: string;
  doctorId: string;
  slotTime: string;
  date: string;
  isUrgent: boolean;
  status: 'booked' | 'checked_in' | 'in_chair' | 'completed';
  chair: string;
  notes?: string;
  allergies?: string;
  paymentMode?: string;
  reports?: {
    id: string;
    type: 'xray' | 'prescription' | '3dscan';
    title: string;
    date: string;
    url: string;
  }[];
}

export interface ClinicRoom {
  id: string;
  title: string;
  category: string;
  image: string;
  description: string;
  specs: string[];
}
