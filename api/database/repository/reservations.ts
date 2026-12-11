// packages
import type { OrdersRepository } from './orders.ts';
import type { TierRepository } from './tier.ts';

// contracts
import type { Customer } from '../../contracts/domain/customer.ts';
import type { Order } from '../../contracts/domain/order.ts';
import type { Reservation } from '../../contracts/domain/reservations.ts';
import { RESERVATION_STATUS } from '../../contracts/domain/reservations.ts';

// models
import { ReservationModel } from '../schemas/mongo.ts';

export class ReservationsRepository {
  private readonly ordersRepository: OrdersRepository;
  private readonly tierRepository: TierRepository;
  constructor(ordersRepository: OrdersRepository, tierRepository: TierRepository) {
    this.ordersRepository = ordersRepository;
    this.tierRepository = tierRepository;
  }

  async cancel(reservationId: string): Promise<boolean> {
    const { modifiedCount } = await ReservationModel.updateOne({
      _id: reservationId,
      expiresAt: { $gt: new Date() },
      status: RESERVATION_STATUS.HELD,
    }, { status: RESERVATION_STATUS.CANCELLED });

    return modifiedCount === 1;
  }
 
  async confirm(reservationId: string): Promise<Order | null> {
    const reservation = await this.getReservationNotExpired(reservationId);

    if (!reservation) {
      return null;
    }

    // same tier lock as create: between the status flip and the order insert the tickets count as
    // neither held nor sold, so a create running in that gap would see too much availability
    return this.tierRepository.withTierLock(reservation.tierId, async (tx) => {
      const { modifiedCount } = await ReservationModel.updateOne({ _id: reservationId, status: RESERVATION_STATUS.HELD }, { status: RESERVATION_STATUS.CONFIRMED });

      if (modifiedCount === 0) {
        return null;
      }

      try {
        return await this.ordersRepository.createOrder(
          reservationId,
          reservation.tierId,
          reservation.quantity,
          reservation.customer as Customer,
          tx,
        );
      } catch (error) {
        await ReservationModel.updateOne({ _id: reservationId }, { status: RESERVATION_STATUS.HELD });
        throw error;
      }
    });
  }

  async create(reservation: Omit<Reservation, 'createdAt' | 'id' | 'status' | 'updatedAt'>): Promise<Reservation | null> {
    const reservationDoc = await ReservationModel.create(reservation);

    return {
      createdAt: reservationDoc.createdAt,
      customer: reservationDoc.customer as Customer,
      eventId: reservationDoc.eventId,
      expiresAt: reservationDoc.expiresAt,
      id: reservationDoc._id.toString(),
      quantity: reservationDoc.quantity,
      status: reservationDoc.status,
      tierId: reservationDoc.tierId,
      updatedAt: reservationDoc.updatedAt,
    };
  }

  async getReservationById(reservationId: string) {
    return ReservationModel.findById(reservationId).lean();
  }

  async getReservationNotExpired(reservationId: string) {
    return ReservationModel.findOne({
      _id: reservationId,
      expiresAt: { $gt: new Date() },
      status: RESERVATION_STATUS.HELD,
    }).lean();
  }

  async totalReservationsHeldByTiers(tierIds: string[]): Promise<Map<string, number>> {
    const rows = await ReservationModel.aggregate<{ _id: string; total: number }>([
      { $match: {
        expiresAt: { $gt: new Date() },
        status: RESERVATION_STATUS.HELD,
        tierId: { $in: tierIds },
      } },
      { $group: { _id: '$tierId', total: { $sum: '$quantity' } } },
    ]);

    return new Map(rows.map((row) => [row._id, row.total]));
  }

  async totalReservationsHeldByTier (tierId: string): Promise<number> {
    const [row] = await ReservationModel.aggregate([
      { $match: {
        expiresAt: { $gt: new Date() },
        status: RESERVATION_STATUS.HELD,
        tierId,
      } },
      { $group: { _id: null, total: { $sum: '$quantity' } } },
    ]);

    return row?.total ?? 0;
  }
}
