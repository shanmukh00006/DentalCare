import { Router } from 'express';
import { PatientController } from '../controllers/patient.controller.js';

const router = Router();

// SMS / Alternative verification availability
router.get('/status', PatientController.getVerificationStatus);

// Verified appointment history lookup
router.get('/appointments', PatientController.getAppointments);
router.post('/appointments', PatientController.getAppointments);

export default router;
