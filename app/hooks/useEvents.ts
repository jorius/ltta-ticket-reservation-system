// packages
import { useCallback } from 'react';

// store
import { useAppDispatch, useAppSelector } from '../store/index.ts';
import { fetchEventById, fetchEvents } from '../store/eventsSlice.ts';

export function useEvents() {
  const dispatch = useAppDispatch();
  const {
    error,
    items,
    selected,
    status,
  } = useAppSelector((state) => state.events);

  const loadEvents = useCallback(() => dispatch(fetchEvents()), [dispatch]);
  const loadEvent = useCallback((id: string) => dispatch(fetchEventById(id)), [dispatch]);

  return {
    error,
    event: selected,
    events: items,
    loadEvent,
    loadEvents,
    status,
  };
}
