// packages
import { describe, expect, it, vi } from 'vitest';

// middlewares
import { validateData } from './validateData.ts';

// validators
import { createReservationBodySchema } from '../../routes/reservations.ts';
import { eventsParamSchema } from '../../routes/events.ts';

// mocks
import {
  mockNext,
  mockRequest,
  mockResponse,
} from '../../test/mocks.ts';

vi.mock('../../database/postgres.ts', () => ({ prisma: {} }));

const validBody = {
  eventId: crypto.randomUUID(),
  quantity: 2,
  tierId: crypto.randomUUID(),
  customer: {
    email: 'jane@example.com',
    name: '  Jane Doe  ',
  },
};

describe('validateData', () => {
  it('should let a valid body through, already parsed', () => {
    const next = mockNext();
    const req = mockRequest({ body: validBody });

    validateData(createReservationBodySchema)(
      req as never,
      mockResponse(),
      next,
    );

    expect(next).toHaveBeenCalled();
    expect(req.body.customer.name).toBe('Jane Doe');
  });

  it('should answer 400 with a message per field when the body is invalid', () => {
    const next = mockNext();
    const res = mockResponse();

    validateData(createReservationBodySchema)(
      mockRequest({
        body: {
          eventId: 'nope',
          quantity: 0,
          tierId: validBody.tierId,
          customer: {
            email: 'not-an-email',
            name: 'Jo',
          },
        },
      }),
      res,
      next,
    );

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      error: true,
      details: expect.objectContaining({
        customer: expect.any(Array),
        eventId: expect.any(Array),
        quantity: expect.any(Array),
      }),
    }));
  });

  it('should validate params when asked to', () => {
    const next = mockNext();
    const res = mockResponse();

    validateData(eventsParamSchema, 'params')(
      mockRequest({ params: { id: 'abc' } }),
      res,
      next,
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ details: { id: expect.any(Array) } }));
  });

  it('should let valid params through without touching the body', () => {
    const next = mockNext();
    const req = mockRequest({
      body: { untouched: true },
      params: { id: crypto.randomUUID() },
    });

    validateData(eventsParamSchema, 'params')(
      req,
      mockResponse(),
      next,
    );

    expect(next).toHaveBeenCalled();
    expect(req.body).toEqual({ untouched: true });
  });
});
