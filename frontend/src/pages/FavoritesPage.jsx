import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFavorites, request } from '../features/music/musicSlice';
import SongCard from '../components/SongCard';

export default function FavoritesPage() {
     const dispatch = useDispatch();
     const favorites = useSelector((state) => state.music.favorites);
     useEffect(() => { dispatch(fetchFavorites()); }, [dispatch]);
     async function remove(song) { await request('delete', `/users/me/favorites/${song._id}`);
     dispatch(fetchFavorites()); }
     return <><h1 className="mb-7 text-3xl font-bold">Favorites</h1><div className="space-y-3">{favorites.map((song) => <SongCard key={song._id} song={song} queue={favorites} compact isFavorite onFavorite={remove} />)}
     </div>{!favorites.length && <p className="text-slate-400">Favorite songs from Browse to find them here.</p>}</>;
    }
