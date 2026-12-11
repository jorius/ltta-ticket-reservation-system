// packages
import { Router } from 'express';

// routes
import { eventsRoutes } from './events.ts';
import { reservationRoutes } from './reservations.ts';

export function buildRoutes(): Router {
  const router = Router();

  router.use(eventsRoutes());
  router.use(reservationRoutes());

  // Global Handler for not found routes
  router.use('/{*any}', (req, res) => {
    res.status(404).json({
      data: null,
      error: true,
      msg: 'Error 404 route not found',
    })
  });

  return router;
}
