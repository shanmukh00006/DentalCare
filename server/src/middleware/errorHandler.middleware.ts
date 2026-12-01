import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const reqId = req.id || 'req_unknown';

  // Handle Zod Validation Errors cleanly
  if (err instanceof ZodError) {
    const issues = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    console.warn(`⚠️ [VALIDATION REJECTED] [REQ:${reqId}]`, issues);

    res.status(400).json({
      success: false,
      error: issues[0]?.message || 'Invalid input data provided.',
      validationErrors: issues,
      requestId: reqId,
    });
    return;
  }

  // Handle malformed JSON body
  if (err instanceof SyntaxError && 'body' in err && (err as any).status === 400) {
    res.status(400).json({
      success: false,
      error: 'Malformed JSON payload provided in request body.',
      requestId: reqId,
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
    console.warn(`⚠️ [SLOT CONFLICT] [REQ:${reqId}] Appointment slot double-booking blocked by DB constraint.`);

    res.status(409).json({
      success: false,
      error: 'This appointment slot was just reserved by another patient. Please pick another available time slot.',
      code: 'SLOT_ALREADY_BOOKED',
      requestId: reqId,
    });
    return;
  }

  // Handle explicit 4xx domain errors thrown by services
  if (typeof err?.statusCode === 'number' && err.statusCode >= 400 && err.statusCode < 500) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message || 'Invalid request.',
      ...(err.code ? { code: err.code } : {}),
      requestId: reqId,
    });
    return;
  }

  // Log full stack trace on the server side only
  console.error(`❌ [SERVER ERROR] [REQ:${reqId}] ${req.method} ${req.originalUrl}`);
  console.error(err?.stack || err);

  // Return safe generic message plus requestId to client
  res.status(500).json({
    success: false,
    error: 'An unexpected internal error occurred while processing your request. Please try again or contact hospital reception at +91 95509 54235.',
    requestId: reqId,
  });
}
