import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { toast } from 'sonner';
import { Mail, UserMinus } from 'lucide-react';
import api from '../api';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Button from '../components/Button';
import { Input } from '../components/Input';

export default function MembersPage() {
  const { workspace, me, reload } = useOutletContext();
  const [email, setEmail] = useState('');
  const isOwner = workspace.owner === me.id;

  const run = async (action, success) => {
    try {
      await action();
      await reload();
      toast.success(success);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    }
  };

  const addMember = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post(`/workspaces/${workspace._id}/members`, { email });
      setEmail('');
    }, 'Member added');
  };

  const removeMember = (m) => {
    if (!window.confirm(`Remove ${m.name}?`)) return;
    run(() => api.delete(`/workspaces/${workspace._id}/members/${m._id}`), 'Member removed');
  };

  return (
    <div className="max-w-2xl">
      {isOwner && (
        <form className="mb-4 flex flex-wrap items-center gap-2" onSubmit={addMember}>
          <Input label="Member's email" type="email" icon={Mail} placeholder="Member's email" className="min-w-0 flex-1"
            value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Button type="submit">Add member</Button>
        </form>
      )}
      {workspace.members.map((m) => {
        const owner = m._id === workspace.owner;
        return (
          <div key={m._id} className="mb-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <Avatar name={m.name} />
            <div className="min-w-0 flex-1">
              <p className="font-medium">{m.name}</p>
              <p className="truncate text-sm text-slate-500">{m.email}</p>
            </div>
            <Badge>{owner ? 'Owner' : 'Member'}</Badge>
            {isOwner && !owner && (
              <Button variant="danger" size="icon" aria-label={`Remove ${m.name}`} onClick={() => removeMember(m)}><UserMinus size={18} /></Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
