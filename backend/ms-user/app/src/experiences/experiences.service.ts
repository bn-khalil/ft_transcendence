import { Injectable } from '@nestjs/common';
import { CreateExperienceDto } from './dto/create-experience.dto';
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
    const { id, ...data } = createExperienceDto;
    const user = await this.usersService.profile(id);
    const Data = await this.experiencesRepository.create({ ...data, user: { id: user?.id } });
    return await this.experiencesRepository.save(Data);
  }

  async findAll() {
    // return this.experiencesRepository.find({ relations: { user: true }, });
    return await this.experiencesRepository.find({ relations: { user: true }, });
  }

  async findOne(id: string) {
    return await this.experiencesRepository.findOneBy({ id });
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

  async update(updateExperienceDto: UpdateExperienceDto) {
    const { id, ...data } = updateExperienceDto;
    // const user = await this.usersService.profile(id);
    const Data1 = await this.experiencesRepository.update(id, { ...data});
    return await this.findOne(id);
  }

  async remove(id: string) {
    return await this.experiencesRepository.delete({ id });
  }
}
