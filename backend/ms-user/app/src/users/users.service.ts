import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { CreateUserDto, UpdateDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';


@Injectable()
export class UsersService 
{
  constructor(@InjectRepository(User) private usersRepository: Repository<User>) 
  {

  }

  async link(id : string) 
  {
    return await this.usersRepository.save({userId: id});
  }

  // async findAll() 
  // {
  //   return await this.usersRepository.find();
  // }

  async profile(id: string) {
    return await this.usersRepository.findOneBy({ userId: id });
  }

  // async findOne(id : number) 
  // {
  //   return await this.usersRepository.findOneBy({userId: id});
  // }

  async remove (id : string)
  {
    return await this.usersRepository.delete({userId: id});
  }

  // async create(createUserDto : CreateUserDto)
  // {
  //   return await this.usersRepository.save(createUserDto);
  // }

  async update(Data : UpdateDto)
  {
    const {id, ...data } = Data;

    await this.usersRepository.update({userId: id}, data);
    return await this.usersRepository.update({userId: id}, {isComplete: true});
  }

  async upload(id: string, file: Express.Multer.File) {
    const user = await this.usersRepository.findOneBy({id});

    await this.usersRepository.update({userId: id}, {image: file.filename})

    return { message: 'File uploaded successfully', filePath: file.path };
  }

}