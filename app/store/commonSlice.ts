// packages
import {
  createSlice,
  isFulfilled,
  isPending,
  isRejected,
} from '@reduxjs/toolkit';

// contracts
import type { RequestStatus } from '../core/http/types.ts';

interface CommonState {
  status: RequestStatus;
}

const initialState: CommonState = {
  status: 'idle',
};

// listens to every createAsyncThunk in the app, so new thunks update it with no extra code
// shortcut: with two requests in flight, the first one to finish clears the status; track a pending counter if pages start firing parallel requests
const commonSlice = createSlice({
  initialState,
  name: 'common',
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addMatcher(isPending, (state) => {
        state.status = 'loading';
      })
      .addMatcher(isFulfilled, (state) => {
        state.status = 'succeeded';
      })
      .addMatcher(isRejected, (state) => {
        state.status = 'failed';
      });
  },
});

export const commonReducer = commonSlice.reducer;
