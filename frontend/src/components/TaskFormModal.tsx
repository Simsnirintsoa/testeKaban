'use client';

import { useState, type ReactNode, type SubmitEvent } from 'react';
import {
  PRIORITIES,
  PRIORITY_LABELS,
  STATUS_LABELS,
  STATUSES,
} from '@/lib/task-display';
import { validateTask, type TaskFormErrors } from '@/lib/validate-task';
import { useTaskStore } from '@/store/taskStore';
import type { Priority, Task, TaskStatus } from '@/types/task';
import { AssigneeSelect } from './AssigneeSelect';
import { Dialog } from './Dialog';

export function TaskFormModal() {
  const modal = useTaskStore((state) => state.modal);
  const task = useTaskStore((state) =>
    state.tasks.find(({ id }) => id === state.modal.editingTaskId),
  );
  const closeModal = useTaskStore((state) => state.closeModal);

  if (!modal.isOpen) return null;

  return (
    <Dialog
      title={task ? 'Modifier la tâche' : 'Nouvelle tâche'}
      onClose={closeModal}
    >
      <TaskForm task={task} onClose={closeModal} />
    </Dialog>
  );
}

interface TaskFormProps {
  /** Absente en création. */
  task: Task | undefined;
  onClose: () => void;
}

function TaskForm({ task, onClose }: TaskFormProps) {
  const users = useTaskStore((state) => state.users);
  const actionError = useTaskStore((state) => state.actionError);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);

  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'TODO');
  const [priority, setPriority] = useState<Priority>(
    task?.priority ?? 'MEDIUM',
  );
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId ?? null);
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateTask(title, description);
    setErrors(nextErrors);
    if (nextErrors.title || nextErrors.description) return;

    const input = {
      title: title.trim(),
      description: description.trim() || null,
      status,
      priority,
      assigneeId,
    };
    setIsSubmitting(true);
    const succeeded = task
      ? await updateTask(task.id, input)
      : await addTask(input);
    setIsSubmitting(false);
    // En cas d'échec, la modale reste ouverte pour ne pas perdre la saisie.
    if (succeeded) onClose();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="task-title" label="Titre" error={errors.title}>
        <input
          id="task-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title && 'task-title-error'}
          className="field"
        />
      </Field>

      <Field
        id="task-description"
        label="Description (facultative)"
        error={errors.description}
      >
        <textarea
          id="task-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={4}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description && 'task-description-error'}
          className="field"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="task-status" label="Statut">
          <select
            id="task-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as TaskStatus)}
            className="field"
          >
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </Field>

        <Field id="task-priority" label="Priorité">
          <select
            id="task-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as Priority)}
            className="field"
          >
            {PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {PRIORITY_LABELS[value]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="task-assignee" label="Personne assignée">
        <AssigneeSelect
          id="task-assignee"
          users={users}
          value={assigneeId}
          onChange={setAssigneeId}
          emptyLabel="Personne"
          className="field"
        />
      </Field>

      {actionError && (
        <p role="alert" className="text-sm text-red-700">
          {actionError}
        </p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn btn-secondary">
          Annuler
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary"
        >
          {isSubmitting ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
