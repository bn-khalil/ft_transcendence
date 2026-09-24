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
    const user = await this.usersService.profile(createSkillDto.user);
    const Data = this.skillsRepository.create({ ...createSkillDto, user: { id: user?.id } });
    return this.skillsRepository.save(Data);
  }

  findAll() {
    return this.skillsRepository.find({ relations: { user: true }, });
  }

  findOne(id: string) {
    return this.skillsRepository.findOneBy({ id });
  }

  async findByUser(userId: string) {
    const user = await this.usersService.profile(userId);
    return this.skillsRepository.find({
      where: {
        user: {
          id: user?.id,
        },
      },
    });
  }

  async update(updateSkillDto: UpdateSkillDto) {
    const { id, ...data } = updateSkillDto;
    const user = await this.usersService.profile(id);
    const Data1 = this.skillsRepository.update(id, { ...data, user: { id: user?.id } });
    return this.findOne(id);
  }

  remove(id: string) {
    return this.skillsRepository.delete({ id });
  }
}
