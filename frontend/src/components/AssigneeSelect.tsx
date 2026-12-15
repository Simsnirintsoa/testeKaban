import type { User } from '@/types/task';

interface AssigneeSelectProps {
  users: User[];
  value: number | null;
  onChange: (assigneeId: number | null) => void;
  /** Libellé de l'option vide : « Personne » ou « Toutes les personnes ». */
  emptyLabel: string;
  className: string;
  id?: string;
  ariaLabel?: string;
}

/** Liste déroulante des membres ; convertit la valeur HTML en id ou null. */
export function AssigneeSelect({
  users,
  value,
  onChange,
  emptyLabel,
  className,
  id,
  ariaLabel,
}: AssigneeSelectProps) {
  return (
    <select
      id={id}
      aria-label={ariaLabel}
      value={value ?? ''}
      onChange={(event) =>
        onChange(event.target.value ? Number(event.target.value) : null)
      }
      className={className}
    >
      <option value="">{emptyLabel}</option>
      {users.map((user) => (
        <option key={user.id} value={user.id}>
          {user.name}
        </option>
      ))}
    </select>
  );
}
