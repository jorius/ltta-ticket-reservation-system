// packages
import type { Request, Response } from 'express';

// services
import { ReservationService } from '../services/reservations.ts';

// contracts
import type { CreateReservationDto } from '../routes/reservations.ts';
import type { CreateReservationResponse } from '../services/reservations.ts';

export class ReservationsController {
  private readonly service: ReservationService;
  constructor(service: ReservationService) {
    this.service = service;
  }

  create = async (req: Request<object, unknown, CreateReservationDto>, res: Response)  => {
    const reservation: CreateReservationResponse = await this.service.createReservation({ ...req.body });

    if (reservation === null) {
      return res.status(500).json({
        msg: 'Reservation could not be created',
      });
    } else if ('isEventAvailable' in reservation && !reservation.isEventAvailable) {
      return res.status(404).json({
        msg: `Event with id:'${req.body.eventId}' was not found`,
      });
    } else if ('isTierAvailable' in reservation && !reservation.isTierAvailable) {
      return res.status(404).json({
        msg: `Tier with id:'${req.body.tierId}' was not found`,
      });
    } else if ('isReservationAvailable' in reservation && !reservation.isReservationAvailable) {
      return res.status(409).json({
        currentAvailability: reservation.currentAvailability,
        msg: 'Not enough tickets available',
        requestedQuantity: reservation.requestedQuantity,
      });
    }

    return res.status(201).json(reservation);
  }

  confirm = async (req: Request<{ id: string }>, res: Response) => {
    const order = await this.service.confirmReservation(req.params.id);

    if ('isReservationFound' in order && !order.isReservationFound) {
      return res.status(404).json({
        msg: `Reservation with id:'${req.params.id}' was not found`,
      });
    } else if ('isReservationExpired' in order && order.isReservationExpired) {
      return res.status(410).json({
        msg: 'Reservation expired',
      });
    } else if ('currentStatus' in order) {
      return res.status(409).json({
        msg: `Reservation is already ${order.currentStatus}`,
      });
    }

    return res.status(200).json(order);
  }

  cancel = async (req: Request<{ id: string }>, res: Response) => {
    const reservation = await this.service.cancelReservation(req.params.id);

    if ('isReservationFound' in reservation && !reservation.isReservationFound) {
      return res.status(404).json({
        msg: `Reservation with id:'${req.params.id}' was not found`,
      });
    } else if ('isReservationExpired' in reservation && reservation.isReservationExpired) {
      return res.status(409).json({
        msg: 'Reservation expired',
      });
    } else if ('currentStatus' in reservation) {
      return res.status(409).json({
        msg: `Reservation is already ${reservation.currentStatus}`,
      });
    }

    return res.status(200).json({
      msg: 'Reservation cancelled',
    });
  }
}
