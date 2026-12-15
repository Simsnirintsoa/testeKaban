import type { Task } from '@/types/task';

/** Crée une tâche valide ; chaque test ne précise que ce qui l'intéresse. */
export function buildTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 1,
    title: 'Corriger le bug',
    description: null,
    status: 'TODO',
    priority: 'MEDIUM',
    assigneeId: null,
    assignee: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}
