import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ExperiencesService } from './experiences.service';
import { CreateExperienceDto, RemoveExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';

@Controller()
export class ExperiencesController {
  constructor(private readonly experiencesService: ExperiencesService) { }

  @MessagePattern({ cmd: 'createExperience' })
  create(@Payload() createExperienceDto: CreateExperienceDto) {
    return this.experiencesService.create(createExperienceDto);
  }

  @MessagePattern({ cmd: 'findAllExperiences' })
  findAll() {
    return this.experiencesService.findAll();
  }

  @MessagePattern({ cmd: 'findOneExperience' })
  findOne(@Payload() id: string) {
    return this.experiencesService.findOne(id);
  }

  @MessagePattern({ cmd: 'findByUserExperience' })
  findByUser(@Payload() id: string) {
    return this.experiencesService.findByUser(id);
  }

  @MessagePattern({ cmd: 'findByUserIdExperience' })
  findByUserId(@Payload() id: string) {
    return this.experiencesService.findByUserId(id);
  }


  @MessagePattern({ cmd: 'updateExperience' })
  update(@Payload() Data: UpdateExperienceDto) {
    return this.experiencesService.update(Data);
  }

  @MessagePattern({ cmd: 'removeExperience' })
  remove(@Payload() Data: RemoveExperienceDto) {
    return this.experiencesService.remove(Data);
  }
}
