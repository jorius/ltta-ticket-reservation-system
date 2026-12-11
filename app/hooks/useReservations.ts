// packages
import { useCallback } from 'react';

// store
import type { CreateReservationBody } from '../core/http/types.ts';
import { cancelReservation, createReservation } from '../store/reservationsSlice.ts';
import { useAppDispatch, useAppSelector } from '../store/index.ts';

export function useReservations() {
  const dispatch = useAppDispatch();
  const {
    current,
    error,
    status,
  } = useAppSelector((state) => state.reservations);

  // .unwrap() lets the caller await the result or catch the ApiError (e.g. 409 to refresh availability).
  const reserve = useCallback((body: CreateReservationBody) => dispatch(createReservation(body)).unwrap(), [dispatch]);
  const cancel = useCallback((id: string) => dispatch(cancelReservation(id)).unwrap(), [dispatch]);

  return {
    cancel,
    error,
    reservation: current,
    reserve,
    status,
  };
}
