import { api } from '@/lib/api';
import { buildTask } from '@/test-utils/build-task';
import type { Task } from '@/types/task';
import { initialState, useTaskStore } from './taskStore';

jest.mock('@/lib/api');
const mockedApi = jest.mocked(api);

const getStatus = () => useTaskStore.getState().tasks[0].status;

describe('taskStore', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    useTaskStore.setState({ ...initialState, tasks: [buildTask()] });
  });

  describe('moveTask', () => {
    it("change le statut avant la réponse de l'API", async () => {
      mockedApi.updateStatus.mockResolvedValue(buildTask({ status: 'DONE' }));

      const move = useTaskStore.getState().moveTask(1, 'DONE');

      expect(getStatus()).toBe('DONE');
      await expect(move).resolves.toBe(true);
      expect(getStatus()).toBe('DONE');
    });

    it("revient au statut précédent si l'API échoue", async () => {
      mockedApi.updateStatus.mockRejectedValue(new Error('API indisponible'));

      const move = useTaskStore.getState().moveTask(1, 'DONE');
      expect(getStatus()).toBe('DONE');
      await move;

      expect(getStatus()).toBe('TODO');
      expect(useTaskStore.getState().actionError).toBe(
        'Impossible de déplacer la tâche.',
      );
    });

    it("n'annule pas un déplacement plus récent", async () => {
      let failFirstMove: (error: Error) => void = () => {};
      mockedApi.updateStatus
        .mockReturnValueOnce(
          new Promise<Task>((_resolve, reject) => {
            failFirstMove = reject;
          }),
        )
        .mockResolvedValueOnce(buildTask({ status: 'DONE' }));

      const firstMove = useTaskStore.getState().moveTask(1, 'IN_PROGRESS');
      await useTaskStore.getState().moveTask(1, 'DONE');
      failFirstMove(new Error('API indisponible'));
      await firstMove;

      expect(getStatus()).toBe('DONE');
    });
  });

  it("conserve la tâche si l'API refuse la suppression", async () => {
    mockedApi.deleteTask.mockRejectedValue(new Error('API indisponible'));

    await useTaskStore.getState().deleteTask(1);

    expect(useTaskStore.getState().tasks).toHaveLength(1);
  });
});
