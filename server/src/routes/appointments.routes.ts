import { Router } from 'express';
import { AppointmentController } from '../controllers/appointment.controller.js';
import { bookingRateLimiter } from '../middleware/rateLimiter.middleware.js';

const router = Router();

// Public Slot-based Booking (Rate limited)
router.post('/', bookingRateLimiter, AppointmentController.book);

// Dynamic Available Time Slots Generator
router.get('/slots', AppointmentController.getSlots);

// Public/Patient Token Lookup
router.get('/:token', AppointmentController.getByToken);

// Hospital-Grade Watermarked OP Slip PDF Download
router.get('/:token/pdf', AppointmentController.downloadPDF);

// Calendar .ics Invite Download
router.get('/:token/ics', AppointmentController.downloadICS);

export default router;
