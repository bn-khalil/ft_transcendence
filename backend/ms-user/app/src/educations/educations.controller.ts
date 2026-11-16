import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { EducationsService } from './educations.service';
import { CreateEducationDto, RemoveEducationDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';

@Controller()
export class EducationsController {
  constructor(private readonly educationsService: EducationsService) { }

  @MessagePattern({ cmd: 'createEducation' })
  create(@Payload() createEducationDto: CreateEducationDto) {
    return this.educationsService.create(createEducationDto);
  }

  @MessagePattern({ cmd: 'findAllEducations' })
  findAll() {
    return this.educationsService.findAll();
  }

  @MessagePattern({ cmd: 'findOneEducation' })
  findOne(@Payload() id: string) {
    return this.educationsService.findOne(id);
  }

  @MessagePattern({ cmd: 'findByUserEducation' })
  findByUser(@Payload() id: string) {
    return this.educationsService.findByUser(id);
  }

  @MessagePattern({ cmd: 'findByUserIdEducation' })
  findByUserId(@Payload() id: string) {
    return this.educationsService.findByUserId(id);
  }

  @MessagePattern({ cmd: 'updateEducation' })
  update(@Payload() Data: UpdateEducationDto) {
    return this.educationsService.update(Data);
  }

  @MessagePattern({ cmd: 'removeEducation' })
  remove(@Payload() Data: RemoveEducationDto) {
    return this.educationsService.remove(Data);
  }
}
