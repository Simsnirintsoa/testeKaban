import { Priority, TaskStatus } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { IsUndefinable } from '../../common/is-undefinable.decorator';

export class CreateTaskDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string | null;

  @IsUndefinable()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsUndefinable()
  @IsEnum(Priority)
  priority?: Priority;

  /** null signifie « assignée à personne ». */
  @IsOptional()
  @IsInt()
  assigneeId?: number | null;
}
