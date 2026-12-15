'use client';

import { useDraggable } from '@dnd-kit/core';
import { useState } from 'react';
import { getInitials, STATUS_LABELS, STATUSES } from '@/lib/task-display';
import { useTaskStore } from '@/store/taskStore';
import type { Task, TaskStatus } from '@/types/task';
import { AssigneeSelect } from './AssigneeSelect';
import { ConfirmDialog } from './ConfirmDialog';
import { PriorityBadge } from './PriorityBadge';

export function TaskCard({ task }: { task: Task }) {
  const users = useTaskStore((state) => state.users);
  const moveTask = useTaskStore((state) => state.moveTask);
  const assignTask = useTaskStore((state) => state.assignTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const openModal = useTaskStore((state) => state.openModal);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const { setNodeRef, listeners, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const position = STATUSES.indexOf(task.status);

  return (
    <li
      ref={setNodeRef}
      {...listeners}
      style={
        transform
          ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
          : undefined
      }
      className={`touch-manipulation select-none rounded-lg border border-slate-200 bg-white p-4 ${
        isDragging
          ? 'relative z-10 cursor-grabbing shadow-lg'
          : 'cursor-grab shadow-xs'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words text-sm font-semibold">
          {task.title}
        </h3>
        <PriorityBadge priority={task.priority} />
      </div>

      {task.description && (
        <p className="mt-1 line-clamp-2 break-words text-sm text-slate-600">
          {task.description}
        </p>
      )}

      <div className="mt-3 flex items-center gap-2">
        <span
          aria-hidden="true"
          className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
            task.assignee
              ? 'bg-blue-100 text-blue-800'
              : 'border border-dashed border-slate-400 text-slate-500'
          }`}
        >
          {task.assignee ? getInitials(task.assignee.name) : '?'}
        </span>
        <AssigneeSelect
          users={users}
          value={task.assigneeId}
          onChange={(assigneeId) => assignTask(task.id, assigneeId)}
          emptyLabel="Personne"
          ariaLabel={`Personne assignée à « ${task.title} »`}
          className="min-w-0 flex-1 rounded bg-transparent py-1 text-base text-slate-700 hover:bg-slate-100 sm:text-sm"
        />
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="flex gap-1">
          <MoveButton
            arrow="←"
            target={STATUSES[position - 1]}
            onMove={(status) => moveTask(task.id, status)}
          />
          <MoveButton
            arrow="→"
            target={STATUSES[position + 1]}
            onMove={(status) => moveTask(task.id, status)}
          />
        </div>
        <div className="flex gap-1 text-sm">
          <button
            type="button"
            onClick={() => openModal(task.id)}
            className="rounded px-2 py-1.5 text-blue-700 hover:bg-blue-50"
          >
            Modifier
          </button>
          <button
            type="button"
            onClick={() => setIsConfirmingDelete(true)}
            className="rounded px-2 py-1.5 text-red-700 hover:bg-red-50"
          >
            Supprimer
          </button>
        </div>
      </div>

      {isConfirmingDelete && (
        <ConfirmDialog
          title="Supprimer la tâche ?"
          message={`« ${task.title} » sera définitivement supprimée.`}
          confirmLabel="Supprimer"
          onConfirm={() => deleteTask(task.id)}
          onClose={() => setIsConfirmingDelete(false)}
        />
      )}
    </li>
  );
}

interface MoveButtonProps {
  arrow: '←' | '→';
  /** Absent quand la carte est déjà dans la première ou la dernière colonne. */
  target: TaskStatus | undefined;
  onMove: (status: TaskStatus) => void;
}

function MoveButton({ arrow, target, onMove }: MoveButtonProps) {
  const label = target
    ? `Déplacer vers « ${STATUS_LABELS[target]} »`
    : 'Déplacement impossible';

  return (
    <button
      type="button"
      disabled={!target}
      onClick={() => target && onMove(target)}
      aria-label={label}
      title={label}
      className="size-9 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {arrow}
    </button>
  );
}
