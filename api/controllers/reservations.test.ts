// packages
import { beforeEach, describe, expect, it, vi } from 'vitest';

// controllers
import { ReservationsController } from './reservations.ts';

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
  mockRequest,
  mockReservationService,
  mockResponse,
} from '../test/mocks.ts';

const body = {
  customer: reservationFixture.customer,
  eventId: eventFixture.id,
  quantity: 2,
  tierId: tierFixture.id,
};
const params = { id: reservationFixture.id };

describe('ReservationsController', () => {
  let controller: ReservationsController;
  let res: ReturnType<typeof mockResponse>;
  let service: ReturnType<typeof mockReservationService>;

  beforeEach(() => {
    res = mockResponse();
    service = mockReservationService();
    controller = new ReservationsController(service);
  });

  describe('create', () => {
    it('should answer 201 with the brand new reservation', async () => {
      const created = { ...reservationFixture, tier: tierFixture };
      vi.mocked(service.createReservation).mockResolvedValue(created);

      await controller.create(mockRequest({ body }), res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(created);
    });

    it('should answer 409 with what is left and what was asked for when tickets run short', async () => {
      vi.mocked(service.createReservation).mockResolvedValue({
        currentAvailability: 1,
        isReservationAvailable: false,
        isTierAvailable: true,
        requestedQuantity: 2,
      });

      await controller.create(mockRequest({ body }), res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        currentAvailability: 1,
        msg: 'Not enough tickets available',
        requestedQuantity: 2,
      });
    });

    it('should answer 404 when the event is nowhere to be found', async () => {
      vi.mocked(service.createReservation).mockResolvedValue({ isEventAvailable: false });

      await controller.create(mockRequest({ body }), res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ msg: `Event with id:'${body.eventId}' was not found` });
    });

    it('should answer 404 when the tier is nowhere to be found', async () => {
      vi.mocked(service.createReservation).mockResolvedValue({ isTierAvailable: false });

      await controller.create(mockRequest({ body }), res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ msg: `Tier with id:'${body.tierId}' was not found` });
    });
  });

  describe('confirm', () => {
    it('should answer 200 with the new order', async () => {
      vi.mocked(service.confirmReservation).mockResolvedValue(orderFixture);

      await controller.confirm(mockRequest({ params }), res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(orderFixture);
    });

    it('should answer 404 when the reservation is nowhere to be found', async () => {
      vi.mocked(service.confirmReservation).mockResolvedValue({ isReservationFound: false });

      await controller.confirm(mockRequest({ params }), res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should answer 409 when the reservation was already confirmed', async () => {
      vi.mocked(service.confirmReservation).mockResolvedValue({
        currentStatus: RESERVATION_STATUS.CONFIRMED,
        isReservationFound: true,
      });

      await controller.confirm(mockRequest({ params }), res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({ msg: 'Reservation is already CONFIRMED' });
    });

    it('should answer 410 when the hold already expired', async () => {
      vi.mocked(service.confirmReservation).mockResolvedValue({
        isReservationExpired: true,
        isReservationFound: true,
      });

      await controller.confirm(mockRequest({ params }), res);

      expect(res.status).toHaveBeenCalledWith(410);
      expect(res.json).toHaveBeenCalledWith({ msg: 'Reservation expired' });
    });
  });

  describe('cancel', () => {
    it('should answer 200 with a friendly confirmation message', async () => {
      vi.mocked(service.cancelReservation).mockResolvedValue({ isReservationCancelled: true });

      await controller.cancel(mockRequest({ params }), res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ msg: 'Reservation cancelled' });
    });

    it('should answer 404 when the reservation is nowhere to be found', async () => {
      vi.mocked(service.cancelReservation).mockResolvedValue({ isReservationFound: false });

      await controller.cancel(mockRequest({ params }), res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should answer 409 when the reservation was already confirmed', async () => {
      vi.mocked(service.cancelReservation).mockResolvedValue({
        currentStatus: RESERVATION_STATUS.CONFIRMED,
        isReservationFound: true,
      });

      await controller.cancel(mockRequest({ params }), res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({ msg: 'Reservation is already CONFIRMED' });
    });

    it('should answer 409 when the hold already expired', async () => {
      vi.mocked(service.cancelReservation).mockResolvedValue({
        isReservationExpired: true,
        isReservationFound: true,
      });

      await controller.cancel(mockRequest({ params }), res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({ msg: 'Reservation expired' });
    });
  });
});
