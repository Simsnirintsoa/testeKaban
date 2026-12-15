import type { Task, TaskStatus } from '@/types/task';
import type { TaskState } from './taskStore';

export function selectFilteredTasks({
  tasks,
  filters,
}: Pick<TaskState, 'tasks' | 'filters'>): Task[] {
  const search = filters.search.trim().toLowerCase();

  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(search) &&
      (filters.assigneeId === null || task.assigneeId === filters.assigneeId),
  );
}

/**
 * Renvoie un nouveau tableau à chaque appel : dans un composant, l'utiliser
 * avec useShallow pour éviter les rendus inutiles.
 */
export function selectTasksByStatus(
  state: Pick<TaskState, 'tasks' | 'filters'>,
  status: TaskStatus,
): Task[] {
  return selectFilteredTasks(state).filter((task) => task.status === status);
}
