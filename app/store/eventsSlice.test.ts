// packages
import { describe, expect, it } from 'vitest';

// store
import { eventsReducer, fetchEventById, fetchEvents } from './eventsSlice';

// fixtures
import { eventFixture } from '../test/fixtures';

const apiError = { message: 'Event not found', status: 404 };

describe('eventsSlice', () => {
  it('fetchEvents.fulfilled should keep the events', () => {
    const state = eventsReducer(undefined, fetchEvents.fulfilled([eventFixture], 'request'));

    expect(state.items).toEqual([eventFixture]);
    expect(state.status).toBe('succeeded');
  });

  it('fetchEventById.fulfilled should keep the selected event', () => {
    const state = eventsReducer(undefined, fetchEventById.fulfilled(
      eventFixture,
      'request',
      eventFixture.id,
    ));

    expect(state.selected).toEqual(eventFixture);
  });

  it('rejected thunks should keep the ApiError', () => {
    const state = eventsReducer(undefined, fetchEventById.rejected(
      null,
      'request',
      eventFixture.id,
      apiError,
    ));

    expect(state.error).toEqual(apiError);
    expect(state.status).toBe('failed');
  });

  it('pending thunks should wipe the previous error', () => {
    const failed = eventsReducer(undefined, fetchEvents.rejected(
      null,
      'request',
      undefined,
      apiError,
    ));

    expect(eventsReducer(failed, fetchEvents.pending('request')).error).toBeNull();
  });
});
