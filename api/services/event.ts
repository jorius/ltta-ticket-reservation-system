// contracts
import type { Event, EventWithAvailability } from '../contracts/domain/event.ts';

// repositories
import type { EventsRepository } from '../database/repository/events.ts';
import type { OrdersRepository } from '../database/repository/orders.ts';
import type { ReservationsRepository } from '../database/repository/reservations.ts';

export class EventService {
  private readonly ordersRepository: OrdersRepository;
  private readonly repository: EventsRepository;
  private readonly reservationsRepository: ReservationsRepository;

  constructor(
    eventsRepository: EventsRepository,
    ordersRepository: OrdersRepository,
    reservationsRepository: ReservationsRepository,
  ) {
    this.ordersRepository = ordersRepository;
    this.repository = eventsRepository;
    this.reservationsRepository = reservationsRepository;
  }

  findAll = async (): Promise<EventWithAvailability[]> => {
    const events = await this.repository.findAll();
    return this.withAvailability(events);
  }

  findById = async (id: string): Promise<EventWithAvailability | null> => {
    const event = await this.repository.findById(id);

    if (!event) {
      return null;
    }

    const [eventWithAvailability] = await this.withAvailability([event]);
    return eventWithAvailability;
  }

  private withAvailability = async (events: Event[]): Promise<EventWithAvailability[]> => {
    const tierIds = events.flatMap((event) => event.tiers.map((tier) => tier.id));

    const [confirmedByTier, heldByTier] = await Promise.all([
      this.ordersRepository.getOrdersConfirmedByTiers(tierIds),
      this.reservationsRepository.totalReservationsHeldByTiers(tierIds),
    ]);

    return events.map((event) => ({
      ...event,
      tiers: event.tiers.map((tier) => ({
        ...tier,
        available: tier.fixedCapacity - (confirmedByTier.get(tier.id) ?? 0) - (heldByTier.get(tier.id) ?? 0),
      })),
    }));
  }
}
