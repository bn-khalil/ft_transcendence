import { Injectable } from '@nestjs/common';
import { CreateEducationDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Education } from './entities/education.entity';

@Injectable()
export class EducationsService {

  constructor(@InjectRepository(Education) private educationsRepository: Repository<Education>) {

  }

  create(createEducationDto: CreateEducationDto) {
    const Data = this.educationsRepository.create({ ...createEducationDto, user: { id: createEducationDto.user } });
    return this.educationsRepository.save(Data);
  }

  findAll() {
    return this.educationsRepository.find({ relations: { user: true }, });
  }

  findOne(id: string) {
    return this.educationsRepository.findOneBy({ id });
  }

  async findByUser(userId: string) {
  return this.educationsRepository.find({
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

  update(updateEducationDto : UpdateEducationDto) {
    const {id, ...data } = updateEducationDto;
    const Data1 = this.educationsRepository.update(id, { ...data, user: { id: data.user } });
    return this.findOne(id);
  }

  remove(id: string) {
    return this.educationsRepository.delete({ id });
  }
}
