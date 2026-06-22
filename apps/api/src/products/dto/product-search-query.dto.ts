import { Transform } from 'class-transformer';
import { IsString, MaxLength } from 'class-validator';

export class ProductSearchQueryDto {
  @IsString()
  @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : ''))
  q = '';
}
