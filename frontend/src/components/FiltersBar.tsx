'use client';

import { useTaskStore } from '@/store/taskStore';
import { AssigneeSelect } from './AssigneeSelect';

export function FiltersBar() {
  const users = useTaskStore((state) => state.users);
  const filters = useTaskStore((state) => state.filters);
  const setFilters = useTaskStore((state) => state.setFilters);
  const isFiltering = filters.search !== '' || filters.assigneeId !== null;

  return (
    <div role="search" className="flex flex-col gap-3 sm:flex-row">
      <input
        type="search"
        value={filters.search}
        onChange={(event) => setFilters({ search: event.target.value })}
        placeholder="Rechercher par titre"
        aria-label="Rechercher par titre"
        className="field sm:max-w-xs"
      />
      <AssigneeSelect
        users={users}
        value={filters.assigneeId}
        onChange={(assigneeId) => setFilters({ assigneeId })}
        emptyLabel="Toutes les personnes"
        ariaLabel="Filtrer par personne assignée"
        className="field sm:max-w-56"
      />
      {isFiltering && (
        <button
          type="button"
          onClick={() => setFilters({ search: '', assigneeId: null })}
          className="btn text-slate-700 hover:bg-slate-200"
        >
          Effacer les filtres
        </button>
      )}
    </div>
  );
}
