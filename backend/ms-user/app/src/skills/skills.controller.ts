import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { SkillsService } from './skills.service';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';

@Controller()
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) {}

  @MessagePattern('createSkill')
  create(@Payload() createSkillDto: CreateSkillDto) {
    return this.skillsService.create(createSkillDto);
  }

  @MessagePattern('findAllSkills')
  findAll() {
    return this.skillsService.findAll();
  }

  @MessagePattern('findOneSkill')
  findOne(@Payload() id: number) {
    return this.skillsService.findOne(id);
  }

  @MessagePattern('updateSkill')
  update(@Payload() updateSkillDto: UpdateSkillDto) {
    return this.skillsService.update(updateSkillDto.id, updateSkillDto);
  }

  @MessagePattern('removeSkill')
  remove(@Payload() id: number) {
    return this.skillsService.remove(id);
  }
}
