import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// All administrative routes require verified session authentication
router.use(requireAuth);

// Filtered Queue
router.get('/appointments', AdminController.getAppointments);

// 6 Operational KPI Cards
router.get('/stats', AdminController.getKPIStats);

// 1-Click Status Progression & Cancellation
router.patch('/appointments/:id/status', AdminController.updateStatus);
router.patch('/appointments/:id', AdminController.updateStatus);

// In-Clinic Walk-In Admission
router.post('/walkin', AdminController.createWalkIn);

// Custom Request Approval & Rejection
router.post('/appointments/:id/approve', AdminController.approveCustomRequest);
router.post('/appointments/:id/reject', AdminController.rejectCustomRequest);

// Sanitized CSV Export
router.get('/export-csv', AdminController.exportCSV);

export default router;
