import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../api/client';

const request = (method, url, body) => api({ method, url, data: body }).then((response) => response.data);
export const fetchSongs = createAsyncThunk('music/songs', (params = {}) => api.get('/songs', { params }).then((r) => r.data));
export const fetchPlaylists = createAsyncThunk('music/playlists', () => request('get', '/playlists'));
export const fetchFavorites = createAsyncThunk('music/favorites', () => request('get', '/users/me/favorites'));
export const fetchHistory = createAsyncThunk('music/history', () => request('get', '/users/me/history'));

const musicSlice = createSlice({
  name: 'music', initialState: { songs: [], playlists: [], favorites: [], history: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => builder
    .addCase(fetchSongs.pending, (state) => { state.status = 'loading'; })
    .addCase(fetchSongs.fulfilled, (state, action) => { state.status = 'succeeded'; state.songs = action.payload; })
    .addCase(fetchSongs.rejected, (state) => { state.status = 'failed'; state.error = 'Could not load songs.'; })
    .addCase(fetchPlaylists.fulfilled, (state, action) => { state.playlists = action.payload; })
    .addCase(fetchFavorites.fulfilled, (state, action) => { state.favorites = action.payload; })
    .addCase(fetchHistory.fulfilled, (state, action) => { state.history = action.payload; })
});
export { request };
export default musicSlice.reducer;
