import { createSlice } from '@reduxjs/toolkit';

const initialState = { currentSong: null, queue: [], isPlaying: false, volume: 0.8, isMuted: false, currentTime: 0, shuffle: false, repeat: 'off', playbackNonce: 0 };
const songIndex = (state) => state.queue.findIndex((song) => song._id === state.currentSong?._id);

const playerSlice = createSlice({
  name: 'player', initialState,
  reducers: {
    play(state, action) {
      if (action.payload?.song) state.currentSong = action.payload.song;
      if (action.payload?.queue) state.queue = action.payload.queue;
      if (state.currentSong) state.isPlaying = true;
    },
    pause(state) { state.isPlaying = false; },
    seek(state, action) { state.currentTime = Math.max(0, action.payload); },
    setVolume(state, action) { state.volume = Math.min(1, Math.max(0, action.payload)); if (state.volume > 0) state.isMuted = false; },
    toggleMute(state) { state.isMuted = !state.isMuted; },
    toggleShuffle(state) { state.shuffle = !state.shuffle; },
    cycleRepeat(state) { state.repeat = state.repeat === 'off' ? 'all' : state.repeat === 'all' ? 'one' : 'off'; },
    addToQueue(state, action) { if (!state.queue.some((song) => song._id === action.payload._id)) state.queue.push(action.payload); },
    removeFromQueue(state, action) {
      const wasCurrent = state.currentSong?._id === action.payload;
      state.queue = state.queue.filter((song) => song._id !== action.payload);
      if (wasCurrent) { state.currentSong = state.queue[0] || null; state.currentTime = 0; }
    },
    reorderQueue(state, action) {
      const requestedIds = action.payload;
      if (requestedIds.length === state.queue.length && new Set(requestedIds).size === requestedIds.length) {
        state.queue = requestedIds.map((id) => state.queue.find((song) => song._id === id)).filter(Boolean);
      }
    },
    clearQueue(state) { state.queue = state.currentSong ? [state.currentSong] : []; },
    next(state) {
      if (!state.queue.length || !state.currentSong) return;
      if (state.repeat === 'one') { state.currentTime = 0; state.playbackNonce += 1; return; }
      const index = songIndex(state);
      if (state.shuffle && state.queue.length > 1) {
        let nextIndex = index;
        while (nextIndex === index) nextIndex = Math.floor(Math.random() * state.queue.length);
        state.currentSong = state.queue[nextIndex];
      } else if (index < state.queue.length - 1) state.currentSong = state.queue[index + 1];
      else if (state.repeat === 'all') state.currentSong = state.queue[0];
      else { state.isPlaying = false; return; }
      state.currentTime = 0;
    },
    previous(state) {
      if (!state.queue.length || !state.currentSong) return;
      const index = songIndex(state);
      if (state.currentTime > 3) { state.currentTime = 0; return; }
      if (state.shuffle && state.queue.length > 1) {
        let previousIndex = index;
        while (previousIndex === index) previousIndex = Math.floor(Math.random() * state.queue.length);
        state.currentSong = state.queue[previousIndex];
      } else if (index > 0) state.currentSong = state.queue[index - 1];
      else if (state.repeat === 'all') state.currentSong = state.queue.at(-1);
      state.currentTime = 0;
    }
  }
});

export const { play, pause, seek, setVolume, toggleMute, toggleShuffle, cycleRepeat, addToQueue, removeFromQueue, reorderQueue, clearQueue, next, previous } = playerSlice.actions;
export default playerSlice.reducer;
