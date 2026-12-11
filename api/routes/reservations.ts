// packages
import { Router } from 'express';
import z from 'zod';

// controllers
import { ReservationsController } from '../controllers/reservations.ts';

// database
import { prisma } from '../database/postgres.ts';

// repositories
import { OrdersRepository } from '../database/repository/orders.ts';
import { ReservationsRepository } from '../database/repository/reservations.ts';
import { TierRepository } from '../database/repository/tier.ts';

// services
import { ReservationService } from '../services/reservations.ts';

// utils
import { validateData } from '../core/middlewares/validateData.ts';
import { EventsRepository } from '../database/repository/events.ts';

// validators
export const createReservationBodySchema = z.object({
  eventId: z.uuid(),
  quantity: z.number().int().positive(),
  tierId: z.uuid(),
  customer: z.object({
    email: z.email(),
    name: z.string().trim().min(3),
  }),
});
export type CreateReservationDto = z.infer<typeof createReservationBodySchema>;
// "cd" prefix for confirm-delete
export const cdReservationParamSchema = z.object({
  id: z.uuid(),
});

export function reservationRoutes(): Router {
  const router = Router();

  const eventsRepository = new EventsRepository(prisma);
  const ordersRepository = new OrdersRepository(prisma);
  const tierRepository = new TierRepository(prisma);
  const reservationsRepository = new ReservationsRepository(ordersRepository, tierRepository);

  const reservationService = new ReservationService(
    eventsRepository,
    ordersRepository,
    reservationsRepository,
    tierRepository,
  );

  const controller = new ReservationsController(reservationService);

  router.post(
    '/reservations',
    validateData(createReservationBodySchema),
    controller.create,
  );
  router.post(
    '/reservations/:id/confirm',
    validateData(cdReservationParamSchema, 'params'),
    controller.confirm,
  );
  router.delete(
    '/reservations/:id',
    validateData(cdReservationParamSchema, 'params'),
    controller.cancel,
  );

  return router;
}
