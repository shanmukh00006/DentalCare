import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Handle Zod Validation Errors cleanly
  if (err instanceof ZodError) {
    const issues = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    res.status(400).json({
      success: false,
      error: issues[0]?.message || 'Invalid input data provided.',
      validationErrors: issues,
    });
    return;
  }

  // Handle SQLite / PostgreSQL constraint collisions or slot conflict
  const errMessage = String(err?.message || '');
  if (
    err?.code === 'SLOT_ALREADY_BOOKED' ||
    err?.code === '23505' ||
    errMessage.includes('UNIQUE constraint failed') ||
    errMessage.includes('idx_unique_active_slot') ||
    errMessage.includes('already reserved')
  ) {
    res.status(409).json({
      success: false,
      error: 'This appointment slot was just reserved by another patient. Please pick another available time slot.',
      code: 'SLOT_ALREADY_BOOKED',
    });
    return;
  }

  console.error('❌ [SERVER ERROR]', err);

  res.status(500).json({
    success: false,
    error: 'An unexpected internal error occurred. Please try again or contact hospital reception.',
  });
}
