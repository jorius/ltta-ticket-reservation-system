// packages
import { describe, expect, it } from 'vitest';

// store
import { commonReducer } from './commonSlice';
import { fetchEvents } from './eventsSlice';
import { confirmReservation } from './ordersSlice';

describe('commonSlice', () => {
  it('should flip to loading on any pending thunk', () => {
    expect(commonReducer(undefined, fetchEvents.pending('request')).status).toBe('loading');
  });

  it('should flip to succeeded on any fulfilled thunk', () => {
    expect(commonReducer(undefined, fetchEvents.fulfilled([], 'request')).status).toBe('succeeded');
  });

  it('should flip to failed on any rejected thunk', () => {
    expect(commonReducer(undefined, confirmReservation.rejected(
      null,
      'request',
      'id',
    )).status).toBe('failed');
  });
});
