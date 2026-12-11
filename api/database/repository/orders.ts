// packages
import type { Order } from '../../contracts/domain/order.ts';
import type { Customer } from '../../contracts/domain/customer.ts';
import type { Prisma, PrismaClient } from '../../src/generated/prisma/client.ts';

// shared select query
const eventSelect = {
  date: true,
  id: true,
  location: true,
  name: true,
} satisfies Prisma.EventSelect;

export class OrdersRepository {
  private readonly db: PrismaClient;
  constructor(db: PrismaClient) {
    this.db = db;
  }

  async createOrder(
    reservationId: string,
    tierId: string,
    quantity: number,
    customer: Customer,
    db: Prisma.TransactionClient = this.db, // pass the lock's tx: an insert on another connection waits on that lock forever
  ): Promise<Order> {
    const tier = await db.tier.findUniqueOrThrow({
      include: { event: { select: eventSelect } },
      where: { id: tierId },
    });

    const order = await db.order.create({
      omit: { tierId: true },
      data: {
        customerEmail: customer.email,
        customerName: customer.name,
        quantity,
        reservationId,
        tierId,
        totalPrice: tier.price.mul(quantity),
        unitPrice: tier.price,
      },
    });

    return {
      ...order,
      event: tier.event,
      totalPrice: order.totalPrice.toNumber(),
      unitPrice: order.unitPrice.toNumber(),
      tier: {
        id: tier.id,
        name: tier.name,
        price: tier.price.toNumber(),
      },
    };
  }

  async getOrdersConfirmedByTiers(tierIds: string[]): Promise<Map<string, number>> {
    const rows = await this.db.order.groupBy({
      _sum: { quantity: true },
      by: ['tierId'],
      where: { tierId: { in: tierIds } },
    });

    return new Map(rows.map((row) => [row.tierId, row._sum.quantity ?? 0]));
  }

  async getOrdersConfirmedByTier(tierId: string, db: Prisma.TransactionClient = this.db): Promise<number>  {
    const { _sum: { quantity } } = await db.order.aggregate({
      _sum: { quantity: true },
      where: { tierId },
    });

    return quantity ?? 0;
  }

  async findAll(): Promise<Prisma.EventGetPayload<{ include: { tiers: { omit: { eventId: true } } } }>[]> {
    const rows = await this.db.event.findMany({
      include: { tiers: { omit: { eventId: true } } },
      orderBy: { date: 'asc' },
      relationLoadStrategy: 'join',
    });

    return rows;
  }

  async findById(id: string): Promise<Order | null> {
    const order = await this.db.order.findUnique({
      include: { tier: { include: { event: { select: eventSelect } } } },
      omit: { tierId: true },
      where: { id },
    });

    if (!order) {
      return null;
    }

    const { tier, ...row } = order;

    return {
      ...row,
      event: tier.event,
      totalPrice: row.totalPrice.toNumber(),
      unitPrice: row.unitPrice.toNumber(),
      tier: {
        ...tier,
        price: tier.price.toNumber(),
      },
    };
  }
}
