import { PRIORITY_LABELS } from '@/lib/task-display';
import type { Priority } from '@/types/task';

const COLORS: Record<Priority, string> = {
  LOW: 'bg-slate-100 text-slate-700',
  MEDIUM: 'bg-amber-100 text-amber-900',
  HIGH: 'bg-red-100 text-red-800',
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium ${COLORS[priority]}`}
    >
      {PRIORITY_LABELS[priority]}
    </span>
  );
}
