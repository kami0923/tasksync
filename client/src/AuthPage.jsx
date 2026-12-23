import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from './api';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post(`/auth/${mode}`, form);
      localStorage.setItem('token', data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot reach the server');
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h1>{isRegister ? 'Create account' : 'Log in'}</h1>
      {isRegister && <input name="name" placeholder="Name" value={form.name} onChange={change} required />}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} required />
      {error && <p className="error">{error}</p>}
      <button>{isRegister ? 'Sign up' : 'Log in'}</button>
      <Link to={isRegister ? '/login' : '/register'}>
        {isRegister ? 'I already have an account' : 'Create a new account'}
      </Link>
    </form>
  );
}