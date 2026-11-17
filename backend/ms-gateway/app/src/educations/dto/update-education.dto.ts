import { PartialType } from '@nestjs/mapped-types';
import { CreateEducationDto } from './create-education.dto';
import { IsString } from 'class-validator';

export class UpdateEducationDto extends PartialType(CreateEducationDto) {
  @IsString()
  id: string;
}
