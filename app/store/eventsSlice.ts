// packages
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

// contracts
import type { Event, RequestStatus } from '../core/http/types.ts';

// http
import { apiClient, type ApiError } from '../core/http/client.ts';

interface EventsState {
  items: Event[];
  selected: Event | null;
  status: RequestStatus;
  error: ApiError | null;
}

const initialState: EventsState = {
  error: null,
  items: [],
  selected: null,
  status: 'idle',
};

export const fetchEvents = createAsyncThunk<Event[], void, { rejectValue: ApiError }>('events/fetchAll',async (_, { rejectWithValue }) => {
  try {
    return (await apiClient.get<Event[]>('/events')).data;
  } catch (error) {
    return rejectWithValue(error as ApiError);
  }
});

export const fetchEventById = createAsyncThunk<Event, string, { rejectValue: ApiError }>('events/fetchById',async (id, { rejectWithValue }) => {
  try {
    return (await apiClient.get<Event>(`/events/${id}`)).data;
  } catch (error) {
    return rejectWithValue(error as ApiError);
  }
});

const eventsSlice = createSlice({
  initialState,
  name: 'events',
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? null;
      })
      .addCase(fetchEventById.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchEventById.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.selected = action.payload;
      })
      .addCase(fetchEventById.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? null;
      });
  },
});

export const eventsReducer = eventsSlice.reducer;
