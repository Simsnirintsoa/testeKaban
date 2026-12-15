import { create } from 'zustand';
import { api } from '@/lib/api';
import type {
  CreateTaskInput,
  Task,
  TaskStatus,
  UpdateTaskInput,
  User,
} from '@/types/task';

export interface Filters {
  search: string;
  /** null = toutes les personnes */
  assigneeId: number | null;
}

interface ModalState {
  isOpen: boolean;
  /** null = création */
  editingTaskId: number | null;
}

export interface TaskState {
  tasks: Task[];
  users: User[];
  filters: Filters;
  modal: ModalState;
  isLoading: boolean;
  /** Le chargement a échoué : le tableau ne peut pas être affiché. */
  loadError: string | null;
  /** Une action a échoué : le tableau reste utilisable. */
  actionError: string | null;
}

interface TaskActions {
  fetchTasks: () => Promise<void>;
  fetchUsers: () => Promise<void>;
  /** Les actions d'écriture renvoient true en cas de succès. */
  addTask: (input: CreateTaskInput) => Promise<boolean>;
  updateTask: (id: number, input: UpdateTaskInput) => Promise<boolean>;
  moveTask: (id: number, status: TaskStatus) => Promise<boolean>;
  assignTask: (id: number, assigneeId: number | null) => Promise<boolean>;
  deleteTask: (id: number) => Promise<boolean>;
  setFilters: (filters: Partial<Filters>) => void;
  openModal: (taskId?: number) => void;
  closeModal: () => void;
  clearActionError: () => void;
}

export type TaskStore = TaskState & TaskActions;

export const initialState: TaskState = {
  tasks: [],
  users: [],
  filters: { search: '', assigneeId: null },
  modal: { isOpen: false, editingTaskId: null },
  isLoading: true,
  loadError: null,
  actionError: null,
};

function withStatus(tasks: Task[], id: number, status: TaskStatus): Task[] {
  return tasks.map((task) => (task.id === id ? { ...task, status } : task));
}

export const useTaskStore = create<TaskStore>()((set, get) => ({
  ...initialState,

  fetchTasks: async () => {
    set({ isLoading: true, loadError: null });
    try {
      set({ tasks: await api.getTasks() });
    } catch {
      set({ loadError: 'Impossible de charger les tâches.' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchUsers: async () => {
    try {
      set({ users: await api.getUsers() });
    } catch {
      set({ loadError: "Impossible de charger les membres de l'équipe." });
    }
  },

  addTask: async (input) => {
    set({ actionError: null });
    try {
      const created = await api.createTask(input);
      set((state) => ({ tasks: [...state.tasks, created] }));
      return true;
    } catch {
      set({ actionError: 'Impossible de créer la tâche.' });
      return false;
    }
  },

  updateTask: async (id, input) => {
    set({ actionError: null });
    try {
      const updated = await api.updateTask(id, input);
      set((state) => ({
        tasks: state.tasks.map((task) => (task.id === id ? updated : task)),
      }));
      return true;
    } catch {
      set({ actionError: 'Impossible de modifier la tâche.' });
      return false;
    }
  },

  moveTask: async (id, status) => {
    const previous = get().tasks.find((task) => task.id === id)?.status;
    if (!previous || previous === status) return false;

    // Mise à jour optimiste : la carte bouge avant la réponse de l'API.
    set((state) => ({
      tasks: withStatus(state.tasks, id, status),
      actionError: null,
    }));
    try {
      await api.updateStatus(id, status);
      return true;
    } catch {
      set((state) => {
        // Si un autre déplacement a eu lieu entre-temps, on ne l'annule pas.
        const current = state.tasks.find((task) => task.id === id)?.status;
        return {
          tasks:
            current === status
              ? withStatus(state.tasks, id, previous)
              : state.tasks,
          actionError: 'Impossible de déplacer la tâche.',
        };
      });
      return false;
    }
  },

  assignTask: (id, assigneeId) => get().updateTask(id, { assigneeId }),

  deleteTask: async (id) => {
    set({ actionError: null });
    try {
      await api.deleteTask(id);
      set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) }));
      return true;
    } catch {
      set({ actionError: 'Impossible de supprimer la tâche.' });
      return false;
    }
  },

  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  openModal: (taskId) =>
    set({
      modal: { isOpen: true, editingTaskId: taskId ?? null },
      actionError: null,
    }),

  closeModal: () =>
    set({ modal: { isOpen: false, editingTaskId: null }, actionError: null }),

  clearActionError: () => set({ actionError: null }),
}));
