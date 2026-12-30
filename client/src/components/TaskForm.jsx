import { useState } from 'react';
import Button from './Button';
import { Input, Select } from './Input';
import Modal from './Modal';
import { PRIORITIES } from '../tasks';

// Used for both a new task (task is empty) and editing an existing one
export default function TaskForm({ task, members, onSave, onClose }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    assignee: task?.assignee?._id || '',
    priority: task?.priority || 'Medium',
    dueDate: task?.dueDate?.slice(0, 10) || ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave({ ...form, assignee: form.assignee || null, dueDate: form.dueDate || null });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the task. Try again.');
      setSaving(false);
    }
  };

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Input label="Title" name="title" placeholder="Task title" value={form.title} onChange={change} required />
        <Input label="Description" name="description" placeholder="Description (optional)" value={form.description} onChange={change} />
        <Select label="Assignee" name="assignee" value={form.assignee} onChange={change}>
          <option value="">Unassigned</option>
          {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
        </Select>
        <div className="grid grid-cols-2 gap-3">
          <Select label="Priority" name="priority" value={form.priority} onChange={change}>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </Select>
          <Input label="Due date" name="dueDate" type="date" value={form.dueDate} onChange={change} />
        </div>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" disabled={saving}>{saving ? 'Saving...' : task ? 'Save changes' : 'Create task'}</Button>
      </form>
    </Modal>
  );
}
