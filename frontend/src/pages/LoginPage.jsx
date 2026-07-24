import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../features/auth/authSlice';
import AuthLayout from '../components/AuthLayout';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const { status, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event) {
    event.preventDefault();
    const result = await dispatch(login(form));
    if (login.fulfilled.match(result)) navigate(location.state?.from?.pathname || '/', { replace: true });
  }

  return <AuthLayout title="Welcome back" footer={<><span>New here? </span><Link className="text-violet-300" to="/register">Create an account</Link></>}>
    <form className="mt-6 space-y-4" onSubmit={submit}>
      <label className="block text-sm">Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
      <label className="block text-sm">Password<input required minLength="6" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
      {error && <p className="text-sm text-rose-400">{error}</p>}
      <button disabled={status === 'loading'} className="w-full rounded-lg bg-violet-500 px-4 py-2 font-semibold hover:bg-violet-400 disabled:opacity-50">{status === 'loading' ? 'Signing in…' : 'Sign in'}</button>
    </form>
  </AuthLayout>;
}
