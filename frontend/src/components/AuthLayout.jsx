import { Link } from 'react-router-dom';

export default function AuthLayout({ title, children, footer }) {
  return (
    <main className="grid min-h-screen place-items-center p-5">
      <section className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-7 shadow-2xl">
        <Link to="/" className="text-sm font-bold tracking-widest text-violet-300">MUSIC APP</Link>
        <h1 className="mt-5 text-3xl font-bold">{title}</h1>
        {children}
        <p className="mt-5 text-center text-sm text-slate-400">{footer}</p>
      </section>
    </main>
  );
}
