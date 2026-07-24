import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import PlayerBar from './PlayerBar';

const navItems = [['/', 'Browse'], ['/playlists', 'Playlists'], ['/favorites', 'Favorites'], ['/history', 'History']];
export default function AppLayout() {
  const dispatch = useDispatch(); const navigate = useNavigate();
  return <div className="min-h-screen pb-28 md:pl-56"><aside className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-800 bg-slate-950/95 p-3 md:inset-y-0 md:left-0 md:right-auto md:w-56 md:flex-col md:items-stretch md:justify-start md:border-r md:border-t-0"><span className="hidden px-4 pb-8 pt-4 text-lg font-black tracking-widest text-violet-300 md:block">MUSIC APP</span>{navItems.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `rounded-lg px-4 py-3 text-sm ${isActive ? 'bg-violet-500 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>{label}</NavLink>)}<button onClick={() => { dispatch(logout()); navigate('/login'); }} className="hidden mt-auto rounded-lg px-4 py-3 text-left text-slate-400 hover:bg-slate-800 md:block">Sign out</button></aside><main className="mx-auto max-w-7xl p-5 md:p-8"><Outlet /></main><PlayerBar /></div>;
}
