// packages
import { beforeEach, describe, expect, it, vi } from 'vitest';

// services
import { EventService } from './event.ts';

// fixtures
import { eventFixture, tierFixture } from '../test/fixtures.ts';

// mocks
import {
  mockEventsRepository,
  mockOrdersRepository,
  mockReservationsRepository,
} from '../test/mocks.ts';

describe('EventService', () => {
  let eventsRepository: ReturnType<typeof mockEventsRepository>;
  let ordersRepository: ReturnType<typeof mockOrdersRepository>;
  let reservationsRepository: ReturnType<typeof mockReservationsRepository>;
  let service: EventService;

  const stubTotals = (confirmed: number, held: number) => {
    vi.mocked(ordersRepository.getOrdersConfirmedByTiers).mockResolvedValue(new Map([[tierFixture.id, confirmed]]));
    vi.mocked(reservationsRepository.totalReservationsHeldByTiers).mockResolvedValue(new Map([[tierFixture.id, held]]));
  };

  beforeEach(() => {
    eventsRepository = mockEventsRepository();
    ordersRepository = mockOrdersRepository();
    reservationsRepository = mockReservationsRepository();
    service = new EventService(
      eventsRepository,
      ordersRepository,
      reservationsRepository,
    );
  });

  it('findAll should return events with availability per tier', async () => {
    vi.mocked(eventsRepository.findAll).mockResolvedValue([eventFixture]);
    stubTotals(0, 0);

    const [event] = await service.findAll();

    expect(event.tiers[0].available).toBe(tierFixture.fixedCapacity);
  });

  it('findById should return the event with availability per tier', async () => {
    vi.mocked(eventsRepository.findById).mockResolvedValue(eventFixture);
    stubTotals(0, 0);

    const event = await service.findById(eventFixture.id);

    expect(event?.id).toBe(eventFixture.id);
    expect(event?.tiers[0].available).toBe(tierFixture.fixedCapacity);
  });

  it('findById should return null when the event is nowhere to be found', async () => {
    vi.mocked(eventsRepository.findById).mockResolvedValue(null);

    expect(await service.findById(eventFixture.id)).toBeNull();
    expect(ordersRepository.getOrdersConfirmedByTiers).not.toHaveBeenCalled();
  });

  it('should count both confirmed orders and active holds against availability', async () => {
    vi.mocked(eventsRepository.findById).mockResolvedValue(eventFixture);
    stubTotals(5, 3);

    const event = await service.findById(eventFixture.id);

    expect(event?.tiers[0].available).toBe(12);
  });

  it('should treat untouched tiers as fully available', async () => {
    vi.mocked(eventsRepository.findAll).mockResolvedValue([eventFixture]);
    vi.mocked(ordersRepository.getOrdersConfirmedByTiers).mockResolvedValue(new Map());
    vi.mocked(reservationsRepository.totalReservationsHeldByTiers).mockResolvedValue(new Map());

    const [event] = await service.findAll();

    expect(event.tiers[0].available).toBe(tierFixture.fixedCapacity);
  });
});
