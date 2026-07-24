import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../features/auth/authSlice';
import AuthLayout from '../components/AuthLayout';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const { status, error } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    const result = await dispatch(register(form));
    if (register.fulfilled.match(result)) navigate('/', { replace: true });
  }

  return <AuthLayout title="Create your account" footer={<><span>Already have an account? </span><Link className="text-violet-300" to="/login">Sign in</Link></>}>
    <form className="mt-6 space-y-4" onSubmit={submit}>
      <label className="block text-sm">Username<input required minLength="3" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></label>
      <label className="block text-sm">Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
      <label className="block text-sm">Password<input required minLength="6" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
      {error && <p className="text-sm text-rose-400">{error}</p>}
      <button disabled={status === 'loading'} className="w-full rounded-lg bg-violet-500 px-4 py-2 font-semibold hover:bg-violet-400 disabled:opacity-50">{status === 'loading' ? 'Creating account…' : 'Create account'}</button>
    </form>
  </AuthLayout>;
}
