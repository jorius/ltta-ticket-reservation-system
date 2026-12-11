// packages
import { beforeEach, describe, expect, it, vi } from 'vitest';

// repositories
import { OrdersRepository } from './orders.ts';

// fixtures
import {
  eventFixture,
  orderFixture,
  reservationFixture,
  tierFixture,
} from '../../test/fixtures.ts';

// mocks
import { mockPrisma } from '../../test/mocks.ts';

const decimal = (value: number) => ({
  mul: (by: number) => decimal(value * by),
  toNumber: () => value,
});

describe('OrdersRepository', () => {
  let db: ReturnType<typeof mockPrisma>;
  let repository: OrdersRepository;

  beforeEach(() => {
    db = mockPrisma();
    repository = new OrdersRepository(db);
  });

  it('should create an order tied to its reservation', async () => {
    vi.mocked(db.tier.findUniqueOrThrow).mockResolvedValue({
      ...tierFixture,
      event: orderFixture.event,
      price: decimal(tierFixture.price),
    } as never);
    vi.mocked(db.order.create).mockImplementation((({ data }: { data: Record<string, unknown> }) => Promise.resolve({
      createdAt: orderFixture.createdAt,
      customerEmail: data.customerEmail,
      customerName: data.customerName,
      id: orderFixture.id,
      quantity: data.quantity,
      reservationId: data.reservationId,
      status: orderFixture.status,
      totalPrice: data.totalPrice,
      unitPrice: data.unitPrice,
    })) as never);

    const order = await repository.createOrder(
      reservationFixture.id,
      tierFixture.id,
      reservationFixture.quantity,
      reservationFixture.customer,
    );

    expect(order).toEqual(orderFixture);
    expect(order.event.id).toBe(eventFixture.id);
  });

  it('createOrder should use the transaction it is given', async () => {
    const tx = mockPrisma();
    vi.mocked(tx.tier.findUniqueOrThrow).mockResolvedValue({
      ...tierFixture,
      event: orderFixture.event,
      price: decimal(tierFixture.price),
    } as never);
    vi.mocked(tx.order.create).mockResolvedValue({
      ...orderFixture,
      totalPrice: decimal(orderFixture.totalPrice),
      unitPrice: decimal(orderFixture.unitPrice),
    } as never);

    await repository.createOrder(
      reservationFixture.id,
      tierFixture.id,
      reservationFixture.quantity,
      reservationFixture.customer,
      tx,
    );

    expect(tx.order.create).toHaveBeenCalled();
    expect(db.order.create).not.toHaveBeenCalled();
  });

  it('getOrdersConfirmedByTier should add up the ordered quantities', async () => {
    vi.mocked(db.order.aggregate).mockResolvedValue({ _sum: { quantity: 5 } } as never);

    expect(await repository.getOrdersConfirmedByTier(tierFixture.id)).toBe(5);
  });

  it('getOrdersConfirmedByTier should return 0 when nobody ordered yet', async () => {
    vi.mocked(db.order.aggregate).mockResolvedValue({ _sum: { quantity: null } } as never);

    expect(await repository.getOrdersConfirmedByTier(tierFixture.id)).toBe(0);
  });

  it('getOrdersConfirmedByTiers should add up ordered quantities per tier', async () => {
    vi.mocked(db.order.groupBy).mockResolvedValue([{
      _sum: { quantity: 4 },
      tierId: tierFixture.id,
    }] as never);

    expect(await repository.getOrdersConfirmedByTiers([tierFixture.id])).toEqual(new Map([[tierFixture.id, 4]]));
  });
});
