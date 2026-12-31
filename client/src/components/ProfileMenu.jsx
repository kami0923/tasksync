import { useState } from 'react';
import { ChevronDown, LogOut } from 'lucide-react';
import Avatar from './Avatar';

export default function ProfileMenu({ me, onLogout }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative shrink-0" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button type="button" aria-label="Profile menu" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg p-1.5 text-sm font-medium transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500">
        <Avatar name={me.name} />
        <span className="hidden max-w-40 truncate sm:block">{me.name}</span>
        <ChevronDown size={16} className="text-slate-400" />
      </button>

      {open && (
        <>
          {/* An invisible layer: clicking anywhere outside the menu closes it */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
            <div className="border-b border-slate-100 px-3 pt-1 pb-3">
              <p className="truncate font-semibold">{me.name}</p>
              <p className="truncate text-sm text-slate-500">{me.email}</p>
            </div>
            <button type="button" onClick={onLogout}
              className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-indigo-500">
              <LogOut size={16} /> Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
