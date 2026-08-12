import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UnauthorizedException, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateDto } from './dto/create-user.dto';
import { MessagePattern } from '@nestjs/microservices';

@Controller('users')
export class UsersController 
{
  constructor(private readonly usersService: UsersService) {}

  @MessagePattern({ cmd: 'link' })
  @Post()
  link(id : number) 
  {
    return this.usersService.link(id);
  }

  @MessagePattern({ cmd: 'findAll' })
  @Get()
  findAll() 
  {
    return this.usersService.findAll();
  }

  @MessagePattern({ cmd: 'findOne' })
  @Get()
  findOne(id : number)
  {
    return this.usersService.findOne(id);
  }

  @Get('profile')
  @MessagePattern({ cmd: 'profile' })
  getProfile(id : number) 
  {
    return this.usersService.profile(id);
  }

  @MessagePattern({ cmd: 'remove' })
  @Delete()
  remove(id : string)
  {
    return this.usersService.remove(+id);
  }

  @MessagePattern({ cmd: 'create' })
  @Post()
  create(createUserDto : CreateUserDto)
  {
    return this.usersService.create(createUserDto);
  }

  @MessagePattern({ cmd: 'update' })
  @Patch()
  update(Data : UpdateDto)
  {
    console.log('============================')
    console.log(Data)
    console.log('============================')
    return this.usersService.update(Data);
  }

  @MessagePattern({ cmd: 'uploadFile' })
  @Post('upload')
  uploadFile(Data : any) 
  {
    return this.usersService.upload(Data.id, Data.file);
  }
}