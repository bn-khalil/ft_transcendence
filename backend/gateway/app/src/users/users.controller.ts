import { Controller, Get, Post, Body, Patch, Param, Delete, Inject, UseGuards, Req, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from 'src/auth/auth.guard';

@Controller('users')
export class UsersController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @UseGuards(AuthNestGuard)
  @Get()
  async findAll() {
    return await firstValueFrom(this.client.send({ cmd: 'findAll' }, {}));
  }

  @UseGuards(AuthNestGuard)
  @Get('profile')
  async getProfile(@Req() req) 
  {
    const profile =  await firstValueFrom(this.client.send({ cmd: 'profile' }, req.user.id));
    console.log(profile)
    return await firstValueFrom(this.client.send({ cmd: 'profile' }, req.user.id));
    // return firstValueFrom(this.client.send({ cmd: 'profile' }, req.user.id));
  }

  @UseGuards(AuthNestGuard)
  @Get(':id')
  findOne(@Param('id') id: string, @Req() req) {
    const rid  = req.user.id;

    return firstValueFrom(this.client.send({ cmd: 'findOne' }, {id, rid}));
  }

  @UseGuards(AuthNestGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return firstValueFrom(this.client.send({ cmd: 'remove' }, {id}));
  }

  @UseGuards(AuthNestGuard)
  @Post()
  create(@Body() Data: any) {
    return firstValueFrom(this.client.send({ cmd: 'create' }, {Data}));
  }

  @UseGuards(AuthNestGuard)
  @Patch()
  update(@Body() Data: any, @Req() req) {
    const id = req.user.id;
    return firstValueFrom(this.client.send({ cmd: 'update' }, {id, Data}));
  }

  @UseGuards(AuthNestGuard)
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req) {
    const id = req.user.id;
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
    return firstValueFrom(this.client.send({ cmd: 'uploadFile' }, {id, file}));
  }

  // @UseGuards(AuthNestGuard)
  // @Get('profile')
  // getProfile(@Req() req) 
  // {
  //   return firstValueFrom(this.client.send({ cmd: 'profile' }, req.user.id));
  // }

  // @UseGuards(AuthNestGuard)
  // @Post('updateEmail')
  // updateEmail(@Req() req, @Body() body: any) {
  //   const id = req.user.id;

  //   const email = body.email;
    
  //   return firstValueFrom(this.client.send({ cmd: 'updateEmail' }, {id, email}));
  // }

  // @UseGuards(AuthNestGuard)
  // @Post('updatePassword')
  // updatePassword(@Req() req, @Body() body: any) {
  //   const id = req.user.id;
  //   const oldPass = body.oldPass;
  //   const newPass = body.newPass;
    
  //   return this.client.send({ cmd: 'updatePassword' }, {id, oldPass, newPass})
  // }
}
