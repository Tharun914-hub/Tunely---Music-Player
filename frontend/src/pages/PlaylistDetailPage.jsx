import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPlaylists, fetchSongs, request } from '../features/music/musicSlice';
import SongCard from '../components/SongCard';

export default function PlaylistDetailPage() {
  const { id } = useParams(); const dispatch = useDispatch(); const { playlists, songs } = useSelector((state) => state.music); const [selected, setSelected] = useState('');
  useEffect(() => { dispatch(fetchPlaylists()); dispatch(fetchSongs()); }, [dispatch]);
  const playlist = useMemo(() => playlists.find((item) => item._id === id), [playlists, id]);
  if (!playlist) return <p className="text-slate-400">Loading playlist…</p>;
  const addable = songs.filter((song) => !playlist.songs.some((item) => item._id === song._id));
  async function add() { if (selected) { await request('put', `/playlists/${id}/songs`, { songId: selected }); setSelected(''); dispatch(fetchPlaylists()); } }
  async function remove(song) { await request('delete', `/playlists/${id}/songs/${song._id}`); dispatch(fetchPlaylists()); }
  return <><Link to="/playlists" className="text-sm text-violet-300">← Playlists</Link><h1 className="mt-3 text-3xl font-bold">{playlist.title}</h1><div className="my-6 flex max-w-xl gap-2"><select className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-800 px-3" value={selected} onChange={(event) => setSelected(event.target.value)}><option value="">Add a song…</option>{addable.map((song) => <option key={song._id} value={song._id}>{song.title} — {song.artist}</option>)}</select><button onClick={add} disabled={!selected} className="rounded-lg bg-violet-500 px-4 disabled:opacity-50">Add</button></div><div className="space-y-3">{playlist.songs.map((song) => <SongCard key={song._id} song={song} queue={playlist.songs} compact><button onClick={() => remove(song)} className="rounded-lg border border-rose-900 px-3 py-1.5 text-sm text-rose-300">Remove</button></SongCard>)}</div>{!playlist.songs.length && <p className="text-slate-400">This playlist is empty.</p>}</>;
}
