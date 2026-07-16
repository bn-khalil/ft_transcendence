import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, UnauthorizedException, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthNestGuard } from 'src/auth/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('users')
export class UsersController 
{
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AuthNestGuard)
  @Get()
  findAll() 
  {
    return this.usersService.findAll();
  }

  @UseGuards(AuthNestGuard)
  @Get(':id')
  findOne(@Param('id') id : string, @Request() req)
  {
    if (req.user.id != id)
      throw new UnauthorizedException();
    return this.usersService.findOne(+id);
  }

  @UseGuards(AuthNestGuard)
  @Delete(':id')
  remove(@Param('id') id : string)
  {
    return this.usersService.remove(+id);
  }

  @UseGuards(AuthNestGuard)
  @Post()
  create(@Body() createUserDto: CreateUserDto)
  {
    return this.usersService.create(createUserDto);
  }

  // @UseGuards(AuthNestGuard)
  // @Patch(':id')
  // update(@Param('id') id : string, @Body() updateUserDto : UpdateUserDto)
  // {
  //   return this.usersService.update(+id, updateUserDto);
  // }

  @UseGuards(AuthNestGuard)
  @Patch()
  update(@Body() updateUserDto : UpdateUserDto, @Request() req)
  {
    return this.usersService.update(req.user.id, updateUserDto);
  }

  @UseGuards(AuthNestGuard)
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(@UploadedFile() file: Express.Multer.File, @Request() req) 
  {
    return this.usersService.upload(file, req.user.id);
  }

  @UseGuards(AuthNestGuard)
  @Post('updateEmail')
  updateEmail(@Request() req, @Body() body : any)
  {
    return this.usersService.updateEmail(req.user.id, body.email);
  }

  @UseGuards(AuthNestGuard)
  @Post('updatePassword')
  updatePassword(@Request() req, @Body() body : any)
  {
    return this.usersService.updatePassword(req.user.id, body.oldPass, body.newPass);
  }
}