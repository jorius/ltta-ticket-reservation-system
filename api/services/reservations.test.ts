// packages
import { beforeEach, describe, expect, it, vi } from 'vitest';

// services
import { ReservationService } from './reservations.ts';

// contracts
import { RESERVATION_STATUS } from '../contracts/domain/reservations.ts';

// fixtures
import {
  eventFixture,
  orderFixture,
  reservationFixture,
  tierFixture,
} from '../test/fixtures.ts';

// mocks
import {
  mockEventsRepository,
  mockOrdersRepository,
  mockReservationsRepository,
  mockTierRepository,
} from '../test/mocks.ts';

const body = {
  customer: reservationFixture.customer,
  eventId: eventFixture.id,
  quantity: 2,
  tierId: tierFixture.id,
};

describe('ReservationService', () => {
  let eventsRepository: ReturnType<typeof mockEventsRepository>;
  let held: number;
  let ordersRepository: ReturnType<typeof mockOrdersRepository>;
  let reservationsRepository: ReturnType<typeof mockReservationsRepository>;
  let service: ReservationService;
  let tierRepository: ReturnType<typeof mockTierRepository>;

  const availability = async () => (await service.checkReservationAvailability(tierFixture.id, 1)).currentAvailability;

  beforeEach(() => {
    held = 0;
    eventsRepository = mockEventsRepository();
    ordersRepository = mockOrdersRepository();
    reservationsRepository = mockReservationsRepository();
    tierRepository = mockTierRepository();
    service = new ReservationService(
      eventsRepository,
      ordersRepository,
      reservationsRepository,
      tierRepository,
    );

    vi.mocked(eventsRepository.findById).mockResolvedValue(eventFixture);
    vi.mocked(ordersRepository.getOrdersConfirmedByTier).mockResolvedValue(0);
    vi.mocked(tierRepository.getTierCapacity).mockResolvedValue(tierFixture.fixedCapacity);
    vi.mocked(tierRepository.withTierLock).mockImplementation((_tierId, fn) => fn({} as never));
    vi.mocked(reservationsRepository.totalReservationsHeldByTier).mockImplementation(async () => held);
    vi.mocked(reservationsRepository.create).mockImplementation(async (reservation) => {
      held += reservation.quantity;
      return {
        ...reservationFixture,
        ...reservation,
      };
    });
    vi.mocked(reservationsRepository.cancel).mockImplementation(async () => {
      held -= reservationFixture.quantity;
      return true;
    });
  });

  describe('availability', () => {
    it('should count both confirmed orders and active holds', async () => {
      held = 3;
      vi.mocked(ordersRepository.getOrdersConfirmedByTier).mockResolvedValue(5);

      expect(await availability()).toBe(12);
    });

    it('should drop availability after a reservation is created', async () => {
      const before = await availability();

      await service.createReservation(body);

      expect(await availability()).toBe(before - body.quantity);
    });

    it('should give tickets back after a reservation is cancelled', async () => {
      held = reservationFixture.quantity;
      const before = await availability();

      await service.cancelReservation(reservationFixture.id);

      expect(await availability()).toBe(before + reservationFixture.quantity);
    });
  });

  describe('createReservation', () => {
    it('should create a HELD reservation with the tier details', async () => {
      const reservation = await service.createReservation(body);

      expect(reservation).toMatchObject({
        quantity: body.quantity,
        status: RESERVATION_STATUS.HELD,
        tier: {
          id: tierFixture.id,
          name: tierFixture.name,
          price: tierFixture.price,
        },
      });
      expect(tierRepository.withTierLock).toHaveBeenCalledWith(tierFixture.id, expect.any(Function));
    });

    it('should not let anyone reserve more tickets than are left', async () => {
      vi.mocked(ordersRepository.getOrdersConfirmedByTier).mockResolvedValue(18);

      const reservation = await service.createReservation({ ...body, quantity: 3 });

      expect(reservation).toEqual({
        currentAvailability: 2,
        isReservationAvailable: false,
        isTierAvailable: true,
        requestedQuantity: 3,
      });
      expect(reservationsRepository.create).not.toHaveBeenCalled();
    });

    it('should reject a tier from another event', async () => {
      const reservation = await service.createReservation({ ...body, tierId: crypto.randomUUID() });

      expect(reservation).toEqual({ isTierAvailable: false });
      expect(reservationsRepository.create).not.toHaveBeenCalled();
    });

    it('should reject an event that does not exist', async () => {
      vi.mocked(eventsRepository.findById).mockResolvedValue(null);

      expect(await service.createReservation(body)).toEqual({ isEventAvailable: false });
      expect(reservationsRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('confirmReservation', () => {
    it('should turn the hold into a permanent order', async () => {
      vi.mocked(reservationsRepository.confirm).mockResolvedValue(orderFixture);

      expect(await service.confirmReservation(reservationFixture.id)).toEqual(orderFixture);
    });

    it('should flag the hold as expired (controller turns it into 410)', async () => {
      vi.mocked(reservationsRepository.confirm).mockResolvedValue(null);
      vi.mocked(reservationsRepository.getReservationById).mockResolvedValue(reservationFixture as never);

      expect(await service.confirmReservation(reservationFixture.id)).toEqual({
        isReservationExpired: true,
        isReservationFound: true,
      });
    });

    it('should report the current status when already confirmed (controller turns it into 409)', async () => {
      vi.mocked(reservationsRepository.confirm).mockResolvedValue(null);
      vi.mocked(reservationsRepository.getReservationById).mockResolvedValue({
        ...reservationFixture,
        status: RESERVATION_STATUS.CONFIRMED,
      } as never);

      expect(await service.confirmReservation(reservationFixture.id)).toEqual({
        currentStatus: RESERVATION_STATUS.CONFIRMED,
        isReservationFound: true,
      });
    });

    it('should report not found for an unknown reservation (controller turns it into 404)', async () => {
      vi.mocked(reservationsRepository.confirm).mockResolvedValue(null);
      vi.mocked(reservationsRepository.getReservationById).mockResolvedValue(null);

      expect(await service.confirmReservation(reservationFixture.id)).toEqual({ isReservationFound: false });
    });
  });

  describe('cancelReservation', () => {
    it('should cancel a HELD reservation', async () => {
      expect(await service.cancelReservation(reservationFixture.id)).toEqual({ isReservationCancelled: true });
    });

    it('should refuse when the reservation was already confirmed (controller turns it into 409)', async () => {
      vi.mocked(reservationsRepository.cancel).mockResolvedValue(false);
      vi.mocked(reservationsRepository.getReservationById).mockResolvedValue({
        ...reservationFixture,
        status: RESERVATION_STATUS.CONFIRMED,
      } as never);

      expect(await service.cancelReservation(reservationFixture.id)).toEqual({
        currentStatus: RESERVATION_STATUS.CONFIRMED,
        isReservationFound: true,
      });
    });

    it('should report not found for an unknown reservation (controller turns it into 404)', async () => {
      vi.mocked(reservationsRepository.cancel).mockResolvedValue(false);
      vi.mocked(reservationsRepository.getReservationById).mockResolvedValue(null);

      expect(await service.cancelReservation(reservationFixture.id)).toEqual({ isReservationFound: false });
    });
  });
});
