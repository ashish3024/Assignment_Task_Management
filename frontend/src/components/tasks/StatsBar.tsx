'use client';
import { TaskStats } from '@/types';
import { CheckCircle2, Circle, PlayCircle, LayoutList } from 'lucide-react';

interface Props {
  stats: TaskStats | null;
  loading: boolean;
}

export default function StatsBar({ stats, loading }: Props) {
  const cards = [
    { label: 'Total', value: stats?.total, icon: LayoutList, color: 'text-slate-300', bg: 'bg-slate-700/50' },
    { label: 'To Do', value: stats?.todo, icon: Circle, color: 'text-slate-300', bg: 'bg-slate-700/30' },
    { label: 'In Progress', value: stats?.['in-progress'], icon: PlayCircle, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Completed', value: stats?.completed, icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/10' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {cards.map(({ label, value, icon: Icon, color, bg }) => (
        <div key={label} className="card flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${bg}`}>
            <Icon className={`w-5 h-5 ${color}`} />
          </div>
          <div>
            {loading ? (
              <div className="h-6 w-8 bg-slate-700 rounded animate-pulse mb-1" />
            ) : (
              <p className="text-2xl font-bold text-white">{value ?? 0}</p>
            )}
            <p className="text-slate-400 text-xs">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
