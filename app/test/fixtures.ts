// contracts
import {
  ORDER_STATUS,
  RESERVATION_STATUS,
  type Event,
  type Order,
  type Reservation,
} from '../core/http/types';

export const eventFixture: Event = {
  date: '2026-10-10T18:00:00.000Z',
  description: 'Annual outdoor music festival featuring top artists across multiple stages.',
  id: '6f1c2a4e-8b3d-4c5e-9f70-1a2b3c4d5e6f',
  location: 'Central Park Amphitheater',
  name: 'Summer Music Festival',
  tiers: [
    {
      available: 50,
      fixedCapacity: 50,
      id: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
      name: 'VIP',
      price: 150,
    },
    {
      available: 0,
      fixedCapacity: 500,
      id: 'b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e',
      name: 'General Admission',
      price: 45,
    },
  ],
};

export const reservationFixture: Reservation = {
  eventId: eventFixture.id,
  expiresAt: '2026-10-01T12:10:00.000Z',
  id: 'c3d4e5f6-a7b8-4c9d-8e0f-1a2b3c4d5e6f',
  quantity: 2,
  status: RESERVATION_STATUS.HELD,
  customer: {
    email: 'jane@example.com',
    name: 'Jane Doe',
  },
  tier: {
    id: eventFixture.tiers[0].id,
    name: eventFixture.tiers[0].name,
    price: eventFixture.tiers[0].price,
  },
};

export const orderFixture: Order = {
  createdAt: '2026-10-01T12:05:00.000Z',
  customerEmail: reservationFixture.customer.email,
  customerName: reservationFixture.customer.name,
  id: 'd4e5f6a7-b8c9-4d0e-9f1a-2b3c4d5e6f70',
  quantity: reservationFixture.quantity,
  reservationId: reservationFixture.id,
  status: ORDER_STATUS.CONFIRMED,
  tier: reservationFixture.tier,
  totalPrice: 300,
  unitPrice: 150,
  event: {
    date: eventFixture.date,
    id: eventFixture.id,
    location: eventFixture.location,
    name: eventFixture.name,
  },
};
