import { Request, Response, NextFunction } from 'express';
import { logger } from '@utils/logger';

export class HttpError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  const status = err instanceof HttpError ? err.statusCode : 500;
  const message = err.message || 'Internal Server Error';

  if (status >= 500) {
    logger.error(message, { stack: err.stack });
  } else {
    logger.warn(message);
  }

  res.status(status).json({
    success: false,
    message,
  });
};
