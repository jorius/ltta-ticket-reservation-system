// packages
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// hooks
import { useReservations } from './useReservations';

// store
import { setupStore } from '../store';

// http
import { apiClient } from '../core/http/client';

// fixtures
import { reservationFixture } from '../test/fixtures';

// test utils
import { storeWrapper } from '../test/wrapper';

vi.mock('../core/http/client', () => ({
  apiClient: {
    delete: vi.fn(),
    post: vi.fn(),
  },
}));

const body = {
  customer: reservationFixture.customer,
  eventId: reservationFixture.eventId,
  quantity: reservationFixture.quantity,
  tierId: reservationFixture.tier.id,
};

describe('useReservations', () => {
  it('reserve should fire createReservation and resolve with the reservation', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({ data: reservationFixture });
    const { result } = renderHook(() => useReservations(), { wrapper: storeWrapper(setupStore()) });

    expect(await result.current.reserve(body)).toEqual(reservationFixture);
    expect(apiClient.post).toHaveBeenCalledWith('/reservations', body);
  });

  it('cancel should fire cancelReservation', async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({ data: null });
    const { result } = renderHook(() => useReservations(), { wrapper: storeWrapper(setupStore()) });

    expect(await result.current.cancel(reservationFixture.id)).toBe(reservationFixture.id);
    expect(apiClient.delete).toHaveBeenCalledWith(`/reservations/${reservationFixture.id}`);
  });
});
