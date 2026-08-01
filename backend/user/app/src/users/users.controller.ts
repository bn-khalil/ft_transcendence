import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UnauthorizedException, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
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

  // @MessagePattern({ cmd: 'findByEmail' })
  // @Get()
  // findByEmail(email : string)
  // {
  //   return this.usersService.findByEmail(email);
  // }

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
  update(Data : any)
  {
    console.log(Data);
    return this.usersService.update(Data.id, Data.Data);
  }

  @MessagePattern({ cmd: 'uploadFile' })
  @Post('upload')
  uploadFile(Data : any) 
  {
    return this.usersService.upload(Data.id, Data.file);
  }

  // @MessagePattern({ cmd: 'updateEmail' })
  // @Post('updateEmail')
  // updateEmail(Data : any)
  // {
  //   return this.usersService.updateEmail(Data.id, Data.email);
  // }

  // @MessagePattern({ cmd: 'updatePassword' })
  // @Post('updatePassword')
  // updatePassword(Data : any)
  // {
  //   return this.usersService.updatePassword(Data.id, Data.oldPass, Data.newPass);
  // }

  // @MessagePattern({ cmd: 'createGoogle' })
  // @Post('createGoogle')
  // createGoogle(Data : any)
  // {
  //   return this.usersService.createGoogle(Data);
  // }
}