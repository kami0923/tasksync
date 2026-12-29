import { useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { SquareCheckBig, SquareKanban, Users, LogOut, Plus, UserMinus, Menu, LayoutDashboard, Building2 } from 'lucide-react';
import api from './api';
import Board from './Board';
import Overview from './Overview';

const PAGES = [['Overview', LayoutDashboard], ['Board', SquareKanban], ['Members', Users]];

// Keep the saved workspace if it still exists, otherwise use the first one
const pickWorkspace = (list, id) => (list.some((w) => w._id === id) ? id : list[0]?._id || '');

export default function Dashboard() {
  const [me, setMe] = useState(null);
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedId, setSelectedId] = useState(() => localStorage.getItem('workspaceId') || '');
  const [page, setPage] = useState('Overview');
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const selected = workspaces.find((w) => w._id === selectedId);
  const isOwner = selected?.owner === me?.id;

  const load = async () => {
    const { data } = await api.get('/workspaces');
    setWorkspaces(data);
    setSelectedId((id) => pickWorkspace(data, id));
  };

  const run = async (action, success) => {
    try {
      await action();
      await load();
      if (success) toast.success(success);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    }
  };

  useEffect(() => {
    Promise.all([api.get('/auth/me'), api.get('/workspaces')])
      .then(([user, list]) => {
        setMe(user.data);
        setWorkspaces(list.data);
        setSelectedId((id) => pickWorkspace(list.data, id));
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Cannot reach the server'));
  }, []);

  // Remember the selected workspace so a refresh does not lose it
  useEffect(() => {
    if (selectedId) localStorage.setItem('workspaceId', selectedId);
  }, [selectedId]);

  const createWorkspace = (e) => {
    e.preventDefault();
    run(async () => {
      const { data } = await api.post('/workspaces', { name });
      setSelectedId(data._id);
      setName('');
    }, 'Workspace created');
  };

  const addMember = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post(`/workspaces/${selectedId}/members`, { email });
      setEmail('');
    }, 'Member added');
  };

  const removeMember = (m) => {
    if (!window.confirm(`Remove ${m.name}?`)) return;
    run(() => api.delete(`/workspaces/${selectedId}/members/${m._id}`), 'Member removed');
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('workspaceId');
    window.location.href = '/login';
  };

  return (
<div className="min-h-screen pl-16" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>      <Toaster richColors position="top-right" />
      {open && <div className="fixed inset-0 z-5 bg-slate-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} />}

<aside className={`fixed inset-y-0 left-0 z-6 flex flex-col gap-4 overflow-hidden bg-slate-900 p-3 text-slate-200 transition-all duration-300 ${open ? 'w-64 shadow-2xl' : 'w-16'}`}>
  <button aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}
    className="h-10 justify-start bg-transparent px-2.5 hover:bg-white/10">
    <Menu size={20} className="shrink-0" />
    {open && <span className="flex items-center gap-2 text-lg font-bold"><SquareCheckBig className="text-indigo-500" /> TaskSync</span>}
  </button>

  {open ? (
    <>
      <select aria-label="Workspace" className="text-slate-900" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
        {workspaces.map((w) => <option key={w._id} value={w._id}>{w.name}</option>)}
      </select>
      <form className="flex gap-2" onSubmit={createWorkspace}>
        <input aria-label="New workspace" className="min-w-0 flex-1 text-slate-900" placeholder="New workspace" value={name} onChange={(e) => setName(e.target.value)} required />
        <button aria-label="Create workspace"><Plus size={16} /></button>
      </form>
    </>
  ) : (
    <button title="Workspaces" aria-label="Workspaces" onClick={() => setOpen(true)} className="h-10 bg-white/10 px-2.5">
<Building2 size={20} />
    </button>
  )}

  <nav className="flex flex-col gap-1">
    {PAGES.map(([label, Icon]) => (
      <button key={label} title={label} aria-label={label} onClick={() => { setPage(label); setOpen(false); }}
        className={`h-10 justify-start px-2.5 ${page === label ? 'bg-indigo-600' : 'bg-transparent hover:bg-white/10'}`}>
        <Icon size={20} className="shrink-0" /> {open && label}
      </button>
    ))}
  </nav>

  <div className="mt-auto flex flex-col gap-2">
    {open && <span className="truncate px-2.5 text-sm">{me?.name}</span>}
    <button title="Log out" aria-label="Log out" onClick={logout} className="h-10 justify-start bg-transparent px-2.5 hover:bg-white/10">
      <LogOut size={20} className="shrink-0" /> {open && 'Log out'}
    </button>
  </div>
</aside>

      <main className="min-w-0 flex-1 p-4 md:p-8">
  <header className="mb-6">
    <p className="text-sm text-slate-500">{selected?.name}</p>
    <h1 className="text-2xl font-bold">{page}</h1>
  </header>

  {!selected && <p className="text-slate-500">Create a workspace to get started.</p>}

  {selected && page === 'Overview' && (
    <Overview key={selected._id} workspace={selected} me={me}
      onNew={() => { sessionStorage.setItem('newTask', '1'); setPage('Board'); }} />
  )}

  {selected && page === 'Board' && (
    <Board key={selected._id + selected.members.length} workspace={selected} me={me} />
  )}

  {selected && page === 'Members' && (
    <div className="max-w-2xl">
      {isOwner && (
        <form className="row" onSubmit={addMember}>
          <input type="email" aria-label="Member email" placeholder="Member's email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <button>Add member</button>
        </form>
      )}
      {selected.members.map((m) => (
        <div key={m._id} className="mb-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 font-semibold text-indigo-700">{m.name[0]}</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{m.name}</p>
            <p className="truncate text-sm text-slate-500">{m.email}</p>
          </div>
          <span className="text-xs text-slate-500">{m._id === selected.owner ? 'Owner' : 'Member'}</span>
          {isOwner && m._id !== selected.owner && (
            <button aria-label={`Remove ${m.name}`} className="bg-transparent text-red-600 hover:bg-red-50" onClick={() => removeMember(m)}><UserMinus size={18} /></button>
          )}
        </div>
      ))}
    </div>
  )}
</main>
    </div>
  );
}
