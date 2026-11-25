import { Router } from 'express';
import { query } from '../db/index.js';

const router = Router();

// Get active resident doctors
router.get('/doctors', (req, res) => {
  const doctors = query(
    'SELECT id, name, qualification, experience_years, specialty, email, bio FROM doctors WHERE is_active = 1 ORDER BY experience_years DESC'
  );
  res.json({ success: true, count: doctors.length, doctors });
});

// Get clinical treatments (General Consultation + 6 core treatments)
router.get('/treatments', (req, res) => {
  const treatments = query(
    'SELECT id, name, slug, short_desc, full_desc, is_default, is_core FROM treatments ORDER BY is_default DESC, id ASC'
  );
  res.json({ success: true, count: treatments.length, treatments });
});

// Get clinic schedules
router.get('/schedules', (req, res) => {
  const schedules = query(
    'SELECT * FROM clinic_schedules WHERE is_active = 1 ORDER BY day_of_week ASC, shift ASC'
  );
  res.json({ success: true, schedules });
});

export default router;
