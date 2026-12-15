import { buildTask } from '@/test-utils/build-task';
import { selectFilteredTasks, selectTasksByStatus } from './selectors';

const tasks = [
  buildTask({ id: 1, title: 'Étude du besoin', assigneeId: 1 }),
  buildTask({ id: 2, title: 'Étude technique', assigneeId: 2 }),
  buildTask({ id: 3, title: 'Livraison', assigneeId: 1, status: 'DONE' }),
];

describe('sélecteurs', () => {
  it('combine la recherche, sans tenir compte de la casse, et la personne', () => {
    const filters = { search: ' étude ', assigneeId: 1 };

    const ids = selectFilteredTasks({ tasks, filters }).map(({ id }) => id);

    expect(ids).toEqual([1]);
  });

  it('ne renvoie que les tâches de la colonne demandée', () => {
    const filters = { search: '', assigneeId: null };

    const ids = selectTasksByStatus({ tasks, filters }, 'DONE').map(
      ({ id }) => id,
    );

    expect(ids).toEqual([3]);
  });
});
