// packages
import moment from 'moment';

// contracts
import type { CreateReservationDto } from '../routes/reservations.ts';
import type { Order } from '../contracts/domain/order.ts';
import type { Reservation, ReservationStatus } from '../contracts/domain/reservations.ts';
import { RESERVATION_STATUS } from '../contracts/domain/reservations.ts';
import type { Tier } from '../contracts/domain/tier.ts';

// database
import type { EventsRepository } from '../database/repository/events.ts';
import type { OrdersRepository } from '../database/repository/orders.ts';
import type { Prisma } from '../src/generated/prisma/client.ts';
import type { ReservationsRepository } from '../database/repository/reservations.ts';
import type { TierRepository } from '../database/repository/tier.ts';

export type CreatedReservation = Omit<Reservation, 'tierId'> & {
  tier: Pick<Tier, 'id' | 'name' | 'price'>;
};
export type CreateReservationResponse = CreatedReservation | NoAvailabilityReservationResponse | null;
export type NoAvailabilityReservationResponse = {
  currentAvailability?: number;
  isEventAvailable?: boolean;
  isReservationAvailable?: boolean;
  isTierAvailable?: boolean;
  requestedQuantity?: number;
};
export type CancelReservationResponse = { isReservationCancelled: true } | NotConfirmedReservationResponse;
export type ConfirmReservationResponse = Order | NotConfirmedReservationResponse;
export type NotConfirmedReservationResponse = {
  currentStatus?: ReservationStatus;
  isReservationExpired?: boolean;
  isReservationFound: boolean;
};

export class ReservationService {
  private eventsRepository: EventsRepository;
  private ordersRepository: OrdersRepository;
  private repository: ReservationsRepository;
  private tierRepository: TierRepository;

  constructor(
    eventsRepository: EventsRepository,
    ordersRepository: OrdersRepository,
    reservationsRepository: ReservationsRepository,
    tierRepository: TierRepository,
  ) {
    this.eventsRepository = eventsRepository;
    this.ordersRepository = ordersRepository;
    this.repository = reservationsRepository;
    this.tierRepository = tierRepository;
  }

  cancelReservation = async (reservationId: string): Promise<CancelReservationResponse> => {
    const isReservationCancelled = await this.repository.cancel(reservationId);

    if (isReservationCancelled) {
      return {
        isReservationCancelled,
      };
    }

    const reservation = await this.repository.getReservationById(reservationId);

    if (!reservation) {
      return {
        isReservationFound: false,
      };
    }

    if (reservation.status !== RESERVATION_STATUS.HELD) {
      return {
        currentStatus: reservation.status,
        isReservationFound: true,
      };
    }

    return {
      isReservationExpired: true,
      isReservationFound: true,
    };
  }

  checkReservationAvailability = async (
    tierId: string,
    quantityToReserve: number,
    tx?: Prisma.TransactionClient,
  ) => {
    const totalReservationsHeld: number = await this.repository.totalReservationsHeldByTier(tierId);
    const totalFixedCapacityByTier: number | { tierNotFound: boolean } = await this.tierRepository.getTierCapacity(tierId, tx);
    const totalOrdersConfirmed: number = await this.ordersRepository.getOrdersConfirmedByTier(tierId, tx);

    const reservationsAvailable: number = totalFixedCapacityByTier - totalOrdersConfirmed - totalReservationsHeld;

    if (reservationsAvailable > 0 && quantityToReserve <= reservationsAvailable) {
      return {
        currentAvailability: reservationsAvailable,
        isReservationAvailable: true,
      };
    }

    return {
      currentAvailability: reservationsAvailable,
      isReservationAvailable: false,
    };
  }

  confirmReservation = async (reservationId: string): Promise<ConfirmReservationResponse> => {
    const order = await this.repository.confirm(reservationId);

    if (order) {
      return order;
    }

    const reservation = await this.repository.getReservationById(reservationId);

    if (!reservation) {
      return {
        isReservationFound: false,
      };
    }

    if (reservation.status !== RESERVATION_STATUS.HELD) {
      return {
        currentStatus: reservation.status,
        isReservationFound: true,
      };
    }

    return {
      isReservationExpired: true,
      isReservationFound: true,
    };
  }

  createReservation = async (reservation: CreateReservationDto): Promise<CreateReservationResponse> => {
    const event = await this.eventsRepository.findById(reservation.eventId);

    if (!event) {
      return {
        isEventAvailable: false,
      }
    }

    const tier = event.tiers.find(({ id }) => id === reservation.tierId);

    if (!tier) {
      return {
        isTierAvailable: false,
      }
    }

    const newReservation: CreateReservationResponse | null = await this.tierRepository.withTierLock(reservation.tierId, async (tx): Promise<CreateReservationResponse> => {
      const reservationAvailability = await this.checkReservationAvailability(
        reservation.tierId,
        reservation.quantity,
        tx,
      );
      if (!reservationAvailability.isReservationAvailable) {
        return {
          ...reservationAvailability,
          isTierAvailable: true,
          requestedQuantity: reservation.quantity,
        };
      }

      const expiresAt: Date = moment(moment.now()).add(10, 'm').toDate();
      const createdReservation = await this.repository.create({ ...reservation, expiresAt });

      if (!createdReservation) {
        return null;
      }

      return {
        createdAt: createdReservation.createdAt,
        customer: createdReservation.customer,
        eventId: createdReservation.eventId,
        expiresAt: createdReservation.expiresAt,
        id: createdReservation.id,
        quantity: createdReservation.quantity,
        status: createdReservation.status,
        updatedAt: createdReservation.updatedAt,
        tier: {
          id: tier.id,
          name: tier.name,
          price: tier.price,
        },
      };
    })

    return newReservation;
  }
}
