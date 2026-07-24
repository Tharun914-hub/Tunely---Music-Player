import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchHistory } from '../features/music/musicSlice';
import SongCard from '../components/SongCard';

export default function HistoryPage() {
    const dispatch = useDispatch();
    const history = useSelector((state) => state.music.history);
    useEffect(() => { dispatch(fetchHistory()); }, [dispatch]);
    const songs = history.filter((entry) => entry.song).map((entry) => entry.song);
    return <><h1 className="mb-7 text-3xl font-bold">Recently played</h1><div className="space-y-3">
    {history.filter((entry) => entry.song).map((entry) => <div key={entry._id}><SongCard song={entry.song} queue={songs} compact />
    <p className="ml-16 mt-1 text-xs text-slate-500">Played {new Date(entry.playedAt).toLocaleString()}</p></div>)}</div>
    {!history.length && <p className="text-slate-400">Play a song and it will appear here.</p>}</>;
 }
