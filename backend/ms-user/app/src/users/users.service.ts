import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { AboutDto, UpdateDto } from './dto/create-user.dto';


@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private usersRepository: Repository<User>) {

  }

  async link(id: string) {
    return await this.usersRepository.save({ authId: id });
  }


  async profile(id: string) {
    return await this.usersRepository.findOneBy({ authId: id });
  }

  async profileId(id: string) {
    return await this.usersRepository.findOneBy({ id: id });
  }

  async remove(id: string) {
    return await this.usersRepository.delete({ authId: id });
  }

  async update(Data: UpdateDto) {
    const { id, ...data } = Data;

    await this.usersRepository.update({ authId: id }, data);
    await this.usersRepository.update({ authId: id }, { isComplete: true });
    return await this.profile(id)
  }

  async upload(id: string, file: Express.Multer.File) {
    await this.usersRepository.update({ authId: id }, { image: file.filename })
    return await this.profile(id)
  }

  async updateAbout(aboutDto: AboutDto) {
    await this.usersRepository.update({authId : aboutDto.id}, { about: aboutDto.about });
    const user = await this.usersRepository.findOneBy({ authId: aboutDto.id });
    return user;
  }

}