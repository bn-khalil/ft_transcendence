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
    return await this.usersRepository.save({ userId: id });
  }


  async profile(id: string) {
    return await this.usersRepository.findOneBy({ userId: id });
  }

  async remove(id: string) {
    return await this.usersRepository.delete({ userId: id });
  }

  async update(Data: UpdateDto) {
    const { id, ...data } = Data;
    console.log("!!!!!!!!!!!!!!!!!!!!!" + data.location)

    await this.usersRepository.update({ userId: id }, data);
    return await this.usersRepository.update({ userId: id }, { isComplete: true });
  }

  async upload(id: string, file: Express.Multer.File) {
    await this.usersRepository.update({ userId: id }, { image: file.filename })

    return { message: 'File uploaded successfully', filePath: file.path };
  }

  async updateAbout(aboutDto: AboutDto) {
    await this.usersRepository.update({userId : aboutDto.id}, { about: aboutDto.about });
    const user = await this.usersRepository.findOneBy({ userId: aboutDto.id });
    return user;
  }

}