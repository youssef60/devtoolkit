import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export const SQL_ASSISTANT_TASKS = [
  'explain',
  'generate',
  'optimize',
  'postgres-error',
  'typeorm',
] as const;

export type SqlAssistantTask = (typeof SQL_ASSISTANT_TASKS)[number];

export class AssistSqlDto {
  @IsIn(SQL_ASSISTANT_TASKS)
  task!: SqlAssistantTask;

  @IsString()
  @MinLength(1)
  @MaxLength(100_000)
  input!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100_000)
  schema?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  database?: string;
}
