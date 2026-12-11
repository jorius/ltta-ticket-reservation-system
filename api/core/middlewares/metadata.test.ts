// packages
import { describe, expect, it } from 'vitest';

// middlewares
import { metadataMiddleware } from './metadata.ts';

// constants
import { UUID_PATTERN } from '../constants.ts';

// mocks
import {
  mockNext,
  mockRequest,
  mockResponse,
} from '../../test/mocks.ts';

const run = (headers: Record<string, string> = {}) => {
  const next = mockNext();
  const res = mockResponse();
  const json = res.json;

  metadataMiddleware(
    mockRequest({ headers }),
    res,
    next,
  );

  return {
    json,
    next,
    res,
  };
};

describe('metadataMiddleware', () => {
  it('should stamp object responses with a requestId and a timestamp', () => {
    const {
      json,
      next,
      res,
    } = run();

    res.json({ data: [] });

    expect(next).toHaveBeenCalled();
    expect(json).toHaveBeenCalledWith({
      data: [],
      metadata: {
        requestId: expect.stringMatching(UUID_PATTERN),
        timestamp: expect.any(String),
      },
    });
  });

  it('should leave non-object responses alone', () => {
    const { json, res } = run();

    res.json([1, 2]);

    expect(json).toHaveBeenCalledWith([1, 2]);
  });

  it('should reuse a valid incoming x-request-id', () => {
    const requestId = crypto.randomUUID();
    const { res } = run({ 'x-request-id': requestId });

    expect(res.setHeader).toHaveBeenCalledWith('X-Request-Id', requestId);
    expect(res.locals.requestId).toBe(requestId);
  });

  it('should make up a fresh id when the incoming x-request-id is junk', () => {
    const { res } = run({ 'x-request-id': '<script>' });

    expect(res.locals.requestId).not.toBe('<script>');
    expect(res.locals.requestId).toMatch(UUID_PATTERN);
  });
});
