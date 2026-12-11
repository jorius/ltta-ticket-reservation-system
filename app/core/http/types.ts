export const ORDER_STATUS = {
  CONFIRMED: 'CONFIRMED',
} as const;

export const RESERVATION_STATUS = {
  CANCELLED: 'CANCELLED',
  CONFIRMED: 'CONFIRMED',
  HELD: 'HELD',
} as const;

export interface CreateReservationBody {
  customer: Customer;
  eventId: string;
  quantity: number;
  tierId: string;
}

export interface Customer {
  email: string;
  name: string;
}

export interface Event {
  date: string;
  description: string;
  id: string;
  location: string;
  name: string;
  tiers: Tier[];
}

export interface Order {
  createdAt: string;
  customerEmail: string;
  customerName: string;
  event: Pick<Event, 'date' | 'id' | 'location' | 'name'>;
  id: string;
  quantity: number;
  reservationId: string;
  status: OrderStatus;
  tier: Pick<Tier, 'id' | 'name' | 'price'>;
  totalPrice: number;
  unitPrice: number;
}

export type OrderStatus = typeof ORDER_STATUS[keyof typeof ORDER_STATUS];

export type RequestStatus = 'failed' | 'idle' | 'loading' | 'succeeded';

export interface Reservation extends Omit<CreateReservationBody, 'tierId'> {
  expiresAt: string;
  id: string;
  status: ReservationStatus;
  tier: Pick<Tier, 'id' | 'name' | 'price'>;
}

export type ReservationStatus = typeof RESERVATION_STATUS[keyof typeof RESERVATION_STATUS];

export interface Tier {
  available?: number;
  fixedCapacity: number;
  id: string;
  name: string;
  price: number;
}
