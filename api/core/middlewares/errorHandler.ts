// packages
import type { ErrorRequestHandler, Response, Request, NextFunction } from 'express';

export const globalErrorHandler: ErrorRequestHandler = (
  err,
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.headersSent) {
    return next(err);
  }

  const status: number = err.status ?? 500;

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    data: null,
    details: err.details ?? undefined,
    error: true,
    msg: status >= 500 ? 'Internal server error' : err.message,
  });
};
