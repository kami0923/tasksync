import { useEffect, useState } from 'react';
import api from './api';

const STATUSES = ['To Do', 'Doing', 'Done'];
const empty = { title: '', assignee: '', priority: 'Medium', dueDate: '' };

export default function Board({ workspace }) {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(empty);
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

  const addTask = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post('/tasks', { ...form, assignee: form.assignee || null, workspace: workspace._id });
      setForm(empty);
    });
  };

  return (
    <>
      <form className="row" onSubmit={addTask}>
        <input name="title" placeholder="Task title" value={form.title} onChange={change} required />
        <select name="assignee" value={form.assignee} onChange={change}>
          <option value="">Unassigned</option>
          {workspace.members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
        </select>
        <select name="priority" value={form.priority} onChange={change}>
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
        <input name="dueDate" type="date" value={form.dueDate} onChange={change} />
        <button>Add task</button>
      </form>
      {error && <p className="error">{error}</p>}

      <div className="board">
        {STATUSES.map((status) => (
          <div className="column" key={status}>
            <h3>{status}</h3>
            {tasks.filter((t) => t.status === status).map((t) => (
              <div className="task" key={t._id}>
                <strong>{t.title}</strong>
                <span className={t.priority}>{t.priority} priority</span>
                <span>{t.assignee?.name || 'Unassigned'}</span>
                {t.dueDate && <span>Due {t.dueDate.slice(0, 10)}</span>}
                <select value={t.status}
                  onChange={(e) => run(() => api.patch(`/tasks/${t._id}`, { status: e.target.value }))}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button onClick={() => run(() => api.delete(`/tasks/${t._id}`))}>Delete</button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}