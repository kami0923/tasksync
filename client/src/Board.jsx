import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, CalendarDays, Search, X } from 'lucide-react';
import api from './api';

const STATUSES = ['To Do', 'Doing', 'Done'];
const TONE = {
  'To Do': ['bg-slate-400', 'border-t-slate-400'],
  Doing: ['bg-indigo-500', 'border-t-indigo-500'],
  Done: ['bg-emerald-500', 'border-t-emerald-500']
};
const empty = { title: '', description: '', assignee: '', priority: 'Medium', dueDate: '', status: 'To Do' };
const ghost = 'bg-transparent p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700';

export default function Board({ workspace, me }) {
  const [tasks, setTasks] = useState(null);
const [form, setForm] = useState(() => (sessionStorage.getItem('newTask') ? empty : null));
useEffect(() => sessionStorage.removeItem('newTask'), []);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState({ q: '', priority: '', assignee: '' });

  const load = async () => setTasks((await api.get(`/tasks?workspace=${workspace._id}`)).data);

  const run = async (action, success) => {
    try {
      await action();
      await load();
      if (success) toast.success(success);
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
      load().catch(() => setTasks([]));
      return false;
    }
  };

  useEffect(() => {
    api.get(`/tasks?workspace=${workspace._id}`)
      .then((res) => setTasks(res.data))
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Could not load tasks');
        setTasks([]);
      });
  }, [workspace._id]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const narrow = (e) => setFilter({ ...filter, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { _id, ...rest } = form;
    const body = { ...rest, assignee: rest.assignee || null, dueDate: rest.dueDate || null };
    const ok = await run(
      () => _id ? api.patch(`/tasks/${_id}`, body) : api.post('/tasks', { ...body, workspace: workspace._id }),
      _id ? 'Task updated' : 'Task created'
    );
    setSaving(false);
    if (ok) setForm(null);
  };

  const move = (t, status) => {
    setTasks(tasks.map((x) => x._id === t._id ? { ...x, status } : x));
    run(() => api.patch(`/tasks/${t._id}`, { status }));
  };

  const edit = (t) => setForm({
    _id: t._id, title: t.title, description: t.description || '', assignee: t.assignee?._id || '',
    priority: t.priority, status: t.status, dueDate: t.dueDate?.slice(0, 10) || ''
  });

  const remove = (t) => {
    if (window.confirm(`Delete "${t.title}"?`)) run(() => api.delete(`/tasks/${t._id}`), 'Task deleted');
  };

  if (!tasks) return (
    <div className="grid gap-4 md:grid-cols-3">
      {STATUSES.map((s) => <div key={s} className="h-64 animate-pulse rounded-xl bg-slate-200" />)}
    </div>
  );

  const today = new Date().toLocaleDateString('en-CA');
  const done = tasks.filter((t) => t.status === 'Done').length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const shown = tasks.filter((t) =>
    t.title.toLowerCase().includes(filter.q.toLowerCase()) &&
    (!filter.priority || t.priority === filter.priority) &&
    (!filter.assignee || t.assignee?._id === filter.assignee));
  const members = workspace.members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>);

  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <div className="h-2 max-w-xs flex-1 rounded-full bg-slate-200">
          <div className="h-2 rounded-full bg-indigo-600 transition-all duration-500" style={{ width: `${percent}%` }} />
        </div>
        <span className="text-sm text-slate-500">{percent}% complete</span>
      </div>

      <div className="row">
        <div className="relative">
          <Search size={16} className="absolute top-2.5 left-3 text-slate-400" />
          <input name="q" aria-label="Search tasks" placeholder="Search tasks" className="pl-9" value={filter.q} onChange={narrow} />
        </div>
        <select name="priority" aria-label="Filter by priority" value={filter.priority} onChange={narrow}>
          <option value="">All priorities</option><option>Low</option><option>Medium</option><option>High</option>
        </select>
        <select name="assignee" aria-label="Filter by assignee" value={filter.assignee} onChange={narrow}>
          <option value="">All members</option>{members}
        </select>
        <button className="ml-auto" onClick={() => setForm(empty)}><Plus size={16} /> Add task</button>
      </div>

      <div className="board">
        {STATUSES.map((status) => {
          const list = shown.filter((t) => t.status === status);
          return (
            <section key={status} className={`rounded-xl border-t-4 bg-slate-100 p-3 ${TONE[status][1]}`}>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <span className={`h-2 w-2 rounded-full ${TONE[status][0]}`} />{status}
                <span className="rounded-full bg-white px-2 text-xs text-slate-500">{list.length}</span>
              </h3>
              {list.map((t) => (
                <article key={t._id} className="mb-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className={t.priority}>{t.priority}</span>
                    <div className="flex">
                      <button aria-label="Edit task" className={ghost} onClick={() => edit(t)}><Pencil size={15} /></button>
                      {(me?.id === workspace.owner || me?.id === t.createdBy) && (
                        <button aria-label="Delete task" className={ghost} onClick={() => remove(t)}><Trash2 size={15} /></button>
                      )}
                    </div>
                  </div>
                  <h4 className="mt-2 font-semibold break-words">{t.title}</h4>
                  {t.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{t.description}</p>}
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-indigo-100 font-semibold text-indigo-700">{t.assignee?.name[0] || '?'}</span>
                    <span className="truncate">{t.assignee?.name || 'Unassigned'}</span>
                    {t.dueDate && (
                      <span className={`ml-auto flex items-center gap-1 ${status !== 'Done' && t.dueDate.slice(0, 10) < today ? 'font-medium text-red-600' : ''}`}>
                        <CalendarDays size={14} />{t.dueDate.slice(0, 10)}
                        {status !== 'Done' && t.dueDate.slice(0, 10) < today && ' · Overdue'}
                      </span>
                    )}
                  </div>
                  <select aria-label="Status" className="mt-3 w-full py-1 text-xs" value={t.status} onChange={(e) => move(t, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </article>
              ))}
              {!list.length && <p className="py-6 text-center text-sm text-slate-400">No tasks here</p>}
            </section>
          );
        })}
      </div>

      {form && (
        <div className="fixed inset-0 z-10 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-sm" onKeyDown={(e) => e.key === 'Escape' && setForm(null)}>
          <form onSubmit={save} className="flex w-full max-w-md flex-col gap-3 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{form._id ? 'Edit task' : 'New task'}</h2>
              <button type="button" aria-label="Close" className={ghost} onClick={() => setForm(null)}><X size={18} /></button>
            </div>
            <input name="title" aria-label="Title" placeholder="Task title" value={form.title} onChange={change} required autoFocus />
            <input name="description" aria-label="Description" placeholder="Description (optional)" value={form.description} onChange={change} />
            <select name="assignee" aria-label="Assignee" value={form.assignee} onChange={change}>
              <option value="">Unassigned</option>{members}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select name="priority" aria-label="Priority" value={form.priority} onChange={change}>
                <option>Low</option><option>Medium</option><option>High</option>
              </select>
              <input name="dueDate" aria-label="Due date" type="date" value={form.dueDate} onChange={change} />
            </div>
            <button disabled={saving}>{saving ? 'Saving...' : form._id ? 'Save changes' : 'Create task'}</button>
          </form>
        </div>
      )}
    </>
  );
}
