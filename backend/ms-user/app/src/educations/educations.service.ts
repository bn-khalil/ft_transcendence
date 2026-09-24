import { Injectable } from '@nestjs/common';
import { CreateEducationDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Education } from './entities/education.entity';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class EducationsService {

  constructor(@InjectRepository(Education) private educationsRepository: Repository<Education>, private readonly usersService: UsersService,) {

  }

  async create(createEducationDto: CreateEducationDto) {
    const user = await this.usersService.profile(createEducationDto.user);
    const Data = await this.educationsRepository.create({ ...createEducationDto, user: { id: user?.id } });
    return await this.educationsRepository.save(Data);
  }

  async findAll() {
    return await this.educationsRepository.find({ relations: { user: true }, });
  }

  findOne(id: string) {
    return this.educationsRepository.findOneBy({ id });
  }

  async findByUser(userId: string) {
    const user = await this.usersService.profile(userId);
    return this.educationsRepository.find({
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

  async update(updateEducationDto: UpdateEducationDto) {
    const { id, ...data } = updateEducationDto;
    const user = await this.usersService.profile(id);
    const Data1 = this.educationsRepository.update(id, { ...data, user: { id: user?.id } });
    return this.findOne(id);
  }

  remove(id: string) {
    return this.educationsRepository.delete({ id });
  }
}
