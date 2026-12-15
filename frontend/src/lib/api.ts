import type {
  CreateTaskInput,
  Task,
  TaskStatus,
  UpdateTaskInput,
  User,
} from '@/types/task';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function send(
  path: string,
  method = 'GET',
  body?: unknown,
): Promise<Response> {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  // fetch ne rejette que sur une erreur réseau : on traite ici les 4xx et 5xx.
  if (!response.ok) {
    throw new Error(`${method} ${path} a échoué (${response.status})`);
  }
  return response;
}

async function requestJson<T>(
  path: string,
  method?: string,
  body?: unknown,
): Promise<T> {
  const response = await send(path, method, body);
  return (await response.json()) as T;
}

export const api = {
  getTasks: () => requestJson<Task[]>('/tasks'),
  getUsers: () => requestJson<User[]>('/users'),
  createTask: (input: CreateTaskInput) =>
    requestJson<Task>('/tasks', 'POST', input),
  updateTask: (id: number, input: UpdateTaskInput) =>
    requestJson<Task>(`/tasks/${id}`, 'PATCH', input),
  updateStatus: (id: number, status: TaskStatus) =>
    requestJson<Task>(`/tasks/${id}/status`, 'PATCH', { status }),
  deleteTask: async (id: number): Promise<void> => {
    await send(`/tasks/${id}`, 'DELETE');
  },
};
