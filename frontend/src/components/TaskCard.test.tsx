import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { initialState, useTaskStore } from '@/store/taskStore';
import { buildTask } from '@/test-utils/build-task';
import { TaskCard } from './TaskCard';

const alice = { id: 1, name: 'Alice Martin' };
const moveTask = jest.fn();

describe('TaskCard', () => {
  beforeEach(() => {
    moveTask.mockReset();
    useTaskStore.setState({ ...initialState, users: [alice], moveTask });
  });

  it('affiche le titre, la priorité et les initiales de la personne assignée', () => {
    render(
      <TaskCard
        task={buildTask({ priority: 'HIGH', assigneeId: 1, assignee: alice })}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Corriger le bug' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Haute')).toBeInTheDocument();
    expect(screen.getByText('AM')).toBeInTheDocument();
  });

  it('déplace la tâche vers la colonne suivante au clic sur →', async () => {
    render(<TaskCard task={buildTask()} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Déplacer vers « En cours »' }),
    );

    expect(moveTask).toHaveBeenCalledWith(1, 'IN_PROGRESS');
  });

  it('désactive ← dans la première colonne', () => {
    render(<TaskCard task={buildTask()} />);

    expect(
      screen.getByRole('button', { name: 'Déplacement impossible' }),
    ).toBeDisabled();
  });
});
