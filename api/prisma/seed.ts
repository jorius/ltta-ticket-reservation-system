// packages
import moment from 'moment';
import { randomUUID } from 'node:crypto';

// database
import { prisma } from '../database/postgres.ts';

// contracts
import type { Event } from '../contracts/domain/event.ts';

// createdAt and updatedAt are filled in by the database
const events: Omit<Event, 'createdAt' | 'updatedAt'>[] = [
  {
    date: moment.utc('2026-10-10 18:00', 'YYYY-MM-DD HH:mm').toDate(),
    description: 'Annual outdoor music festival featuring top artists across multiple stages.',
    id: randomUUID(),
    location: 'Central Park Amphitheater',
    name: 'Summer Music Festival',
    tiers: [
      {
        fixedCapacity: 50,
        id: randomUUID(),
        name: 'VIP',
        price: 150.00,
      },
      {
        fixedCapacity: 500,
        id: randomUUID(),
        name: 'General Admission',
        price: 45.00,
      },
      {
        fixedCapacity: 100,
        id: randomUUID(),
        name: 'Early Bird',
        price: 30.00,
      },
    ],
  },
  {
    date: moment.utc('2026-11-05 09:00', 'YYYY-MM-DD HH:mm').toDate(),
    description: 'Two-day conference covering the latest in software engineering and cloud infrastructure.',
    id: randomUUID(),
    location: 'Convention Center Hall A',
    name: 'Tech Conference 2026',
    tiers: [
      {
        fixedCapacity: 30,
        id: randomUUID(),
        name: 'Premium',
        price: 200.00,
      },
      {
        fixedCapacity: 200,
        id: randomUUID(),
        name: 'Standard',
        price: 80.00,
      },
    ],
  },
  {
    date: moment.utc('2026-10-03 20:00', 'YYYY-MM-DD HH:mm').toDate(),
    description: 'An evening of stand-up comedy with three headlining comedians.',
    id: randomUUID(),
    location: 'Downtown Theater',
    name: 'Comedy Night',
    tiers: [
      {
        fixedCapacity: 20,
        id: randomUUID(),
        name: 'Front Row',
        price: 60.00,
      },
      {
        fixedCapacity: 150,
        id: randomUUID(),
        name: 'Regular',
        price: 25.00,
      },
    ],
  },
  {
    date: moment.utc('2026-10-25 17:00', 'YYYY-MM-DD HH:mm').toDate(),
    description: 'Opening night of the contemporary art exhibition with artist meet-and-greet.',
    id: randomUUID(),
    location: 'City Gallery',
    name: 'Art Exhibition Opening',
    tiers: [
      {
        fixedCapacity: 40,
        id: randomUUID(),
        name: 'VIP Opening',
        price: 100.00,
      },
      {
        fixedCapacity: 300,
        id: randomUUID(),
        name: 'General Entry',
        price: 15.00,
      },
    ],
  },
];

if ((await prisma.event.count()) === 0) {
  await prisma.$transaction(events.map(({ tiers, ...event }) => prisma.event.create({
    data: {
      ...event,
      tiers: { create: tiers },
    },
  })));
  console.log(`Seeded ${events.length} events`);
} else {
  console.log('Seed skipped: events already exist');
}



await prisma.$disconnect();
