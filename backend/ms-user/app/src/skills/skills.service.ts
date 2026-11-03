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
    const Data = await this.skillsRepository.create({ name : createSkillDto.name , user: { id: user?.id } });
    return await this.skillsRepository.save(Data);
  }

  async findAll() {
    // return this.skillsRepository.find();
    return await this.skillsRepository.find({ relations: { user: true }, });
  }

  async findOne(id: string) {
    return await this.skillsRepository.findOneBy({ id });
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
    return await this.findOne(updateSkillDto.id);
  }

  async remove(id: string) {
    return await this.skillsRepository.delete({ id });
  }
}
