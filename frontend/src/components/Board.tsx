'use client';

import { useCallback, useEffect } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { BoardColumns } from './BoardColumns';
import { FiltersBar } from './FiltersBar';
import { TaskFormModal } from './TaskFormModal';

export function Board() {
  const isLoading = useTaskStore((state) => state.isLoading);
  const loadError = useTaskStore((state) => state.loadError);
  const actionError = useTaskStore((state) => state.actionError);
  const clearActionError = useTaskStore((state) => state.clearActionError);
  const isModalOpen = useTaskStore((state) => state.modal.isOpen);
  const openModal = useTaskStore((state) => state.openModal);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const fetchUsers = useTaskStore((state) => state.fetchUsers);

  const load = useCallback(() => {
    void fetchTasks();
    void fetchUsers();
  }, [fetchTasks, fetchUsers]);

  useEffect(load, [load]);

  const isReady = !isLoading && !loadError;

  return (
    <main className="overflow-x-clip px-4 py-6 lg:px-8">
      <header className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Tableau de tâches</h1>
        <button
          type="button"
          onClick={() => openModal()}
          disabled={!isReady}
          className="btn btn-success flex shrink-0 items-center gap-2"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M8 3v10M3 8h10" />
          </svg>
          Nouvelle tâche
        </button>
      </header>

      {isLoading && (
        <p role="status" className="py-20 text-center text-slate-600">
          Chargement des tâches…
        </p>
      )}

      {!isLoading && loadError && (
        <div role="alert" className="py-20 text-center">
          <p className="mb-4 text-red-700">{loadError}</p>
          <button type="button" onClick={load} className="btn btn-secondary">
            Réessayer
          </button>
        </div>
      )}

      {isReady && (
        <>
          <FiltersBar />

          {/* Quand la modale est ouverte, c'est elle qui affiche l'erreur. */}
          {actionError && !isModalOpen && (
            <div
              role="alert"
              className="mt-4 flex items-center justify-between gap-4 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800"
            >
              {actionError}
              <button
                type="button"
                onClick={clearActionError}
                className="rounded px-2 py-1 font-medium hover:bg-red-100"
              >
                Fermer
              </button>
            </div>
          )}

          <BoardColumns />
        </>
      )}

      <TaskFormModal />
    </main>
  );
}
