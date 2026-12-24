import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SquareCheckBig, ClipboardList, Rocket, User, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import api from './api';

function Field({ icon: Icon, children, ...props }) {
  return (
    <label className="relative block">
      <span className="sr-only">{props.placeholder}</span>
      <Icon size={17} className="absolute top-3 left-3 text-slate-400" />
      <input {...props} required className="w-full py-2.5 pr-11 pl-10" />
      {children}
    </label>
  );
}

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const Art = isRegister ? Rocket : ClipboardList;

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
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot reach the server');
      setBusy(false);
    }
  };

  const password = (name, placeholder) => (
    <Field icon={Lock} name={name} placeholder={placeholder} type={show ? 'text' : 'password'}
      value={form[name]} onChange={change} minLength={isRegister ? 8 : undefined}>
      <button type="button" aria-label="Show or hide password" onClick={() => setShow(!show)}
        className="absolute top-1.5 right-1.5 bg-transparent p-2 text-slate-400 hover:bg-slate-100">
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </Field>
  );

  return (
    <div className="grid min-h-screen bg-indigo-100 lg:grid-cols-2">
      <section className="hidden flex-col items-center justify-center gap-6 bg-linear-to-br from-indigo-500 to-violet-600 p-12 text-center text-white lg:flex">
        <div className="rounded-[2.5rem] bg-white/15 p-12 shadow-2xl backdrop-blur"><Art size={140} strokeWidth={1.2} /></div>
        <h2 className="text-4xl font-bold">Plan. Collaborate.<br />Get things done.</h2>
        <p className="max-w-sm text-white/80">Organize projects, assign tasks and track progress together.</p>
      </section>

      <main className="grid place-items-center p-4">
        <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-4 rounded-3xl bg-white p-8 shadow-xl">
          <div className="flex items-center justify-center gap-2 text-2xl font-bold">
            <SquareCheckBig className="text-indigo-600" size={30} /> TaskSync
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold">{isRegister ? 'Create account' : 'Welcome back!'}</h1>
            <p className="text-sm text-slate-500">{isRegister ? 'Join TaskSync and start collaborating' : 'Sign in to your account'}</p>
          </div>
          {isRegister && <Field icon={User} name="name" placeholder="Full name" value={form.name} onChange={change} />}
          <Field icon={Mail} name="email" type="email" placeholder="Email address" value={form.email} onChange={change} />
          {password('password', 'Password')}
          {isRegister && password('confirm', 'Confirm password')}
          {isRegister && <p className="text-xs text-slate-500">Use at least 8 characters.</p>}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="py-3">
            {busy ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={16} />
          </button>
          <p className="text-center text-sm text-slate-500">
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
            <Link className="font-semibold text-indigo-600" to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Log in' : 'Sign up'}
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}