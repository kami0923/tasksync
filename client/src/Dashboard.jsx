import { useEffect, useState } from 'react';
import api from './api';
import Board from './Board';

export default function Dashboard() {
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const selected = workspaces.find((w) => w._id === selectedId);

  const load = async () => {
    const { data } = await api.get('/workspaces');
    setWorkspaces(data);
    setSelectedId((id) => id || data[0]?._id || '');
  };

  const run = async (action) => {
    try {
      setMessage('');
      await action();
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Something went wrong');
    }
  };

  useEffect(() => { run(async () => {}); }, []);

  const createWorkspace = (e) => {
    e.preventDefault();
    run(async () => {
      const { data } = await api.post('/workspaces', { name });
      setSelectedId(data._id);
      setName('');
    });
  };

  const addMember = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post(`/workspaces/${selectedId}/members`, { email });
      setEmail('');
    });
  };

  const logout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <main>
      <div className="row">
        <h1>TaskSync</h1>
        <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
          {workspaces.map((w) => <option key={w._id} value={w._id}>{w.name}</option>)}
        </select>
        <button onClick={logout}>Log out</button>
      </div>
      <form className="row" onSubmit={createWorkspace}>
        <input placeholder="New workspace name" value={name} onChange={(e) => setName(e.target.value)} required />
        <button>Create workspace</button>
      </form>
      {selected && (
        <form className="row" onSubmit={addMember}>
          <input type="email" placeholder="Member's email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <button>Add member</button>
        </form>
      )}
      {message && <p className="error">{message}</p>}
      {selected && <Board key={selected._id} workspace={selected} />}
    </main>
  );
}