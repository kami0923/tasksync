import { useEffect, useState } from 'react';
import { ClipboardList, CircleCheck, Hourglass, CircleAlert, Plus } from 'lucide-react';
import api from './api';

const day = (offset = 0) => new Date(Date.now() + offset * 86400000).toLocaleDateString('en-CA');

function TaskList({ title, tasks, empty }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {tasks.slice(0, 5).map((t) => (
        <div key={t._id} className="flex items-center gap-3 border-t border-slate-100 py-3 text-sm">
          <span className="min-w-0 flex-1 truncate font-medium">{t.title}</span>
          {t.dueDate && (
            <span className={t.dueDate.slice(0, 10) < day() ? 'text-red-600' : 'text-slate-500'}>
              {t.dueDate.slice(0, 10)}
            </span>
          )}
          <span className={t.priority}>{t.priority}</span>
        </div>
      ))}
      {!tasks.length && <p className="text-sm text-slate-400">{empty}</p>}
    </section>
  );
}

export default function Overview({ workspace, me, onNew }) {
  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get(`/tasks?workspace=${workspace._id}`)
      .then((res) => setTasks(res.data))
      .catch(() => setError(true));
  }, [workspace._id]);

  if (error) return <p className="error">Could not load tasks. Refresh to try again.</p>;
  if (!tasks) return <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />;

  const open = tasks.filter((t) => t.status !== 'Done');
  const done = tasks.length - open.length;
  const overdue = open.filter((t) => t.dueDate && t.dueDate.slice(0, 10) < day());
  const soon = open
    .filter((t) => t.dueDate && t.dueDate.slice(0, 10) <= day(7))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  const stats = [
    ['Total tasks', tasks.length, ClipboardList, 'bg-indigo-100 text-indigo-600'],
    ['Completed', done, CircleCheck, 'bg-emerald-100 text-emerald-600'],
    ['Pending', open.length, Hourglass, 'bg-amber-100 text-amber-600'],
    ['Overdue', overdue.length, CircleAlert, 'bg-red-100 text-red-600']
  ];

  return (
    <div className="flex flex-col gap-4">
      <button className="self-end" onClick={onNew}><Plus size={16} /> New task</button>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(([label, value, Icon, tone]) => (
          <div key={label} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <span className={`rounded-xl p-3 ${tone}`}><Icon size={22} /></span>
            <div><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-bold">{value}</p></div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="self-start font-semibold">Overall progress</h2>
          <div className="grid h-40 w-40 place-items-center rounded-full"
            style={{ background: `conic-gradient(#10b981 ${percent}%, #e2e8f0 0)` }}>
            <span className="grid h-32 w-32 place-items-center rounded-full bg-white text-3xl font-bold">{percent}%</span>
          </div>
        </section>
        <TaskList title="Due soon" tasks={soon} empty="Nothing due in the next 7 days." />
        <TaskList title="Assigned to me" tasks={open.filter((t) => t.assignee?._id === me?.id)} empty="No open tasks for you." />
      </div>
    </div>
  );
}
