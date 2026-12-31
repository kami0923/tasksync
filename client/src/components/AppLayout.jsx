import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { SquareKanban, Users, Menu, LayoutDashboard, CircleAlert } from 'lucide-react';
import api from '../api';
import Button from './Button';
import EmptyState from './EmptyState';
import ProfileMenu from './ProfileMenu';
import Sidebar from './Sidebar';
import Skeleton from './Skeleton';
import WorkspaceForm from './WorkspaceForm';

const PAGES = [
  { path: 'overview', label: 'Overview', icon: LayoutDashboard },
  { path: 'board', label: 'Board', icon: SquareKanban },
  { path: 'members', label: 'Members', icon: Users }
];

// The frame around every signed-in page: sidebar, top bar, and the page itself in <Outlet />
export default function AppLayout() {
  const { workspaceId } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [workspaces, setWorkspaces] = useState(null);
  const [failed, setFailed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [creating, setCreating] = useState(false);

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

  const switchWorkspace = (id) => {
    setMenuOpen(false);
    navigate(`/w/${id}/${page.path}`);
  };

  const startCreating = () => {
    setMenuOpen(false);
    setCreating(true);
  };

  const workspaceCreated = async (created) => {
    await reload();
    setCreating(false);
    navigate(`/w/${created._id}/overview`);
    toast.success('Workspace created');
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
    return <Outlet key={workspaceId} context={{ me, workspaces, workspace, reload, startCreating }} />;
  };

  return (
    <div className="min-h-screen lg:pl-64" onKeyDown={(e) => e.key === 'Escape' && setMenuOpen(false)}>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} pages={PAGES}
        workspaces={workspaces || []} workspace={workspace}
        onSwitch={switchWorkspace} onNewWorkspace={startCreating} />

      <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 md:px-8">
        <Button variant="ghost" size="icon" aria-label="Open menu" aria-expanded={menuOpen} aria-controls="sidebar"
          onClick={() => setMenuOpen(true)} className="lg:hidden">
          <Menu size={20} />
        </Button>
        <div className="min-w-0 flex-1">
          {workspace && <p className="truncate text-xs text-slate-500">{workspace.name}</p>}
          <h1 className="truncate text-lg leading-tight font-bold">{workspace ? page.label : 'TaskSync'}</h1>
        </div>
        {me && <ProfileMenu me={me} onLogout={logout} />}
      </header>

      <main className="mx-auto max-w-7xl p-4 md:p-8">{content()}</main>

      {creating && <WorkspaceForm onCreated={workspaceCreated} onClose={() => setCreating(false)} />}
    </div>
  );
}
