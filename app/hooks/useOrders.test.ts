// packages
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// hooks
import { useOrders } from './useOrders';

// store
import { setupStore } from '../store';

// http
import { apiClient } from '../core/http/client';

// fixtures
import { orderFixture, reservationFixture } from '../test/fixtures';

// test utils
import { storeWrapper } from '../test/wrapper';

vi.mock('../core/http/client', () => ({ apiClient: { post: vi.fn() } }));

describe('useOrders', () => {
  it('confirm should fire confirmReservation and resolve with the order', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({ data: orderFixture });
    const { result } = renderHook(() => useOrders(), { wrapper: storeWrapper(setupStore()) });

    expect(await result.current.confirm(reservationFixture.id)).toEqual(orderFixture);
    expect(apiClient.post).toHaveBeenCalledWith(`/reservations/${reservationFixture.id}/confirm`);
  });

  it('confirm should reject with the ApiError', async () => {
    const apiError = { message: 'Reservation expired', status: 410 };
    vi.mocked(apiClient.post).mockRejectedValue(apiError);
    const { result } = renderHook(() => useOrders(), { wrapper: storeWrapper(setupStore()) });

    await expect(result.current.confirm(reservationFixture.id)).rejects.toEqual(apiError);
  });
});
