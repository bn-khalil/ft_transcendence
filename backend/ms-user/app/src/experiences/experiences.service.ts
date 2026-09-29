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
    const Data = this.experiencesRepository.create({ ...data, user: { id: user?.id } });
    return this.experiencesRepository.save(Data);
  }

  findAll() {
    // return this.experiencesRepository.find({ relations: { user: true }, });
    return this.experiencesRepository.find({ relations: { user: true }, });
  }

  findOne(id: string) {
    return this.experiencesRepository.findOneBy({ id });
  }

  async findByUser(userId: string) {
    const user = await this.usersService.profile(userId);
    return this.experiencesRepository.find({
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
    return this.findOne(id);
  }

  remove(id: string) {
    return this.experiencesRepository.delete({ id });
  }
}
