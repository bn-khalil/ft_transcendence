import { Injectable } from '@nestjs/common';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Experience } from './entities/experience.entity';

@Injectable()
export class ExperiencesService {
  constructor(@InjectRepository(Experience) private experiencesRepository: Repository<Experience>) {

  }

  create(createExperienceDto: CreateExperienceDto) {
    const Data = this.experiencesRepository.create({ ...createExperienceDto, user: { id: createExperienceDto.user } });
    return this.experiencesRepository.save(Data);
  }

  findAll() {
    return this.experiencesRepository.find({ relations: { user: true }, });
  }

  findOne(id: string) {
    return this.experiencesRepository.findOneBy({ id });
  }

  async findByUser(userId: string) {
    return this.experiencesRepository.find({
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

  update(updateExperienceDto: UpdateExperienceDto) {
    const { id, ...data } = updateExperienceDto;
    const Data1 = this.experiencesRepository.update(id, { ...data, user: { id: data.user } });
    return this.findOne(id);
  }

  remove(id: string) {
    return this.experiencesRepository.delete({ id });
  }
}
