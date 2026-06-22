import { ArrayMaxSize, ArrayMinSize, IsArray, IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class CompareRequestDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{6}$/, { message: 'pincode must be 6 digits' })
  pincode!: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'items must contain at least one item' })
  @ArrayMaxSize(20, { message: 'items must not exceed 20 items' })
  @IsString({ each: true })
  @IsNotEmpty({ each: true, message: 'each item must be a non-empty string' })
  @MaxLength(50, { each: true, message: 'each item must not exceed 50 characters' })
  items!: string[];
}
