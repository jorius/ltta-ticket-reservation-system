// packages
import type { Event } from '../../contracts/domain/event.ts';
import type { Prisma, PrismaClient } from '../../src/generated/prisma/client.ts';

type EventRow = Prisma.EventGetPayload<{ include: { tiers: { omit: { eventId: true } } } }>;

const toEvent = (row: EventRow): Event => ({
  ...row,
  tiers: row.tiers.map((tier) => ({ ...tier, price: tier.price.toNumber() })),
});

export class EventsRepository {
  private readonly db: PrismaClient;
  constructor(db: PrismaClient) {
    this.db = db;
  }

  async findAll(): Promise<Event[]> {
    const rows = await this.db.event.findMany({
      include: { tiers: { omit: { eventId: true } } },
      orderBy: { date: 'asc' },
      relationLoadStrategy: 'join',
    });

    return rows.map(toEvent);
  }

  async findById(id: string): Promise<Event | null> {
    const row = await this.db.event.findUnique({
      where: { id },
      include: {
        tiers: { omit: { eventId: true } },
      },
    });

    return row ? toEvent(row) : null;
  }
}
