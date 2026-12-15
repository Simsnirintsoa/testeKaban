export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 1000;

export interface TaskFormErrors {
  title?: string;
  description?: string;
}

/** Mêmes règles que CreateTaskDto côté API. */
export function validateTask(
  title: string,
  description: string,
): TaskFormErrors {
  const errors: TaskFormErrors = {};

  if (!title.trim()) {
    errors.title = 'Le titre est obligatoire.';
  } else if (title.trim().length > TITLE_MAX_LENGTH) {
    errors.title = `Le titre ne doit pas dépasser ${TITLE_MAX_LENGTH} caractères.`;
  }
  if (description.trim().length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `La description ne doit pas dépasser ${DESCRIPTION_MAX_LENGTH} caractères.`;
  }
  return errors;
}
