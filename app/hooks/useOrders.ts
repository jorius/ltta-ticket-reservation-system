// packages
import { useCallback } from 'react';

// store
import { confirmReservation } from '../store/ordersSlice.ts';
import { useAppDispatch, useAppSelector } from '../store/index.ts';

export function useOrders() {
  const dispatch = useAppDispatch();
  const {
    current,
    error,
    status,
  } = useAppSelector((state) => state.orders);

  const confirm = useCallback((reservationId: string) => dispatch(confirmReservation(reservationId)).unwrap(), [dispatch]);

  return {
    confirm,
    error,
    order: current,
    status,
  };
}
