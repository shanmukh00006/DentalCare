import { z } from 'zod';

export const IndianMobileRegex = /^[6-9]\d{9}$/;

export const BookAppointmentSchema = z.object({
  patient_name: z
    .string()
    .min(2, 'Patient name must be at least 2 characters')
    .max(100, 'Patient name cannot exceed 100 characters')
    .trim(),
  mobile: z
    .string()
    .trim()
    .transform((val) => val.replace(/\D/g, '').slice(-10))
    .refine((val) => IndianMobileRegex.test(val), {
      message: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9',
    }),
  age: z
    .coerce
    .number()
    .int('Age must be a whole number')
    .min(1, 'Age must be at least 1')
    .max(120, 'Age cannot exceed 120'),
  gender: z.enum(['Male', 'Female', 'Other'], {
    errorMap: () => ({ message: 'Gender must be Male, Female, or Other' }),
  }),
  email: z
    .string()
    .email('Invalid email address')
    .optional()
    .or(z.literal(''))
    .transform((val) => (val ? val.trim().toLowerCase() : undefined)),
  doctor_id: z.string().min(1, 'Consulting doctor is required'),
  treatment_id: z.string().min(1, 'Treatment or consultation option is required'),
  appointment_date: z.string().min(4, 'Appointment date is required'),
  appointment_time: z.string().min(2, 'Appointment time is required'),
  shift: z.enum(['morning', 'evening'], {
    errorMap: () => ({ message: 'Shift must be either morning or evening' }),
  }),
  is_custom_timing: z.boolean().default(false),
  is_urgent: z.boolean().default(false),
  chief_complaint: z.string().max(500, 'Complaint notes cannot exceed 500 characters').optional().or(z.literal('')),
  notes: z.string().max(500).optional(),
  idempotency_key: z.string().optional(),
  consent_privacy: z.boolean().refine((val) => val === true, {
    message: 'Privacy and data processing consent is required',
  }),
});

export const WalkInAppointmentSchema = z.object({
  patient_name: z.string().min(2).max(100).trim(),
  mobile: z
    .string()
    .trim()
    .transform((val) => val.replace(/\D/g, '').slice(-10))
    .refine((val) => IndianMobileRegex.test(val), {
      message: 'Valid 10-digit Indian mobile number required',
    }),
  age: z.coerce.number().int().min(1).max(120),
  gender: z.enum(['Male', 'Female', 'Other']),
  email: z.string().email().optional().or(z.literal('')),
  doctor_id: z.string().min(1),
  treatment_id: z.string().min(1),
  appointment_date: z.string().min(4),
  appointment_time: z.string().min(2),
  shift: z.enum(['morning', 'evening']),
  operatory_chair: z.string().default('Dental Chair 1'),
  chief_complaint: z.string().max(500).optional(),
  is_urgent: z.boolean().default(false),
});

export const UpdateStatusSchema = z.object({
  status: z.enum([
    'pending_approval',
    'booked',
    'checked_in',
    'waiting_lounge',
    'in_chair',
    'completed',
    'cancelled',
    'rejected',
    'no_show',
  ]),
  operatory_chair: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export const ApproveCustomRequestSchema = z.object({
  appointment_date: z.string().min(4),
  appointment_time: z.string().min(2),
  shift: z.enum(['morning', 'evening']),
  operatory_chair: z.string().default('Dental Chair 1'),
  doctor_id: z.string().optional(),
  notes: z.string().max(500).optional(),
});
