// contracts
import type { Event } from '../contracts/domain/event.ts';
import { ORDER_STATUS } from '../contracts/domain/order.ts';
import type { Order } from '../contracts/domain/order.ts';
import { RESERVATION_STATUS } from '../contracts/domain/reservations.ts';
import type { Reservation } from '../contracts/domain/reservations.ts';
import type { Tier } from '../contracts/domain/tier.ts';

// fixed clock for expiry tests: vi.useFakeTimers(); vi.setSystemTime(NOW);
export const NOW = new Date('2026-10-01T12:00:00.000Z');

export const tierFixture: Tier = {
  fixedCapacity: 20,
  id: '0b8f3a52-6f2e-4c1d-9a8e-1f2d3c4b5a60',
  name: 'Front Row',
  price: 60,
};

export const eventFixture: Event = {
  createdAt: NOW,
  date: new Date('2026-10-03T20:00:00.000Z'),
  description: 'An evening of stand-up comedy with three headlining comedians.',
  id: '6a1e9c2d-3b4f-4e5a-8c7d-9e0f1a2b3c4d',
  location: 'Downtown Theater',
  name: 'Comedy Night',
  tiers: [tierFixture],
  updatedAt: NOW,
};

export const reservationFixture: Reservation = {
  createdAt: NOW,
  eventId: eventFixture.id,
  expiresAt: new Date(NOW.getTime() + 10 * 60 * 1000),
  id: 'c3d4e5f6-a7b8-4c9d-8e0f-1a2b3c4d5e6f',
  quantity: 2,
  status: RESERVATION_STATUS.HELD,
  tierId: tierFixture.id,
  updatedAt: NOW,
  customer: {
    email: 'jane@example.com',
    name: 'Jane Doe',
  },
};

export const orderFixture: Order = {
  createdAt: NOW,
  customerEmail: 'jane@example.com',
  customerName: 'Jane Doe',
  id: 'f1e2d3c4-b5a6-4978-8a9b-0c1d2e3f4a5b',
  quantity: 2,
  reservationId: reservationFixture.id,
  status: ORDER_STATUS.CONFIRMED,
  totalPrice: 120,
  unitPrice: 60,
  event: {
    date: eventFixture.date,
    id: eventFixture.id,
    location: eventFixture.location,
    name: eventFixture.name,
  },
  tier: {
    id: tierFixture.id,
    name: tierFixture.name,
    price: tierFixture.price,
  },
};
