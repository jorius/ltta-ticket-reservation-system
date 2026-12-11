// packages
import type { RequestHandler, Request, Response, NextFunction } from 'express';
import { z } from 'zod';

// contracts
type Source = 'body' | 'params' | 'query';

export const validateData = (schema: z.ZodType, source: Source = 'body'): RequestHandler =>
  (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const validationResult = schema.safeParse(req[source]);

    if (!validationResult.success) {
      return res.status(400).json({
        data: null,
        details: z.flattenError(validationResult.error).fieldErrors,
        error: true,
        msg: 'Invalid request body',
      });
    }

    if (source === 'body') {
      req.body = validationResult.data;
    }

    next();
  };
