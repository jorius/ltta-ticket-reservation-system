// packages
import { beforeEach, describe, expect, it, vi } from 'vitest';

// controllers
import { EventController } from './events.ts';

// test store
import { eventFixture } from '../test/fixtures.ts';
import {
  mockEventService,
  mockRequest,
  mockResponse,
} from '../test/mocks.ts';

const eventWithAvailability = {
  ...eventFixture,
  tiers: eventFixture.tiers.map((tier) => ({ ...tier, available: tier.fixedCapacity })),
};

describe('EventController', () => {
  let controller: EventController;
  let res: ReturnType<typeof mockResponse>;
  let service: ReturnType<typeof mockEventService>;

  beforeEach(() => {
    res = mockResponse();
    service = mockEventService();
    controller = new EventController(service);
  });

  it('GET /events should answer 200 with every event and its tier availability', async () => {
    vi.mocked(service.findAll).mockResolvedValue([eventWithAvailability]);

    await controller.get(mockRequest(), res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      data: [eventWithAvailability],
      error: false,
    });
  });

  it('GET /events/:id should answer 200 with the event', async () => {
    vi.mocked(service.findById).mockResolvedValue(eventWithAvailability);

    await controller.getById(mockRequest({ params: { id: eventFixture.id } }), res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      data: eventWithAvailability,
      error: false,
    });
  });

  it('GET /events/:id should answer 404 when the event is nowhere to be found', async () => {
    vi.mocked(service.findById).mockResolvedValue(null);

    await controller.getById(mockRequest({ params: { id: eventFixture.id } }), res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      data: null,
      error: true,
    }));
  });

  it('GET /events/:id should answer 400 when the id is not a uuid', async () => {
    await controller.getById(mockRequest({ params: { id: 'not-a-uuid' } }), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(service.findById).not.toHaveBeenCalled();
  });
});
