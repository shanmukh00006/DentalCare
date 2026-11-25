import { z } from 'zod';
import { IndianMobileRegex } from './appointment.validator.js';

export const ContactMessageSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).trim(),
  mobile: z
    .string()
    .trim()
    .transform((val) => val.replace(/\D/g, '').slice(-10))
    .refine((val) => IndianMobileRegex.test(val), {
      message: 'Valid 10-digit Indian mobile number is required',
    }),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  message: z.string().min(5, 'Message must be at least 5 characters').max(1000, 'Message cannot exceed 1000 characters').trim(),
  // Honeypot field for anti-spam bots
  website_url_hp: z.string().optional(),
});
