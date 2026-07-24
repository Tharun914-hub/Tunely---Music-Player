import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { cycleRepeat, next, pause, play, previous, seek, setVolume, toggleMute, toggleShuffle } from '../features/player/playerSlice';
import api from '../api/client';
import {
  FaPlay,
  FaPause,
  FaStepBackward,
  FaStepForward,
  FaRandom,
  FaRedo,
  FaVolumeUp,
  FaVolumeMute
} from "react-icons/fa";

const time = (seconds) => `${Math.floor((seconds || 0) / 60)}:${String(Math.floor((seconds || 0) % 60)).padStart(2, '0')}`;

// This is the app's single, persistent audio element. It stays mounted as routes change.
export default function PlayerBar() {
  const audio = useRef();
  const dispatch = useDispatch();
  const player = useSelector((state) => state.player);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!audio.current) return;
    audio.current.volume = player.volume;
    audio.current.muted = player.isMuted;
    if (player.playbackNonce) audio.current.currentTime = 0;
    if (player.isPlaying) audio.current.play().catch(() => dispatch(pause()));
    else audio.current.pause();
  }, [player.isPlaying, player.currentSong, player.volume, player.isMuted, player.playbackNonce, dispatch]);

  useEffect(() => {
    if (player.currentSong && player.isPlaying) api.post(`/users/me/history/${player.currentSong._id}`).catch(() => {});
  }, [player.currentSong?._id, player.isPlaying]);

  if (!player.currentSong) return null;
  const seekTo = (value) => { if (audio.current) audio.current.currentTime = value; dispatch(seek(value)); };

  return <div className="fixed bottom-14 left-0 right-0 z-20 border-t border-slate-700 bg-slate-900/95 p-3 backdrop-blur md:bottom-0 md:left-56">
    <audio ref={audio} src={player.currentSong.audioUrl} onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)} onTimeUpdate={(event) => dispatch(seek(event.currentTarget.currentTime))} onEnded={() => dispatch(next())} />
    <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
      <div className="min-w-24 flex-1"><p className="truncate font-semibold">{player.currentSong.title}</p><p className="truncate text-xs text-slate-400">{player.currentSong.artist}</p></div>
      <button title="Previous" aria-label="Previous song" onClick={() => dispatch(previous())} className="text-lg text-slate-200 hover:text-violet-300"><FaStepBackward /></button>
      <button title={player.isPlaying ? 'Pause' : 'Play'} aria-label={player.isPlaying ? 'Pause' : 'Play'} onClick={() => dispatch(player.isPlaying ? pause() : play())} className="grid h-12 w-12 place-items-center rounded-full  text-lg hover:bg-violet-400">{player.isPlaying ? <FaPause /> : <FaPlay />}</button>
      <button title="Next" aria-label="Next song" onClick={() => dispatch(next())} className="text-lg text-slate-200 hover:text-violet-300"><FaStepForward /></button>
      <button title="Shuffle" aria-label="Toggle shuffle" aria-pressed={player.shuffle} onClick={() => dispatch(toggleShuffle())} className={`text-lg hover:text-violet-300 ${player.shuffle ? 'text-violet-300' : 'text-slate-200'}`}>⇄</button>
      <button title={`Repeat: ${player.repeat}`} aria-label="Cycle repeat mode" aria-pressed={player.repeat !== 'off'} onClick={() => dispatch(cycleRepeat())} className={`text-lg hover:text-violet-300 ${player.repeat !== 'off' ? 'text-violet-300' : 'text-slate-200'}`}>{player.repeat === 'one' ? '↻¹' : '↻'}</button>
      <button title={player.isMuted || player.volume === 0 ? 'Unmute' : 'Mute'} aria-label="Mute or unmute" onClick={() => dispatch(toggleMute())} className="text-lg text-slate-200 hover:text-violet-300">{player.isMuted || player.volume === 0 ? '◌' : '◉'}</button>
      <input aria-label="Volume" className="w-16 md:w-20" type="range" min="0" max="1" step="0.05" value={player.volume} onChange={(event) => dispatch(setVolume(Number(event.target.value)))} />
      <div className="order-last flex w-full items-center gap-2 text-xs text-slate-400"><span>{time(player.currentTime)}</span><input aria-label="Song position" className="flex-1" type="range" min="0" max={duration || 0} value={Math.min(player.currentTime, duration || 0)} onChange={(event) => seekTo(Number(event.target.value))} /><span>{time(duration)}</span></div>
    </div>
  </div>;
}
