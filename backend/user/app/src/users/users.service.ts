import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';


@Injectable()
export class UsersService 
{
  constructor(@InjectRepository(User) private usersRepository: Repository<User>) 
  {

  }

  async link(id : number) 
  {
    return await this.usersRepository.save({userId: id});
  }

  async findAll() 
  {
    return await this.usersRepository.find();
  }


    async profile(id: number) {
    return await this.usersRepository.findOneBy({ userId: id });
  }

  async findOne(id : number) 
  {
    return await this.usersRepository.findOneBy({userId: id});
  }

  async remove (id : number)
  {
    return await this.usersRepository.delete({userId: id});
  }

  async create(createUserDto : CreateUserDto)
  {
    return await this.usersRepository.save(createUserDto);
  }

  async update(id : number, updateUserDto : UpdateUserDto)
  {
    return await this.usersRepository.update({userId: id}, updateUserDto);
  }

  async upload(id: number, file: Express.Multer.File) {
    // if (!file) {
    //   throw new BadRequestException('no file uploaded');
    // }

    // const allowedMimeTypes = ['image/jpeg', 'image/png'];
    // if (!allowedMimeTypes.includes(file.mimetype)) {
    //   throw new BadRequestException('invalid file type');
    // }

    // const maxSize = 5 * 1024 * 1024;
    // if (file.size > maxSize) {
    //   throw new BadRequestException('file is too large!');
    // }

    const user = await this.usersRepository.findOneBy({id});

    // const oldImgae = user?.image;
    await this.usersRepository.update({userId: id}, {image: file.filename})

    return { message: 'File uploaded successfully', filePath: file.path };
  }

}