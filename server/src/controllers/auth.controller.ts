import { Request, Response, NextFunction } from 'express';
import { LoginSchema, ChangePasswordSchema } from '../validators/auth.validator.js';
import { AuthService } from '../services/auth.service.js';

export class AuthController {
  static login(req: Request, res: Response, next: NextFunction): void {
    try {
      const validated = LoginSchema.parse(req.body);
      const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;

      const result = AuthService.loginAdmin(validated.email, validated.password, ip);

      if (!result.success || !result.token) {
        res.status(401).json({
          success: false,
          error: result.error || 'Invalid administrator email or password.',
        });
        return;
      }

      // Secure, HttpOnly, SameSite cookie
      res.cookie('vdc_session', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        path: '/',
      });

      res.json({
        success: true,
        message: 'Welcome to Vijay\'s Dental Care Administration Command',
        user: result.user,
        token: result.token, // Also return in body for mobile/bearer clients
      });
    } catch (err) {
      next(err);
    }
  }

  static logout(req: Request, res: Response, next: NextFunction): void {
    try {
      const token = req.cookies?.vdc_session || req.headers.authorization?.replace(/^Bearer\s+/i, '');
      if (token) {
        AuthService.logout(token);
      }
      res.clearCookie('vdc_session', { path: '/' });
      res.json({ success: true, message: 'Logged out successfully.' });
    } catch (err) {
      next(err);
    }
  }

  static checkSession(req: Request, res: Response): void {
    if (!req.user) {
      res.status(401).json({ success: false, authenticated: false });
      return;
    }
    res.json({
      success: true,
      authenticated: true,
      user: req.user,
    });
  }

  static changePassword(req: Request, res: Response, next: NextFunction): void {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, error: 'Authentication required.' });
        return;
      }
      const validated = ChangePasswordSchema.parse(req.body);
      const result = AuthService.changePassword(req.user.id, validated.current_password, validated.new_password);

      if (!result.success) {
        res.status(400).json({ success: false, error: result.error });
        return;
      }

      res.json({ success: true, message: 'Password updated successfully.' });
    } catch (err) {
      next(err);
    }
  }
}
