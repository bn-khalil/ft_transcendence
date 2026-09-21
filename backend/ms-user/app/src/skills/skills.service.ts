import { Injectable } from '@nestjs/common';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Skill } from './entities/skill.entity';

@Injectable()
export class SkillsService {
  constructor(@InjectRepository(Skill) private skillsRepository: Repository<Skill>) {

  }

  create(createSkillDto: CreateSkillDto) {
    const Data = this.skillsRepository.create({ ...createSkillDto, user: { id: createSkillDto.user } });
    return this.skillsRepository.save(Data);
  }

  findAll() {
    return this.skillsRepository.find({ relations: { user: true }, });
  }

  findOne(id: string) {
    return this.skillsRepository.findOneBy({ id });
  }

  async findByUser(userId: string) {
    return this.skillsRepository.find({
      where: {
        user: {
          id: userId,
        },
      },
    });
  }

  update(updateSkillDto: UpdateSkillDto) {
    const { id, ...data } = updateSkillDto;
    const Data1 = this.skillsRepository.update(id, { ...data, user: { id: data.user } });
    return this.findOne(id);
  }

  remove(id: string) {
    return this.skillsRepository.delete({ id });
  }
}
