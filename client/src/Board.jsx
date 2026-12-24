import { useEffect, useState } from 'react';
import api from './api';

const STATUSES = ['To Do', 'Doing', 'Done'];
const empty = { title: '', description: '', assignee: '', priority: 'Medium', dueDate: '' };

export default function Board({ workspace }) {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    const { data } = await api.get(`/tasks?workspace=${workspace._id}`);
    setTasks(data);
  };

  const run = async (action) => {
    try {
      setError('');
      await action();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  useEffect(() => { run(async () => {}); }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const reset = () => { setForm(empty); setEditingId(null); };

  const save = (e) => {
    e.preventDefault();
    const body = { ...form, assignee: form.assignee || null, dueDate: form.dueDate || null };
    run(async () => {
      if (editingId) await api.patch(`/tasks/${editingId}`, body);
      else await api.post('/tasks', { ...body, workspace: workspace._id });
      reset();
    });
  };

  const startEdit = (t) => {
    setEditingId(t._id);
    setForm({
      title: t.title,
      description: t.description || '',
      assignee: t.assignee?._id || '',
      priority: t.priority,
      dueDate: t.dueDate?.slice(0, 10) || ''
    });
    window.scrollTo(0, 0);
  };

  const remove = (t) => {
    if (!window.confirm(`Delete "${t.title}"?`)) return;
    run(async () => {
      await api.delete(`/tasks/${t._id}`);
      if (t._id === editingId) reset();
    });
  };

  return (
    <>
      <form className="row" onSubmit={save}>
        <input name="title" placeholder="Task title" value={form.title} onChange={change} required />
        <input name="description" placeholder="Description (optional)" value={form.description} onChange={change} />
        <select name="assignee" value={form.assignee} onChange={change}>
          <option value="">Unassigned</option>
          {workspace.members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
        </select>
        <select name="priority" value={form.priority} onChange={change}>
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
        <input name="dueDate" type="date" value={form.dueDate} onChange={change} />
        <button>{editingId ? 'Save changes' : 'Add task'}</button>
        {editingId && <button type="button" onClick={reset}>Cancel</button>}
      </form>
      {error && <p className="error">{error}</p>}

      <div className="board">
        {STATUSES.map((status) => (
          <div className="column" key={status}>
            <h3>{status}</h3>
            {tasks.filter((t) => t.status === status).map((t) => (
              <div className="task" key={t._id}>
                <strong>{t.title}</strong>
                {t.description && <span>{t.description}</span>}
                <span className={t.priority}>{t.priority} priority</span>
                <span>{t.assignee?.name || 'Unassigned'}</span>
                {t.dueDate && <span>Due {t.dueDate.slice(0, 10)}</span>}
                <select value={t.status}
                  onChange={(e) => run(() => api.patch(`/tasks/${t._id}`, { status: e.target.value }))}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button onClick={() => startEdit(t)}>Edit</button>
                <button onClick={() => remove(t)}>Delete</button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}