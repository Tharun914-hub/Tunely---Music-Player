import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import musicReducer from '../features/music/musicSlice';
import playerReducer from '../features/player/playerSlice';

export const store = configureStore({
  reducer: { auth: authReducer, music: musicReducer, player: playerReducer }
});
