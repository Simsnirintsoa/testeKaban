import { ValidateIf } from 'class-validator';

/**
 * Le champ peut être absent, mais pas null.
 * @IsOptional() accepterait null, que la base refuse pour ces colonnes.
 */
export const IsUndefinable = () =>
  ValidateIf((_object, value) => value !== undefined);
