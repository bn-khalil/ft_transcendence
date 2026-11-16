import { Injectable } from '@nestjs/common';
import { CreateExperienceDto, RemoveExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Experience } from './entities/experience.entity';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class ExperiencesService {
  constructor(@InjectRepository(Experience) private experiencesRepository: Repository<Experience>, private readonly usersService: UsersService,) {

  }

  async create(createExperienceDto: CreateExperienceDto) {
    const { userId, ...data } = createExperienceDto;
    const user = await this.usersService.profile(userId);
    const Data = await this.experiencesRepository.create({ ...data, user: { id: user?.id } });
    return await this.experiencesRepository.save(Data);
  }

  async findAll() {
    return await this.experiencesRepository.find({ relations: { user: true }, });
  }

  async findOne(id: string) {
    return await this.experiencesRepository.findOne({
      where: { id },
      relations: {
        user: true,
      },
    });
  }

  async findByUser(userId: string) {
    const user = await this.usersService.profile(userId);
    return await this.experiencesRepository.find({
      where: {
        user: {
          id: user?.id,
        },
      },
      order: {
        from: 'DESC',
      },
    });
  }

  async findByUserId(userId: string) {
    return await this.experiencesRepository.find({
      where: {
        user: {
          id: userId,
        },
      },
      order: {
        from: 'DESC',
      },
    });
  }

  async update(updateExperienceDto: UpdateExperienceDto) {
    const experience = await this.findOne(updateExperienceDto.id)
    if (!updateExperienceDto.userId)
      return;
    const user = await this.usersService.profile(updateExperienceDto.userId);
    if (experience?.user.id !== user?.id)
      return;
    const { userId, id, ...data } = updateExperienceDto;
    await this.experiencesRepository.update(id, { ...data });
    return await this.findOne(id);
  }

  async remove(Data: RemoveExperienceDto) {
    const experience = await this.findOne(Data.id)
    if (!Data.userId)
      return;
    const user = await this.usersService.profile(Data.userId);
    if (experience?.user.id !== user?.id)
      return;
    return await this.experiencesRepository.delete({ id: Data.id });
  }
}
