// packages
import moment from 'moment';
import type { Request, Response, NextFunction } from 'express';
import type { RequestHandler } from 'express';
import { randomUUID } from 'node:crypto';

// constants
import { UUID_PATTERN } from '../constants.ts';

export const metadataMiddleware: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const incomingRequestId = req.get('x-request-id');
  const isRequestIdValid = incomingRequestId && incomingRequestId.match(UUID_PATTERN);
  const requestId = incomingRequestId && isRequestIdValid ? incomingRequestId : randomUUID();

  res.locals.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const json = res.json.bind(res);

  res.json = (body?: unknown) => {
    const isPlainObject = typeof body === 'object' && body !== null && !Array.isArray(body);

    if (!isPlainObject) {
      return json(body);
    }

    return json({
      ...body,
      metadata: {
        requestId,
        timestamp: moment().toISOString(),
      },
    });
  };

  next();
};
