import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { ClipboardList, CircleCheck, Hourglass, CircleAlert, Plus } from 'lucide-react';
import api from '../api';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import { day, isOverdue } from '../tasks';

function TaskList({ title, tasks, empty }) {
  return (
    <Card title={title}>
      {tasks.slice(0, 5).map((t) => (
        <div key={t._id} className="flex items-center gap-3 border-t border-slate-100 py-3 text-sm">
          <span className="min-w-0 flex-1 truncate font-medium">{t.title}</span>
          {t.dueDate && (
            <span className={isOverdue(t) ? 'text-red-600' : 'text-slate-500'}>{t.dueDate.slice(0, 10)}</span>
          )}
          <Badge>{t.priority}</Badge>
        </div>
      ))}
      {!tasks.length && <p className="text-sm text-slate-400">{empty}</p>}
    </Card>
  );
}

export default function OverviewPage() {
  const { workspace, me } = useOutletContext();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get(`/tasks?workspace=${workspace._id}`)
      .then((res) => setTasks(res.data))
      .catch(() => setError(true));
  }, [workspace._id]);

  const newTask = () => navigate(`/w/${workspace._id}/board`, { state: { newTask: true } });

  if (error) return <EmptyState icon={CircleAlert} title="Could not load tasks" text="Check your connection, then refresh the page." />;
  if (!tasks) return <Skeleton />;
  if (!tasks.length) return (
    <EmptyState icon={ClipboardList} title="No tasks yet" text="Create the first task to start tracking progress in this workspace.">
      <Button onClick={newTask}><Plus size={16} /> New task</Button>
    </EmptyState>
  );

  const open = tasks.filter((t) => t.status !== 'Done');
  const done = tasks.length - open.length;
  const soon = open
    .filter((t) => t.dueDate && t.dueDate.slice(0, 10) <= day(7))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const percent = Math.round((done / tasks.length) * 100);

  const stats = [
    ['Total tasks', tasks.length, ClipboardList, 'bg-indigo-100 text-indigo-600'],
    ['Completed', done, CircleCheck, 'bg-emerald-100 text-emerald-600'],
    ['Pending', open.length, Hourglass, 'bg-amber-100 text-amber-600'],
    ['Overdue', open.filter(isOverdue).length, CircleAlert, 'bg-red-100 text-red-600']
  ];

  return (
    <div className="flex flex-col gap-4">
      <Button className="self-end" onClick={newTask}><Plus size={16} /> New task</Button>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(([label, value, Icon, tone]) => (
          <Card key={label}>
            <div className="flex items-center gap-3">
              <span className={`rounded-xl p-2 sm:p-3 ${tone}`}><Icon size={22} /></span>
              <div><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-bold">{value}</p></div>
            </div>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Overall progress">
          <div className="mx-auto grid h-40 w-40 place-items-center rounded-full"
            style={{ background: `conic-gradient(#10b981 ${percent}%, #e2e8f0 0)` }}>
            <span className="grid h-32 w-32 place-items-center rounded-full bg-white text-3xl font-bold">{percent}%</span>
          </div>
        </Card>
        <TaskList title="Due soon" tasks={soon} empty="Nothing due in the next 7 days." />
        <TaskList title="Assigned to me" tasks={open.filter((t) => t.assignee?._id === me.id)} empty="No open tasks for you." />
      </div>
    </div>
  );
}
