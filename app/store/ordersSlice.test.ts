// packages
import { beforeEach, describe, expect, it, vi } from 'vitest';

// store
import { setupStore } from '.';
import { confirmReservation, ordersReducer } from './ordersSlice';

// http
import { apiClient } from '../core/http/client';

// fixtures
import { orderFixture, reservationFixture } from '../test/fixtures';

vi.mock('../core/http/client', () => ({ apiClient: { post: vi.fn() } }));

describe('ordersSlice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('confirmReservation should POST to /reservations/:id/confirm (spec #5)', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({ data: orderFixture });
    const store = setupStore();

    await store.dispatch(confirmReservation(reservationFixture.id));

    expect(apiClient.post).toHaveBeenCalledWith(`/reservations/${reservationFixture.id}/confirm`);
    expect(store.getState().orders.current).toEqual(orderFixture);
  });

  it('confirmReservation.fulfilled should keep the order (spec #5)', () => {
    const state = ordersReducer(undefined, confirmReservation.fulfilled(
      orderFixture,
      'request',
      reservationFixture.id,
    ));

    expect(state.current).toEqual(orderFixture);
    expect(state.status).toBe('succeeded');
  });

  it('confirmReservation.rejected should keep the ApiError', async () => {
    const apiError = { message: 'Reservation expired', status: 410 };
    vi.mocked(apiClient.post).mockRejectedValue(apiError);
    const store = setupStore();

    await store.dispatch(confirmReservation(reservationFixture.id));

    expect(store.getState().orders.error).toEqual(apiError);
    expect(store.getState().orders.status).toBe('failed');
  });
});
