'use client';

import { useDroppable } from '@dnd-kit/core';
import { useShallow } from 'zustand/react/shallow';
import { STATUS_LABELS } from '@/lib/task-display';
import { selectTasksByStatus } from '@/store/selectors';
import { useTaskStore } from '@/store/taskStore';
import type { TaskStatus } from '@/types/task';
import { TaskCard } from './TaskCard';

const ACCENTS: Record<TaskStatus, string> = {
  TODO: 'border-slate-400',
  IN_PROGRESS: 'border-blue-600',
  DONE: 'border-emerald-600',
};

export function Column({ status }: { status: TaskStatus }) {
  // Le sélecteur crée un nouveau tableau : useShallow compare son contenu.
  const tasks = useTaskStore(
    useShallow((state) => selectTasksByStatus(state, status)),
  );
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const titleId = `column-${status}`;

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={titleId}
      className={`min-w-0 rounded-lg border-t-4 p-3 ${ACCENTS[status]} ${
        isOver ? 'bg-blue-100' : 'bg-slate-200/60'
      }`}
    >
      <h2
        id={titleId}
        className="mb-3 flex items-center justify-between px-1 font-semibold"
      >
        {STATUS_LABELS[status]}
        <span className="rounded-full bg-white px-2.5 py-0.5 text-sm tabular-nums text-slate-700">
          {tasks.length}
        </span>
      </h2>

      {tasks.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-600">Aucune tâche</p>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </ul>
      )}
    </section>
  );
}
