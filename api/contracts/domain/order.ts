// contracts
import type { Event } from './event.ts';
import type { Tier } from './tier.ts';

export const ORDER_STATUS = {
  CONFIRMED: 'CONFIRMED',
} as const;
export type OrderStatus = typeof ORDER_STATUS[keyof typeof ORDER_STATUS];

export interface Order {
  createdAt: Date;
  customerEmail: string;
  customerName: string;
  event: Pick<Event, 'id' | 'name' | 'date' | 'location'>;
  id: string;
  quantity: number;
  reservationId: string;
  status: OrderStatus;
  tier: Pick<Tier, 'id' | 'name' | 'price'>;
  totalPrice: number;
  unitPrice: number;
}
