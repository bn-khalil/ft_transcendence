import { IsNotEmpty, IsOptional, IsString, MaxLength, Min, IsInt, Max, IsUUID, IsIn } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreatePostDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(3000)
  content?: string = '';
}

export class UpdatePostDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(3000)
  content: string;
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

  @IsOptional()
  @IsIn(['all', 'friends', 'trending'])
  tab?: 'all' | 'friends' | 'trending' = 'all';

  @IsOptional()
  @IsString()
  friendIds?: string;

  @IsOptional()
  @IsString()
  blockedIds?: string;
}