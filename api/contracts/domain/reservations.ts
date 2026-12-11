// contracts
import type { Customer } from './customer.ts';

export const RESERVATION_STATUS = {
  CANCELLED: 'CANCELLED',
  CONFIRMED: 'CONFIRMED',
  HELD: 'HELD',
} as const;
export const RESERVATION_STATUSES = Object.values(RESERVATION_STATUS);
export type ReservationStatus = typeof RESERVATION_STATUS[keyof typeof RESERVATION_STATUS];

export interface Reservation {
  createdAt: Date;
  customer: Customer;
  eventId: string;
  expiresAt: Date;
  id: string;
  quantity: number;
  status: ReservationStatus;
  tierId: string;
  updatedAt: Date;
}
