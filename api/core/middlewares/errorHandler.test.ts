// packages
import { describe, expect, it, vi } from 'vitest';

// middlewares
import { globalErrorHandler } from './errorHandler.ts';

// mocks
import {
  mockNext,
  mockRequest,
  mockResponse,
} from '../../test/mocks.ts';

describe('globalErrorHandler', () => {
  it('should pass along the status and message of client errors', () => {
    const res = mockResponse();

    globalErrorHandler(
      {
        message: 'Bad JSON',
        status: 400,
      },
      mockRequest(),
      res,
      mockNext(),
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      error: true,
      msg: 'Bad JSON',
    }));
  });

  it('should hide unexpected errors behind a generic 500', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const res = mockResponse();

    globalErrorHandler(
      new Error('connection refused'),
      mockRequest(),
      res,
      mockNext(),
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ msg: 'Internal server error' }));
  });

  it('should hand off to next when the response is already on its way', () => {
    const error = new Error('late');
    const next = mockNext();
    const res = Object.assign(mockResponse(), { headersSent: true });

    globalErrorHandler(
      error,
      mockRequest(),
      res,
      next,
    );

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
  });
});
