import { PartialType } from '@nestjs/mapped-types';
import { CreateExperienceDto } from './create-experience.dto';
import { IsString } from 'class-validator';

export class UpdateExperienceDto extends PartialType(CreateExperienceDto) {
  @IsString()
  id: string;
}
