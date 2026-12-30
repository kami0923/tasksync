import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { SquareCheckBig, SquareKanban, Users, LogOut, Plus, Menu, LayoutDashboard, Building2, CircleAlert } from 'lucide-react';
import api from '../api';
import Button from './Button';
import EmptyState from './EmptyState';
import { Input, Select } from './Input';
import Skeleton from './Skeleton';

const PAGES = [
  { path: 'overview', label: 'Overview', icon: LayoutDashboard },
  { path: 'board', label: 'Board', icon: SquareKanban },
  { path: 'members', label: 'Members', icon: Users }
];
const ITEM = 'flex h-10 w-full shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm font-medium';

// The frame around every signed-in page: sidebar, heading, and the page itself in <Outlet />
export default function AppLayout() {
  const { workspaceId } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [workspaces, setWorkspaces] = useState(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');

  const page = PAGES.find((p) => pathname.endsWith(`/${p.path}`)) || PAGES[0];
  const workspace = workspaces?.find((w) => w._id === workspaceId);

  useEffect(() => {
    Promise.all([api.get('/auth/me'), api.get('/workspaces')])
      .then(([user, list]) => {
        setMe(user.data);
        setWorkspaces(list.data);
      })
      .catch(() => setFailed(true));
  }, []);

  // Remember the workspace so "/" can open it next time
  useEffect(() => {
    if (workspace) localStorage.setItem('workspaceId', workspace._id);
  }, [workspace]);

  const reload = async () => setWorkspaces((await api.get('/workspaces')).data);

  const createWorkspace = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/workspaces', { name });
      await reload();
      setName('');
      setOpen(false);
      navigate(`/w/${data._id}/overview`);
      toast.success('Workspace created');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('workspaceId');
    window.location.href = '/login';
  };

  const content = () => {
    if (failed) return <EmptyState icon={CircleAlert} title="Cannot reach the server" text="Check that the server is running, then refresh the page." />;
    if (!workspaces) return <Skeleton />;
    if (workspaceId && !workspace) return (
      <EmptyState icon={CircleAlert} title="Workspace not found" text="It may have been removed, or you may not be a member.">
        <Link className="font-semibold text-indigo-600" to="/">Go to my workspaces</Link>
      </EmptyState>
    );
    // key: start the page fresh when the workspace changes
    return <Outlet key={workspaceId} context={{ me, workspaces, workspace, reload }} />;
  };

  return (
    <div className="min-h-screen pl-16" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      {open && <div className="fixed inset-0 z-5 bg-slate-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-6 flex flex-col gap-4 overflow-hidden bg-slate-900 p-3 text-slate-200 transition-all duration-300 ${open ? 'w-64 shadow-2xl' : 'w-16'}`}>
        <button type="button" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)} className={`${ITEM} hover:bg-white/10`}>
          <Menu size={20} className="shrink-0" />
          {open && <span className="flex items-center gap-2 text-lg font-bold"><SquareCheckBig className="text-indigo-500" /> TaskSync</span>}
        </button>

        {open ? (
          <>
            {workspaces?.length > 0 && (
              <Select label="Workspace" value={workspace?._id || ''} onChange={(e) => navigate(`/w/${e.target.value}/${page.path}`)}>
                {!workspace && <option value="" disabled>Choose a workspace</option>}
                {workspaces.map((w) => <option key={w._id} value={w._id}>{w.name}</option>)}
              </Select>
            )}
            <form className="flex gap-2" onSubmit={createWorkspace}>
              <Input label="New workspace" placeholder="New workspace" className="min-w-0 flex-1" value={name} onChange={(e) => setName(e.target.value)} required />
              <Button type="submit" size="icon" aria-label="Create workspace"><Plus size={16} /></Button>
            </form>
          </>
        ) : (
          <button type="button" title="Workspaces" aria-label="Workspaces" onClick={() => setOpen(true)} className={`${ITEM} bg-white/10`}>
            <Building2 size={20} className="shrink-0" />
          </button>
        )}

        {workspace && (
          <nav className="flex flex-col gap-1">
            {PAGES.map(({ path, label, icon: Icon }) => (
              <NavLink key={path} to={`/w/${workspace._id}/${path}`} title={label} aria-label={label} onClick={() => setOpen(false)}
                className={({ isActive }) => `${ITEM} ${isActive ? 'bg-indigo-600 text-white' : 'hover:bg-white/10'}`}>
                <Icon size={20} className="shrink-0" /> {open && label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="mt-auto flex flex-col gap-2">
          {open && <span className="truncate px-2.5 text-sm">{me?.name}</span>}
          <button type="button" title="Log out" aria-label="Log out" onClick={logout} className={`${ITEM} hover:bg-white/10`}>
            <LogOut size={20} className="shrink-0" /> {open && 'Log out'}
          </button>
        </div>
      </aside>

      <main className="p-4 md:p-8">
        {workspace && (
          <header className="mb-6">
            <p className="text-sm text-slate-500">{workspace.name}</p>
            <h1 className="text-2xl font-bold">{page.label}</h1>
          </header>
        )}
        {content()}
      </main>
    </div>
  );
}
