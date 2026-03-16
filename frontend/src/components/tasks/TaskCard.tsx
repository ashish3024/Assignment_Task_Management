'use client';
import { Task } from '@/types';
import { Pencil, Trash2, Clock, Circle, CheckCircle2, PlayCircle } from 'lucide-react';
import { clsx } from 'clsx';

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const statusConfig = {
  todo: { label: 'To Do', icon: Circle, classes: 'bg-slate-700 text-slate-300 border-slate-600' },
  'in-progress': { label: 'In Progress', icon: PlayCircle, classes: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  completed: { label: 'Completed', icon: CheckCircle2, classes: 'bg-green-500/10 text-green-400 border-green-500/30' },
};

export default function TaskCard({ task, onEdit, onDelete }: Props) {
  const config = statusConfig[task.status];
  const Icon = config.icon;

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className={clsx(
      'card group flex flex-col gap-3 hover:border-slate-600 transition-all duration-200',
      task.status === 'completed' && 'opacity-75'
    )}>
      {/* Status badge */}
      <div className="flex items-start justify-between gap-2">
        <span className={clsx('badge border', config.classes)}>
          <Icon className="w-3 h-3" />
          {config.label}
        </span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 rounded-lg transition-all"
            title="Edit task"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(task._id)}
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
            title="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Title */}
      <h3 className={clsx(
        'font-semibold text-slate-100 leading-snug line-clamp-2',
        task.status === 'completed' && 'line-through text-slate-400'
      )}>
        {task.title}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="text-slate-400 text-sm leading-relaxed line-clamp-2">{task.description}</p>
      )}

      {/* Date */}
      <div className="mt-auto flex items-center gap-1.5 text-slate-500 text-xs pt-2 border-t border-slate-700/50">
        <Clock className="w-3 h-3" />
        {formatDate(task.createdAt)}
      </div>
    </div>
  );
}
