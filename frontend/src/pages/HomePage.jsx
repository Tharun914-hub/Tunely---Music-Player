import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFavorites, fetchPlaylists, fetchSongs, request } from '../features/music/musicSlice';
import SongCard from '../components/SongCard';

export default function HomePage() {
  const dispatch = useDispatch();
  const { songs, favorites, status } = useSelector((state) => state.music);
  const [search, setSearch] = useState('');
  useEffect(() => { dispatch(fetchSongs()); dispatch(fetchFavorites());
  dispatch(fetchPlaylists()); }, [dispatch]);
  const filteredSongs = useMemo(() => songs.filter((song) => `${song.title} ${song.artist} ${song.album || ''}`.toLowerCase().includes(search.toLowerCase())), [songs, search]);
  async function favorite(song) {
     try {
        if (favorites.some((item) => item._id === song._id)) await request('delete', `/users/me/favorites/${song._id}`);
        else await request('put', `/users/me/favorites/${song._id}`); dispatch(fetchFavorites());
      }
        catch { /* API errors are recoverable by reloading */ } }
  return <><header className="mb-8"><p className="text-violet-300">Discover</p><h1 className="text-3xl font-bold">Find your next favorite</h1><input className="mt-5 max-w-xl" placeholder="Search songs, artists, or albums" value={search} onChange={(event) => setSearch(event.target.value)} /></header>{status === 'loading' && <p className="text-slate-400">Loading songs…</p>}<section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{filteredSongs.map((song) => <SongCard key={song._id} song={song} queue={filteredSongs} isFavorite={favorites.some((item) => item._id === song._id)} onFavorite={favorite} />)}</section>{status !== 'loading' && !filteredSongs.length && <p className="text-slate-400">No songs match your search.</p>}</>;
}
