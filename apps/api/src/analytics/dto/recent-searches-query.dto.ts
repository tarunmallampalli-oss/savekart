import { Transform } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class RecentSearchesQueryDto {
  @IsOptional()
  @Transform(({ value }) => {
    const parsed = Number.parseInt(String(value ?? '20'), 10);
    return Number.isNaN(parsed) ? 20 : parsed;
  })
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;
}
