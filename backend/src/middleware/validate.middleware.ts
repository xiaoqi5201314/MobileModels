import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { HttpError } from './error-handler.middleware';

export const validate = (schema: z.ZodObject<z.ZodRawShape> | z.ZodEffects<z.ZodObject<z.ZodRawShape>>) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const messages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
        throw new HttpError(`Validation failed: ${messages.join(', ')}`, 400);
      }
      next(error);
    }
  };
};
