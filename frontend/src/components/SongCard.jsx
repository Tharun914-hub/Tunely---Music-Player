import { useDispatch } from 'react-redux';
import { play } from '../features/player/playerSlice';

export default function SongCard({ song, queue = [], isFavorite, onFavorite, compact = false, children }) {
  const dispatch = useDispatch();
  const start = () => dispatch(play({ song, queue: queue.length ? queue : [song] }));
  return <article className={`group rounded-xl border border-slate-800 bg-slate-900/70 p-3 ${compact ? 'flex items-center gap-3' : ''}`}>
    <div className={`${compact ? 'h-12 w-12' : 'aspect-square w-full'} overflow-hidden rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-700`}>
      {song.coverUrl && <img src={song.coverUrl} alt="" className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
    </div>
    <div className={compact ? 'min-w-0 flex-1' : 'mt-3'}><h3 className="truncate font-semibold">{song.title}</h3><p className="truncate text-sm text-slate-400">{song.artist}</p></div>
    <div className={compact ? 'flex items-center gap-2' : 'mt-3 flex gap-2'}><button onClick={start} className="rounded-full  px-3 py-1.5 text-sm font-semibold">▶ Play</button>{onFavorite && <button onClick={() => onFavorite(song)} aria-label="Toggle favorite" className="rounded-full border border-slate-700 px-3 py-1.5 text-sm">{isFavorite ? '♥' : '♡'}</button>}{children}</div>
  </article>;
}
