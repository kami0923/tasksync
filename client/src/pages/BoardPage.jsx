import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { toast } from 'sonner';
import { Plus, Search } from 'lucide-react';
import api from '../api';
import Button from '../components/Button';
import { Input, Select } from '../components/Input';
import Skeleton from '../components/Skeleton';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import { PRIORITIES, STATUSES } from '../tasks';

const TONE = {
  'To Do': ['bg-slate-400', 'border-t-slate-400'],
  Doing: ['bg-indigo-500', 'border-t-indigo-500'],
  Done: ['bg-emerald-500', 'border-t-emerald-500']
};

export default function BoardPage() {
  const { workspace, me } = useOutletContext();
  const location = useLocation();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState(null);
  // null = closed, {} = new task, { task } = editing that task
  const [form, setForm] = useState(() => (location.state?.newTask ? {} : null));
  const [filter, setFilter] = useState({ q: '', priority: '', assignee: '' });

  const load = async () => setTasks((await api.get(`/tasks?workspace=${workspace._id}`)).data);

  useEffect(() => {
    api.get(`/tasks?workspace=${workspace._id}`)
      .then((res) => setTasks(res.data))
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Could not load tasks');
        setTasks([]);
      });
  }, [workspace._id]);

  // Overview's "New task" button opens the form once; forget it so a refresh does not reopen it
  useEffect(() => {
    if (location.state?.newTask) navigate('.', { replace: true, state: null });
  }, [location.state, navigate]);

  const run = async (action, success) => {
    try {
      await action();
      await load();
      if (success) toast.success(success);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
      load().catch(() => {});
    }
  };

  const save = async (body) => {
    if (form.task) await api.patch(`/tasks/${form.task._id}`, body);
    else await api.post('/tasks', { ...body, workspace: workspace._id });
    setForm(null);
    run(() => {}, form.task ? 'Task updated' : 'Task created');
  };

  const move = (task, status) => {
    setTasks(tasks.map((t) => (t._id === task._id ? { ...t, status } : t)));
    run(() => api.patch(`/tasks/${task._id}`, { status }));
  };

  const remove = (task) => {
    if (window.confirm(`Delete "${task.title}"?`)) run(() => api.delete(`/tasks/${task._id}`), 'Task deleted');
  };

  const narrow = (e) => setFilter({ ...filter, [e.target.name]: e.target.value });

  if (!tasks) return (
    <div className="grid gap-4 md:grid-cols-3">
      {STATUSES.map((s) => <Skeleton key={s} />)}
    </div>
  );

  const done = tasks.filter((t) => t.status === 'Done').length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const shown = tasks.filter((t) =>
    t.title.toLowerCase().includes(filter.q.toLowerCase()) &&
    (!filter.priority || t.priority === filter.priority) &&
    (!filter.assignee || t.assignee?._id === filter.assignee));

  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <div className="h-2 max-w-xs flex-1 rounded-full bg-slate-200">
          <div className="h-2 rounded-full bg-indigo-600 transition-all duration-500" style={{ width: `${percent}%` }} />
        </div>
        <span className="text-sm text-slate-500">{percent}% complete</span>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 sm:flex sm:items-center">
        <Input label="Search tasks" className="col-span-2 sm:w-64" name="q" icon={Search} placeholder="Search tasks" value={filter.q} onChange={narrow} />
        <Select label="Filter by priority" name="priority" value={filter.priority} onChange={narrow}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </Select>
        <Select label="Filter by assignee" name="assignee" value={filter.assignee} onChange={narrow}>
          <option value="">All members</option>
          {workspace.members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
        </Select>
        <Button className="col-span-2 sm:ml-auto" onClick={() => setForm({})}><Plus size={16} /> Add task</Button>
      </div>

      <div className="grid auto-cols-[minmax(260px,1fr)] grid-flow-col gap-4 overflow-x-auto pb-2">
        {STATUSES.map((status) => {
          const list = shown.filter((t) => t.status === status);
          return (
            <section key={status} className={`rounded-xl border-t-4 bg-slate-100 p-3 ${TONE[status][1]}`}>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <span className={`h-2 w-2 rounded-full ${TONE[status][0]}`} />{status}
                <span className="rounded-full bg-white px-2 text-xs text-slate-500">{list.length}</span>
              </h3>
              {list.map((t) => (
                <TaskCard key={t._id} task={t}
                  canDelete={me.id === workspace.owner || me.id === t.createdBy}
                  onEdit={() => setForm({ task: t })}
                  onDelete={() => remove(t)}
                  onMove={(next) => move(t, next)} />
              ))}
              {!list.length && <p className="py-6 text-center text-sm text-slate-400">No tasks here</p>}
            </section>
          );
        })}
      </div>

      {form && <TaskForm task={form.task} members={workspace.members} onSave={save} onClose={() => setForm(null)} />}
    </>
  );
}
