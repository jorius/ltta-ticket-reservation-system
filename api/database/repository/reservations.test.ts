// packages
import { beforeEach, describe, expect, it, vi } from 'vitest';

// repositories
import { ReservationsRepository } from './reservations.ts';

// models
import { ReservationModel } from '../schemas/mongo.ts';

// contracts
import { RESERVATION_STATUS } from '../../contracts/domain/reservations.ts';

// fixtures
import {
  orderFixture,
  reservationFixture,
  tierFixture,
} from '../../test/fixtures.ts';

// mocks
import { mockOrdersRepository, mockTierRepository } from '../../test/mocks.ts';

vi.mock('../schemas/mongo.ts', () => ({
  ReservationModel: {
    aggregate: vi.fn(),
    create: vi.fn(),
    findById: vi.fn(),
    findOne: vi.fn(),
    updateOne: vi.fn(),
  },
}));

const lean = (value: unknown) => ({ lean: () => Promise.resolve(value) }) as never;

describe('ReservationsRepository', () => {
  let ordersRepository: ReturnType<typeof mockOrdersRepository>;
  let repository: ReservationsRepository;
  let tierRepository: ReturnType<typeof mockTierRepository>;

  beforeEach(() => {
    vi.clearAllMocks();
    ordersRepository = mockOrdersRepository();
    tierRepository = mockTierRepository();
    repository = new ReservationsRepository(ordersRepository, tierRepository);
    vi.mocked(tierRepository.withTierLock).mockImplementation((_tierId, fn) => fn('tx' as never));
  });

  it('create should turn the mongoose document into a reservation', async () => {
    const { id, ...reservation } = reservationFixture;
    vi.mocked(ReservationModel.create).mockResolvedValue({
      ...reservation,
      _id: { toString: () => id },
    } as never);

    expect(await repository.create(reservation)).toEqual(reservationFixture);
  });

  it('totalReservationsHeldByTier should only count active holds', async () => {
    vi.mocked(ReservationModel.aggregate).mockResolvedValue([{ total: 5 }]);

    expect(await repository.totalReservationsHeldByTier(tierFixture.id)).toBe(5);
    expect(ReservationModel.aggregate).toHaveBeenCalledWith([
      expect.objectContaining({
        $match: {
          expiresAt: { $gt: expect.any(Date) },
          status: RESERVATION_STATUS.HELD,
          tierId: tierFixture.id,
        },
      }),
      expect.anything(),
    ]);
  });

  it('totalReservationsHeldByTier should return 0 when nothing is on hold', async () => {
    vi.mocked(ReservationModel.aggregate).mockResolvedValue([]);

    expect(await repository.totalReservationsHeldByTier(tierFixture.id)).toBe(0);
  });

  it('totalReservationsHeldByTiers should add up active holds per tier', async () => {
    vi.mocked(ReservationModel.aggregate).mockResolvedValue([{ _id: tierFixture.id, total: 3 }]);

    expect(await repository.totalReservationsHeldByTiers([tierFixture.id])).toEqual(new Map([[tierFixture.id, 3]]));
  });

  it('confirm should skip the order when the hold is no longer HELD or already expired', async () => {
    vi.mocked(ReservationModel.findOne).mockReturnValue(lean(null));

    expect(await repository.confirm(reservationFixture.id)).toBeNull();
    expect(ReservationModel.findOne).toHaveBeenCalledWith({
      _id: reservationFixture.id,
      expiresAt: { $gt: expect.any(Date) },
      status: RESERVATION_STATUS.HELD,
    });
    expect(ordersRepository.createOrder).not.toHaveBeenCalled();
  });

  it('confirm should return null when another request beat it to the status flip', async () => {
    vi.mocked(ReservationModel.findOne).mockReturnValue(lean(reservationFixture));
    vi.mocked(ReservationModel.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);

    expect(await repository.confirm(reservationFixture.id)).toBeNull();
    expect(ordersRepository.createOrder).not.toHaveBeenCalled();
  });

  it('confirm should run inside the tier lock and insert the order with that transaction', async () => {
    vi.mocked(ReservationModel.findOne).mockReturnValue(lean(reservationFixture));
    vi.mocked(ReservationModel.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
    vi.mocked(ordersRepository.createOrder).mockResolvedValue(orderFixture);

    expect(await repository.confirm(reservationFixture.id)).toEqual(orderFixture);
    expect(tierRepository.withTierLock).toHaveBeenCalledWith(reservationFixture.tierId, expect.any(Function));
    expect(ReservationModel.updateOne).toHaveBeenCalledWith({ _id: reservationFixture.id, status: RESERVATION_STATUS.HELD },{ status: RESERVATION_STATUS.CONFIRMED });
    expect(ordersRepository.createOrder).toHaveBeenCalledWith(
      reservationFixture.id,
      reservationFixture.tierId,
      reservationFixture.quantity,
      reservationFixture.customer,
      'tx',
    );
  });

  it('confirm should put the hold back to HELD when the order insert blows up', async () => {
    vi.mocked(ReservationModel.findOne).mockReturnValue(lean(reservationFixture));
    vi.mocked(ReservationModel.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
    vi.mocked(ordersRepository.createOrder).mockRejectedValue(new Error('insert failed'));

    await expect(repository.confirm(reservationFixture.id)).rejects.toThrow('insert failed');
    expect(ReservationModel.updateOne).toHaveBeenLastCalledWith({ _id: reservationFixture.id },{ status: RESERVATION_STATUS.HELD });
  });

  it('cancel should only cancel an active hold', async () => {
    vi.mocked(ReservationModel.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);

    expect(await repository.cancel(reservationFixture.id)).toBe(true);
    expect(ReservationModel.updateOne).toHaveBeenCalledWith({
      _id: reservationFixture.id,
      expiresAt: { $gt: expect.any(Date) },
      status: RESERVATION_STATUS.HELD,
    },{ status: RESERVATION_STATUS.CANCELLED });
  });

  it('cancel should return false when nothing changed', async () => {
    vi.mocked(ReservationModel.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);

    expect(await repository.cancel(reservationFixture.id)).toBe(false);
  });
});
