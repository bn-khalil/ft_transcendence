import { Controller, Get, Post, Body, Patch, Param, Delete, Inject, UseGuards, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from 'src/auth/auth.guard';

@Controller('users')
export class UsersController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @Post('signin')
  signIn(@Body() Data: any) {
    return firstValueFrom(
      this.client.send({ cmd: 'signin' }, Data),
    );
  }


  @UseGuards(AuthNestGuard)
  @Get()
  findAll() {
    return firstValueFrom(
      this.client.send({ cmd: 'findAll' }, {}),
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req) {
    const rid  = req.user.id;

    return firstValueFrom(
      this.client.send({ cmd: 'findOne' }, {id, rid}),
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return firstValueFrom(
      this.client.send({ cmd: 'remove' }, {id}),
    );
  }

  @Post()
  create(@Body() Data: any) {
    return firstValueFrom(
      this.client.send({ cmd: 'create' }, {Data}),
    );
  }

  // @MessagePattern({ cmd: 'update' })
  @Patch()
  update(@Body() Data: any, @Req() req) {
    const id = req.user.id;
    return firstValueFrom(
      this.client.send({ cmd: 'update' }, {Data, id}),
    );
    // return this.usersService.update(req.user.id, updateUserDto);
  }

  // @MessagePattern({ cmd: 'uploadFile' })
  // @Post('upload')
  // @UseInterceptors(FileInterceptor('file'))
  // uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req) {
  //   return this.usersService.upload(file, req.user.id);
  // }

  // @MessagePattern({ cmd: 'updateEmail' })
  // @Post('updateEmail')
  // updateEmail(@Req() req, @Body() body: any) {
  //   return this.usersService.updateEmail(req.user.id, body.email);
  // }

  // @MessagePattern({ cmd: 'updatePassword' })
  // @Post('updatePassword')
  // updatePassword(@Req() req, @Body() body: any) {
  //   return this.usersService.updatePassword(req.user.id, body.oldPass, body.newPass);
  // }
}
