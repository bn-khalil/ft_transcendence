import { Injectable } from '@nestjs/common';
import { CreateEducationDto, RemoveEducationDto } from './dto/create-education.dto';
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
    const { userId, ...data } = createEducationDto;
    const user = await this.usersService.profile(userId);
    const Data = await this.educationsRepository.create({ ...data, user: { id: user?.id } });
    return await this.educationsRepository.save(Data);
  }

  async findAll() {
    return await this.educationsRepository.find({ relations: { user: true }, });
  }

  async findOne(id: string) {
    return await this.educationsRepository.findOne({
      where: { id },
      relations: {
        user: true,
      },
    });
  }

  async findByUser(userId: string) {
    const user = await this.usersService.profile(userId);
    return await this.educationsRepository.find({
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
    return await this.educationsRepository.find({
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

  async update(updateEducationDto: UpdateEducationDto) {
    const education = await this.findOne(updateEducationDto.id)
    if (!updateEducationDto.userId)
      return;
    const user = await this.usersService.profile(updateEducationDto.userId);
    if (education?.user.id !== user?.id)
      return;
    const { userId, id, ...data } = updateEducationDto;
    await this.educationsRepository.update(id, { ...data });
    return await this.findOne(id);
  }

  async remove(Data: RemoveEducationDto) {
    const education = await this.findOne(Data.id)
    const user = await this.usersService.profile(Data.userId);
    if (education?.user.id !== user?.id)
      return;
    return await this.educationsRepository.delete({ id: Data.id });
  }
}
