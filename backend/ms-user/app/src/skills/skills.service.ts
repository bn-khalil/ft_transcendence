import { Injectable } from '@nestjs/common';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Skill } from './entities/skill.entity';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class SkillsService {
  constructor(@InjectRepository(Skill) private skillsRepository: Repository<Skill>, private readonly usersService: UsersService,) {

  }

  async create(createSkillDto: CreateSkillDto) {
    const user = await this.usersService.profile(createSkillDto.id);
    const Data = this.skillsRepository.create({ name : createSkillDto.name , user: { id: user?.id } });
    return this.skillsRepository.save(Data);
  }

  findAll() {
    // return this.skillsRepository.find();
    return this.skillsRepository.find({ relations: { user: true }, });
  }

  findOne(id: string) {
    return this.skillsRepository.findOneBy({ id });
  }

  async findByUser(userId: string) {
    const user = await this.usersService.profile(userId);
    const skills = await this.skillsRepository.find({
      where: {
        user: {
          id: user?.id,
        },
      },
    });
    return skills;
  }

  async update(updateSkillDto: UpdateSkillDto) {
    const Data1 = await this.skillsRepository.update({id : updateSkillDto.id}, { name: updateSkillDto.name });
    return this.findOne(updateSkillDto.id);
  }

  remove(id: string) {
    return this.skillsRepository.delete({ id });
  }
}
