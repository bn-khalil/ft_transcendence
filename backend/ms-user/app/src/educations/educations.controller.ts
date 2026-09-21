import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { EducationsService } from './educations.service';
import { CreateEducationDto, UpdateDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';

@Controller()
export class EducationsController {
  constructor(private readonly educationsService: EducationsService) { }

  @MessagePattern('createEducation')
  create(@Payload() createEducationDto: CreateEducationDto) {
    return this.educationsService.create(createEducationDto);
  }

  @MessagePattern('findAllEducations')
  findAll() {
    return this.educationsService.findAll();
  }

  @MessagePattern('findOneEducation')
  findOne(@Payload() id: string) {
    return this.educationsService.findOne(id);
  }

  @MessagePattern('findByUserEducation')
  findByUser(@Payload() id: string) {
    return this.educationsService.findByUser(id);
  }

  @MessagePattern('updateEducation')
  update(@Payload() Data: UpdateDto) {
    return this.educationsService.update(Data);
  }

  @MessagePattern('removeEducation')
  remove(@Payload() id: string) {
    return this.educationsService.remove(id);
  }
}
