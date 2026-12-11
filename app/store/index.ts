// packages
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';

// slices
import { commonReducer } from './commonSlice.ts';
import { eventsReducer } from './eventsSlice.ts';
import { ordersReducer } from './ordersSlice.ts';
import { reservationsReducer } from './reservationsSlice.ts';

const rootReducer = combineReducers({
  common: commonReducer,
  events: eventsReducer,
  orders: ordersReducer,
  reservations: reservationsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

// tests build a fresh store per test, optionally seeded with preloadedState
export const setupStore = (preloadedState?: Partial<RootState>) => configureStore({
  preloadedState,
  reducer: rootReducer,
});

export const store = setupStore();

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];

// Typed hooks: use these instead of plain useDispatch/useSelector.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
