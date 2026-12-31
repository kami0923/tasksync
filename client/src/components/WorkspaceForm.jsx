import { useState } from 'react';
import api from '../api';
import Button from './Button';
import { Input } from './Input';
import Modal from './Modal';

export default function WorkspaceForm({ onCreated, onClose }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { data } = await api.post('/workspaces', { name });
      await onCreated(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create the workspace. Try again.');
      setSaving(false);
    }
  };

  return (
    <Modal title="Create a workspace" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <p className="text-sm text-slate-500">A workspace holds one team's members and tasks.</p>
        <Input label="Workspace name" placeholder="For example, Development Team" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} required />
        {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" disabled={saving}>{saving ? 'Creating...' : 'Create workspace'}</Button>
      </form>
    </Modal>
  );
}
