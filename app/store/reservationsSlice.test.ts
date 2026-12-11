// packages
import { describe, expect, it } from 'vitest';

// store
import { confirmReservation } from './ordersSlice';
import {
  cancelReservation,
  createReservation,
  reservationsReducer,
} from './reservationsSlice';

// contracts
import { RESERVATION_STATUS } from '../core/http/types';

// fixtures
import { orderFixture, reservationFixture } from '../test/fixtures';

const body = {
  customer: reservationFixture.customer,
  eventId: reservationFixture.eventId,
  quantity: reservationFixture.quantity,
  tierId: reservationFixture.tier.id,
};
const held = reservationsReducer(undefined, createReservation.fulfilled(
  reservationFixture,
  'request',
  body,
));

describe('reservationsSlice', () => {
  it('createReservation.fulfilled should keep the reservation', () => {
    expect(held.current).toEqual(reservationFixture);
    expect(held.status).toBe('succeeded');
  });

  it('cancelReservation.fulfilled should mark the reservation CANCELLED', () => {
    const state = reservationsReducer(held, cancelReservation.fulfilled(
      reservationFixture.id,
      'request',
      reservationFixture.id,
    ));

    expect(state.current?.status).toBe(RESERVATION_STATUS.CANCELLED);
  });

  it('confirmReservation.fulfilled should mark the reservation CONFIRMED', () => {
    const state = reservationsReducer(held, confirmReservation.fulfilled(
      orderFixture,
      'request',
      reservationFixture.id,
    ));

    expect(state.current?.status).toBe(RESERVATION_STATUS.CONFIRMED);
  });

  it('rejected thunks should keep the ApiError', () => {
    const apiError = { message: 'Not enough tickets available', status: 409 };
    const state = reservationsReducer(undefined, createReservation.rejected(
      null,
      'request',
      body,
      apiError,
    ));

    expect(state.error).toEqual(apiError);
    expect(state.status).toBe('failed');
  });
});
