'use client';

import {
  DndContext,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { STATUSES } from '@/lib/task-display';
import { useTaskStore } from '@/store/taskStore';
import type { TaskStatus } from '@/types/task';
import { Column } from './Column';

/** Les trois colonnes, entre lesquelles les cartes peuvent être glissées. */
export function BoardColumns() {
  const moveTask = useTaskStore((state) => state.moveTask);

  const sensors = useSensors(
    // Souris : le glissement commence après 8 px, un simple clic reste un clic.
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    // Tactile : un appui long distingue le glissement du défilement.
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 8 },
    }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    // over est null si la carte est lâchée en dehors des colonnes.
    if (over) void moveTask(Number(active.id), over.id as TaskStatus);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragEnd={handleDragEnd}
    >
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {STATUSES.map((status) => (
          <Column key={status} status={status} />
        ))}
      </div>
    </DndContext>
  );
}
