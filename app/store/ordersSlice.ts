import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { apiClient, type ApiError } from '../core/http/client.ts';
import type { Order, RequestStatus } from '../core/http/types.ts';

interface OrdersState {
  current: Order | null;
  status: RequestStatus;
  error: ApiError | null;
}

const initialState: OrdersState = {
  current: null,
  error: null,
  status: 'idle',
};

export const confirmReservation = createAsyncThunk<Order, string, { rejectValue: ApiError }>('orders/confirmReservation',async (reservationId, { rejectWithValue }) => {
  try {
    return (await apiClient.post<Order>(`/reservations/${reservationId}/confirm`)).data;
  } catch (error) {
    return rejectWithValue(error as ApiError);
  }
});

const ordersSlice = createSlice({
  initialState,
  name: 'orders',
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(confirmReservation.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(confirmReservation.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.current = action.payload;
      })
      .addCase(confirmReservation.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? null;
      });
  },
});

export const ordersReducer = ordersSlice.reducer;
