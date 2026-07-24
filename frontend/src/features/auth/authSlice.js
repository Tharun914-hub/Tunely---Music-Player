import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { TOKEN_KEY } from '../../api/client';

const savedToken = localStorage.getItem(TOKEN_KEY);

const getErrorMessage = (error) =>
  error.response?.data?.message || 'Something went wrong. Please try again.';

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem(TOKEN_KEY, data.token);
    return data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const register = createAsyncThunk('auth/register', async (details, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', details);
    localStorage.setItem(TOKEN_KEY, data.token);
    return data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: savedToken,
    user: null,
    status: 'idle',
    error: null
  },
  reducers: {
    logout(state) {
      localStorage.removeItem(TOKEN_KEY);
      state.token = null;
      state.user = null;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => { state.status = 'loading'; state.error = null; })
      .addCase(register.pending, (state) => { state.status = 'loading'; state.error = null; })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded'; state.token = action.payload.token; state.user = action.payload.user;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'succeeded'; state.token = action.payload.token; state.user = action.payload.user;
      })
      .addMatcher(
        (action) => action.type === 'auth/login/rejected' || action.type === 'auth/register/rejected',
        (state, action) => { state.status = 'failed'; state.error = action.payload; }
      );
  }
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
