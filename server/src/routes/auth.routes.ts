import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { loginRateLimiter } from '../middleware/rateLimiter.middleware.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// Administrator Login (Strict rate limit)
router.post('/login', loginRateLimiter, AuthController.login);

// Session Termination
router.post('/logout', AuthController.logout);

// Session Check
router.get('/session', requireAuth, AuthController.checkSession);

// Password Update
router.post('/change-password', requireAuth, AuthController.changePassword);

export default router;
