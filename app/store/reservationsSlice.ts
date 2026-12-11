import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { apiClient, type ApiError } from '../core/http/client.ts';
import { RESERVATION_STATUS } from '../core/http/types.ts';
import type { CreateReservationBody, RequestStatus, Reservation } from '../core/http/types.ts';
import { confirmReservation } from './ordersSlice.ts';

interface ReservationsState {
  current: Reservation | null;
  status: RequestStatus;
  error: ApiError | null;
}

const initialState: ReservationsState = {
  current: null,
  error: null,
  status: 'idle',
};

export const createReservation = createAsyncThunk<Reservation, CreateReservationBody, { rejectValue: ApiError }>('reservations/create',async (body, { rejectWithValue }) => {
  try {
    return (await apiClient.post<Reservation>('/reservations', body)).data;
  } catch (error) {
    return rejectWithValue(error as ApiError);
  }
});

export const cancelReservation = createAsyncThunk<string, string, { rejectValue: ApiError }>('reservations/cancel',async (id, { rejectWithValue }) => {
  try {
    await apiClient.delete(`/reservations/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error as ApiError);
  }
});

const reservationsSlice = createSlice({
  initialState,
  name: 'reservations',
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createReservation.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(createReservation.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.current = action.payload;
      })
      .addCase(createReservation.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? null;
      })
      .addCase(cancelReservation.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(cancelReservation.fulfilled, (state) => {
        state.status = 'succeeded';
        if (state.current) state.current.status = RESERVATION_STATUS.CANCELLED;
      })
      .addCase(cancelReservation.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? null;
      })
      .addCase(confirmReservation.fulfilled, (state) => {
        if (state.current) state.current.status = RESERVATION_STATUS.CONFIRMED;
      });
  },
});

export const reservationsReducer = reservationsSlice.reducer;
