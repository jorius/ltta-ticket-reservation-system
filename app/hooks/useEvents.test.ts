// packages
import { renderHook, waitFor } from '@testing-library/react';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

// hooks
import { useEvents } from './useEvents';

// store
import { setupStore } from '../store';

// http
import { apiClient } from '../core/http/client';

// fixtures
import { eventFixture } from '../test/fixtures';

// test utils
import { storeWrapper } from '../test/wrapper';

vi.mock('../core/http/client', () => ({ apiClient: { get: vi.fn() } }));

describe('useEvents', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should hand back events, the selected event, status and error from the store', () => {
    const store = setupStore({
      events: {
        error: null,
        items: [eventFixture],
        selected: eventFixture,
        status: 'succeeded',
      },
    });

    const { result } = renderHook(() => useEvents(), { wrapper: storeWrapper(store) });

    expect(result.current).toMatchObject({
      error: null,
      event: eventFixture,
      events: [eventFixture],
      status: 'succeeded',
    });
  });

  it('loadEvents and loadEvent should fire their thunks', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: eventFixture });
    const { result } = renderHook(() => useEvents(), { wrapper: storeWrapper(setupStore()) });

    result.current.loadEvents();
    result.current.loadEvent(eventFixture.id);

    expect(apiClient.get).toHaveBeenCalledWith('/events');
    expect(apiClient.get).toHaveBeenCalledWith(`/events/${eventFixture.id}`);
    await waitFor(() => expect(result.current.event).toEqual(eventFixture));
  });
});
