import { Injectable } from '@nestjs/common';
import { CreateSkillDto, RemoveSkillDto } from './dto/create-skill.dto';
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
    const user = await this.usersService.profile(createSkillDto.userId);
    const Data = await this.skillsRepository.create({ name: createSkillDto.name, user: { id: user?.id } });
    return await this.skillsRepository.save(Data);
  }

  async findAll() {
    return await this.skillsRepository.find({ relations: { user: true }, });
  }

  async findOne(id: string) {
    return await this.skillsRepository.findOne({
      where: { id },
      relations: {
        user: true,
      },
    });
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

  async findByUserId(userId: string) {
    const skills = await this.skillsRepository.find({
      where: {
        user: {
          id: userId,
        },
      },
    });
    return skills;
  }

  async update(updateSkillDto: UpdateSkillDto) {
    const skill = await this.findOne(updateSkillDto.id)
    if (!updateSkillDto.userId)
      return;
    const user = await this.usersService.profile(updateSkillDto.userId);
    if (skill?.user.id !== user?.id)
      return;
    await this.skillsRepository.update({ id: updateSkillDto.id }, { name: updateSkillDto.name });
    return await this.findOne(updateSkillDto.id);
  }

  async remove(Data: RemoveSkillDto) {
    const skill = await this.findOne(Data.id)
    const user = await this.usersService.profile(Data.userId);
    if (skill?.user.id !== user?.id)
      return;
    return await this.skillsRepository.delete({ id: Data.id });
  }
}
