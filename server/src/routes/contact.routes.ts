import { Router } from 'express';
import { ContactController } from '../controllers/contact.controller.js';
import { contactRateLimiter } from '../middleware/rateLimiter.middleware.js';

const router = Router();

// Submit contact / inquiry form (rate limited + honeypot protected)
router.post('/', contactRateLimiter, ContactController.submit);

export default router;
