import { IsNotEmpty, IsOptional, IsString, MaxLength, Min, ValidateIf, IsInt, Max, IsUUID } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreatePostDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  content: string;
}

export class UpdatePostDto {
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  content?: string;
}



export class ListPostsQueryDto
{
  @IsOptional()
  @Type(()=> Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 20

  @IsOptional()
  @IsString()
  cursor?:string;

  @IsOptional()
  @IsUUID()
  authorId?: string;
}