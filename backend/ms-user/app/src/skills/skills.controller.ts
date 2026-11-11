import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { SkillsService } from './skills.service';
import { CreateSkillDto, RemoveSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';

@Controller()
export class SkillsController {
  constructor(private readonly skillsService: SkillsService) { }

  @MessagePattern({ cmd: 'createSkill' })
  create(@Payload() createSkillDto: CreateSkillDto) {
    return this.skillsService.create(createSkillDto);
  }

  @MessagePattern({ cmd: 'findAllSkills' })
  findAll() {
    return this.skillsService.findAll();
  }

  @MessagePattern({ cmd: 'findOneSkill' })
  findOne(@Payload() id: string) {
    return this.skillsService.findOne(id);
  }

  @MessagePattern({ cmd: 'findByUserSkill' })
  findByUser(id: string) {
    return this.skillsService.findByUser(id);
  }

  @MessagePattern({ cmd: 'findByUserIdSkill' })
  findByUserId(id: string) {
    return this.skillsService.findByUserId(id);
  }


  @MessagePattern({ cmd: 'updateSkill' })
  update(@Payload() Data: UpdateSkillDto) {
    return this.skillsService.update(Data);
  }

  @MessagePattern({ cmd: 'removeSkill' })
  remove(@Payload() Data: RemoveSkillDto) {
    return this.skillsService.remove(Data);
  }
}
