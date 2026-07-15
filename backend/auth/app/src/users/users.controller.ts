import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UnauthorizedException, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthGuardN } from 'src/auth/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('users')
export class UsersController 
{
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AuthGuardN)
  @Get()
  findAll() 
  {
    return this.usersService.findAll();
  }

  @UseGuards(AuthGuardN)
  @Get(':id')
  findOne(@Param('id') id : string, @Request() req)
  {
    if (req.user.id != id)
      throw new UnauthorizedException();
    return this.usersService.findOne(+id);
  }

  @UseGuards(AuthGuardN)
  @Delete(':id')
  remove(@Param('id') id : string)
  {
    return this.usersService.remove(+id);
  }

  @UseGuards(AuthGuardN)
  @Post()
  create(@Body() createUserDto: CreateUserDto)
  {
    return this.usersService.create(createUserDto);
  }

  // @UseGuards(AuthGuardN)
  // @Patch(':id')
  // update(@Param('id') id : string, @Body() updateUserDto : UpdateUserDto)
  // {
  //   return this.usersService.update(+id, updateUserDto);
  // }

  @UseGuards(AuthGuardN)
  @Patch()
  update(@Body() updateUserDto : UpdateUserDto, @Request() req)
  {
    return this.usersService.update(req.user.id, updateUserDto);
  }

  @UseGuards(AuthGuardN)
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(@UploadedFile() file: Express.Multer.File, @Request() req) 
  {
    return this.usersService.upload(file, req.user.id);
  }

  @UseGuards(AuthGuardN)
  @Post('updateEmail')
  updateEmail(@Request() req, @Body() body : any)
  {
    return this.usersService.updateEmail(req.user.id, body.email);
  }

  @UseGuards(AuthGuardN)
  @Post('updatePassword')
  updatePassword(@Request() req, @Body() body : any)
  {
    return this.usersService.updatePassword(req.user.id, body.oldPass, body.newPass);
  }
}