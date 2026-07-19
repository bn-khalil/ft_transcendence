import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

import * as fs from 'fs/promises';

@Injectable()
export class UsersService 
{
  constructor(@InjectRepository(User) private usersRepository: Repository<User>) 
  {

  }

  async findAll() 
  {
    return await this.usersRepository.find();
  }


  async findUser(fullName : string) 
  {
    return await this.usersRepository.findOne({where : {fullName: fullName}});
  }

  async findByEmail(email : string)
  {
    return await this.usersRepository.findOne({where : {email: email}});
  }

  async findByUser(fullName : string)
  {
    return await this.usersRepository.findOne({where : {fullName: fullName}});
  }

  async findOne(id : number) 
  {
    return await this.usersRepository.findOneBy({ id });
  }

  async remove (id : number)
  {
    return await this.usersRepository.delete(id);
  }

  async create(createUserDto : CreateUserDto)
  {
    return await this.usersRepository.save(createUserDto);
  }

  async createGithub(githubUser : any)
  {
    return await this.usersRepository.save({email: githubUser.email, password: githubUser.fullName, fullName: githubUser.fullName, image: githubUser.avatar});
  }

  async createGoogle(githubUser : any)
  {
    return await this.usersRepository.save({email: githubUser.email, password: githubUser.fullName, fullName: githubUser.fullName, image: githubUser.avatar});
  }

  async update(id : number, updateUserDto : UpdateUserDto)
  {
    return await this.usersRepository.update(id, updateUserDto);
  }

  async upload(id: number, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('no file uploaded');
    }

    const allowedMimeTypes = ['image/jpeg', 'image/png'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('invalid file type');
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('file is too large!');
    }

    const user = await this.usersRepository.findOneBy({id});

    const oldImgae = user?.image;
    await this.usersRepository.update(id, {image: file.filename})
    // if (oldImgae != "default.jpg")
    //   await fs.unlink(`./uplaods` + oldImgae);


    return { message: 'File uploaded successfully', filePath: file.path };
  }

  async updateEmail(id: number, newEmail: string)
  {
    const user = await this.usersRepository.findOneBy({id});
    return await this.usersRepository.update(id, {email: newEmail});
  }

  async updatePassword(id: number, oldPass: string, newPass: string)
  {
    const user = await this.usersRepository.findOneBy({id});
    const password = user?.password
    if (!password)
        throw new UnauthorizedException('Invalid credentials');
    const isPasswordValid = bcrypt.compare(oldPass, password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const hashedPassword = await bcrypt.hash(newPass, 10);
    return await this.usersRepository.update(id, {password: hashedPassword});
  }
}