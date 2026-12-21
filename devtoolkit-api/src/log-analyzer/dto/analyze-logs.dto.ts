import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class AnalyzeLogsDto {
  @IsString()
  @MinLength(1)
  @MaxLength(500_000)
  logs!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  service?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  environment?: string;
}
