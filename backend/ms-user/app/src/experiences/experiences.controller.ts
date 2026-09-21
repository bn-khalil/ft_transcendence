import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ExperiencesService } from './experiences.service';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';

@Controller()
export class ExperiencesController {
  constructor(private readonly experiencesService: ExperiencesService) {}

  @MessagePattern('createExperience')
  create(@Payload() createExperienceDto: CreateExperienceDto) {
    return this.experiencesService.create(createExperienceDto);
  }

  @MessagePattern('findAllExperiences')
  findAll() {
    return this.experiencesService.findAll();
  }

  @MessagePattern('findOneExperience')
  findOne(@Payload() id: number) {
    return this.experiencesService.findOne(id);
  }

  @MessagePattern('updateExperience')
  update(@Payload() updateExperienceDto: UpdateExperienceDto) {
    return this.experiencesService.update(updateExperienceDto.id, updateExperienceDto);
  }

  @MessagePattern('removeExperience')
  remove(@Payload() id: number) {
    return this.experiencesService.remove(id);
  }
}
