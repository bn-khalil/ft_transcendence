import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UnauthorizedException, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { MessagePattern } from '@nestjs/microservices';

@Controller('users')
export class UsersController 
{
  constructor(private readonly usersService: UsersService) {}

  @MessagePattern({ cmd: 'findAll' })
  @Get()
  findAll() 
  {
    return this.usersService.findAll();
  }

  // @MessagePattern({ cmd: 'findOne' })
  // @Get(':id')
  // findOne(@Param('id') id : string, @Request() req)
  // {
  //   if (req.user.id != id)
  //     throw new UnauthorizedException();
  //   return this.usersService.findOne(+id);
  // }

  @MessagePattern({ cmd: 'findOne' })
  @Get()
  findOne(id : string, rid : string)
  {
    if (rid != id)
      throw new UnauthorizedException();
    return this.usersService.findOne(+id);
  }

  // @MessagePattern({ cmd: 'remove' })
  // @Delete(':id')
  // remove(@Param('id') id : string)
  // {
  //   return this.usersService.remove(+id);
  // }

  @MessagePattern({ cmd: 'remove' })
  @Delete()
  remove(id : string)
  {
    return this.usersService.remove(+id);
  }

  // @MessagePattern({ cmd: 'create' })
  // @Post()
  // create(@Body() createUserDto: CreateUserDto)
  // {
  //   return this.usersService.create(createUserDto);
  // }

  @MessagePattern({ cmd: 'create' })
  @Post()
  create(@Body() createUserDto: CreateUserDto)
  {
    return this.usersService.create(createUserDto);
  }

  // @MessagePattern({ cmd: 'update' })
  // @Patch()
  // update(@Body() updateUserDto : UpdateUserDto, @Request() req)
  // {
  //   return this.usersService.update(req.user.id, updateUserDto);
  // }

  @MessagePattern({ cmd: 'update' })
  @Patch()
  update(@Body() updateUserDto : UpdateUserDto, id : number)
  {
    return this.usersService.update(id, updateUserDto);
  }

  // @MessagePattern({ cmd: 'uploadFile' })
  // @Post('upload')
  // @UseInterceptors(FileInterceptor('file'))
  // uploadFile(@UploadedFile() file: Express.Multer.File, @Request() req) 
  // {
  //   return this.usersService.upload(file, req.user.id);
  // }

  @MessagePattern({ cmd: 'uploadFile' })
  @Post('upload')
  // @UseInterceptors(FileInterceptor('file'))
  uploadFile(Data : any) 
  {
    return this.usersService.upload(Data.file, Data.id);
  }

  // @MessagePattern({ cmd: 'updateEmail' })
  // @Post('updateEmail')
  // updateEmail(@Request() req, @Body() body : any)
  // {
  //   return this.usersService.updateEmail(req.user.id, body.email);
  // }

  @MessagePattern({ cmd: 'updateEmail' })
  @Post('updateEmail')
  updateEmail(Data : any)
  {
    return this.usersService.updateEmail(Data.id, Data.email);
  }

  // @MessagePattern({ cmd: 'updatePassword' })
  // @Post('updatePassword')
  // updatePassword(@Request() req, @Body() body : any)
  // {
  //   return this.usersService.updatePassword(req.user.id, body.oldPass, body.newPass);
  // }

  @MessagePattern({ cmd: 'updatePassword' })
  @Post('updatePassword')
  updatePassword(Data : any)
  {
    return this.usersService.updatePassword(Data.id, Data.oldPass, Data.newPass);
  }
}