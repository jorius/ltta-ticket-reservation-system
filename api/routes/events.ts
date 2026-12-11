// packages
import z from 'zod';
import { Router } from 'express';

// controllers
import { EventController } from '../controllers/events.ts';
import { EventService } from '../services/event.ts';
import { EventsRepository } from '../database/repository/events.ts';
import { OrdersRepository } from '../database/repository/orders.ts';
import { ReservationsRepository } from '../database/repository/reservations.ts';
import { TierRepository } from '../database/repository/tier.ts';

// database
import { prisma } from '../database/postgres.ts';

// utils
import { validateData } from '../core/middlewares/validateData.ts';

// validators
export const eventsParamSchema = z.object({
  id: z.uuid(),
});

export function eventsRoutes(): Router {
  const router = Router();

  const eventRepository = new EventsRepository(prisma);
  const ordersRepository = new OrdersRepository(prisma);
  const tierRepository = new TierRepository(prisma);
  const reservationsRepository = new ReservationsRepository(ordersRepository, tierRepository);

  const eventService = new EventService(
    eventRepository,
    ordersRepository,
    reservationsRepository,
  );

  const controller = new EventController(eventService);

  router.get('/events', controller.get);
  router.get(
    '/events/:id',
    validateData(eventsParamSchema, 'params'),
    controller.getById,
  );

  return router;
}
