import { CalendarDays, Pencil, Trash2 } from 'lucide-react';
import Avatar from './Avatar';
import Badge from './Badge';
import Button from './Button';
import { Select } from './Input';
import { STATUSES, isOverdue } from '../tasks';

export default function TaskCard({ task, canDelete, onEdit, onDelete, onMove }) {
  const overdue = isOverdue(task);

  return (
    <article className="mb-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <Badge>{task.priority}</Badge>
        <div className="flex">
          <Button variant="ghost" size="icon" aria-label={`Edit ${task.title}`} onClick={onEdit}><Pencil size={15} /></Button>
          {canDelete && (
            <Button variant="ghost" size="icon" aria-label={`Delete ${task.title}`} onClick={onDelete}><Trash2 size={15} /></Button>
          )}
        </div>
      </div>
      <h4 className="mt-2 font-semibold break-words">{task.title}</h4>
      {task.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{task.description}</p>}
      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
        <Avatar name={task.assignee?.name} size="sm" />
        <span className="truncate">{task.assignee?.name || 'Unassigned'}</span>
        {task.dueDate && (
          <span className={`ml-auto flex shrink-0 items-center gap-1 ${overdue ? 'font-medium text-red-600' : ''}`}>
            <CalendarDays size={14} />{task.dueDate.slice(0, 10)}{overdue && ' · Overdue'}
          </span>
        )}
      </div>
      <Select label="Status" className="mt-3" value={task.status} onChange={(e) => onMove(e.target.value)}>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </Select>
    </article>
  );
}
