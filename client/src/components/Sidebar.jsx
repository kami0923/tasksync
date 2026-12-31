import { NavLink } from 'react-router-dom';
import { Plus, SquareCheckBig, X } from 'lucide-react';
import { Select } from './Input';

const ITEM = 'flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-white';

// Always visible on large screens (lg). On smaller screens it slides in when "open" is true.
export default function Sidebar({ open, onClose, pages, workspaces, workspace, onSwitch, onNewWorkspace }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-20 bg-slate-900/50 backdrop-blur-sm lg:hidden" onClick={onClose} />}

      <aside id="sidebar" className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col gap-6 overflow-y-auto bg-slate-900 p-4 text-slate-200 transition-all duration-300 lg:visible lg:translate-x-0 ${open ? 'visible translate-x-0 shadow-2xl' : 'invisible -translate-x-full'}`}>
        <div className="flex h-10 items-center gap-2 px-1 text-xl font-bold text-white">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600"><SquareCheckBig size={20} /></span>
          TaskSync
          <button type="button" aria-label="Close menu" onClick={onClose} className="ml-auto rounded-lg p-2 hover:bg-white/10 lg:hidden">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <p className="px-1 text-xs font-semibold tracking-wide text-slate-400 uppercase">Workspace</p>
          {workspaces.length > 0 && (
            <Select label="Workspace" value={workspace?._id || ''} onChange={(e) => onSwitch(e.target.value)}>
              {!workspace && <option value="" disabled>Choose a workspace</option>}
              {workspaces.map((w) => <option key={w._id} value={w._id}>{w.name}</option>)}
            </Select>
          )}
          <button type="button" onClick={onNewWorkspace} className={`${ITEM} hover:bg-white/10`}>
            <Plus size={18} /> New workspace
          </button>
        </div>

        {workspace && (
          <nav aria-label="Main" className="flex flex-col gap-1">
            {pages.map(({ path, label, icon: Icon }) => (
              <NavLink key={path} to={`/w/${workspace._id}/${path}`} onClick={onClose}
                className={({ isActive }) => `${ITEM} ${isActive ? 'bg-indigo-600 text-white' : 'hover:bg-white/10'}`}>
                <Icon size={18} /> {label}
              </NavLink>
            ))}
          </nav>
        )}
      </aside>
    </>
  );
}
