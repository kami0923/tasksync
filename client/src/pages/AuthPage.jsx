import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SquareCheckBig, SquareKanban, ShieldCheck, Users, User, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import api from '../api';
import Button from '../components/Button';
import { Input } from '../components/Input';

const POINTS = [
  [SquareKanban, 'See all work on one simple board'],
  [Users, 'Assign tasks to the right person'],
  [ShieldCheck, 'Only members can open a workspace']
];

// A small drawing of the board, for decoration only
function Preview() {
  return (
    <div aria-hidden="true" className="grid max-w-lg grid-cols-3 gap-3 rounded-2xl bg-white/15 p-4 shadow-2xl backdrop-blur">
      {[['To Do', 2], ['Doing', 1], ['Done', 3]].map(([title, count]) => (
        <div key={title} className="rounded-xl bg-white/15 p-3">
          <p className="mb-2 text-xs font-semibold">{title}</p>
          {Array.from({ length: count }, (_, i) => (
            <div key={i} className="mb-2 rounded-lg bg-white p-2">
              <div className="h-2 w-4/5 rounded bg-slate-300" />
              <div className="mt-2 h-2 w-2/5 rounded bg-indigo-500/40" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const { confirm, ...body } = form;
    if (isRegister && confirm !== body.password) return setError('Passwords do not match');
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${mode}`, body);
      localStorage.setItem('token', data.token);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot reach the server');
      setBusy(false);
    }
  };

  const password = (name, label) => (
    <Input label={label} name={name} icon={Lock} placeholder={label} type={show ? 'text' : 'password'}
      value={form[name]} onChange={change} minLength={isRegister ? 8 : undefined} autoComplete={isRegister ? 'new-password' : 'current-password'} required
      trailing={(
        <Button variant="ghost" size="icon" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </Button>
      )} />
  );

  return (
    <div className="grid min-h-screen bg-indigo-100 lg:grid-cols-2">
      <section className="hidden flex-col justify-center gap-10 bg-linear-to-br from-indigo-600 to-violet-600 p-12 text-white lg:flex xl:p-20">
        <div>
          <h2 className="text-4xl leading-tight font-bold xl:text-5xl">Plan. Collaborate.<br />Get things done.</h2>
          <p className="mt-4 max-w-md text-white/80">One shared place for your team's tasks, deadlines and progress.</p>
        </div>
        <Preview />
        <ul className="flex flex-col gap-3 text-sm">
          {POINTS.map(([Icon, text]) => <li key={text} className="flex items-center gap-3"><Icon size={18} /> {text}</li>)}
        </ul>
      </section>

      <main className="grid place-items-center p-4">
        <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-4 rounded-3xl bg-white p-6 shadow-xl sm:p-8">
          <div className="flex items-center justify-center gap-2 text-2xl font-bold">
            <SquareCheckBig className="text-indigo-600" size={30} /> TaskSync
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold">{isRegister ? 'Create account' : 'Welcome back!'}</h1>
            <p className="text-sm text-slate-500">{isRegister ? 'Join TaskSync and start collaborating' : 'Sign in to your account'}</p>
          </div>
          {isRegister && <Input label="Full name" name="name" icon={User} placeholder="Full name" autoComplete="name" value={form.name} onChange={change} required />}
          <Input label="Email address" name="email" type="email" icon={Mail} placeholder="Email address" autoComplete="email" value={form.email} onChange={change} required />
          {password('password', 'Password')}
          {isRegister && password('confirm', 'Confirm password')}
          {isRegister && <p className="text-xs text-slate-500">Use at least 8 characters.</p>}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? (isRegister ? 'Creating account...' : 'Signing in...') : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={16} />
          </Button>
          <p className="text-center text-sm text-slate-500">
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
            <Link className="font-semibold text-indigo-600" to={isRegister ? '/login' : '/register'} state={location.state}>
              {isRegister ? 'Log in' : 'Sign up'}
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
