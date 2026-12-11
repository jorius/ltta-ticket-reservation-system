// contracts
import type { Tier } from './tier.ts';

export interface Event {
  createdAt: Date;
  date: Date;
  description: string;
  id: string;
  location: string;
  name: string;
  tiers: Tier[];
  updatedAt: Date;
}

export interface EventWithAvailability extends Omit<Event, 'tiers'> {
  tiers: (Tier & { available: number })[];
}
