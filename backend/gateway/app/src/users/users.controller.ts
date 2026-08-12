import { Controller, Get, Post, Body, Patch, Param, Delete, Inject, UseGuards, Req, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from 'src/auth/auth.guard';
import { Role } from 'src/authorization/role.enum';
import { Roles } from 'src/authorization/roles.decorator';
import { RolesGuard } from 'src/authorization/roles.guard';

@Controller('users')
// @UseGuards(AuthNestGuard, RolesGuard)
export class UsersController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @UseGuards(AuthNestGuard)
  @Get()
  async findAll() {
    return await firstValueFrom(this.client.send({ cmd: 'findAll' }, {}));
  }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Get('profile')
  async getProfile(@Req() req)
  {
    const profile =  await firstValueFrom(this.client.send({ cmd: 'profile' }, req.user.id));
    return await firstValueFrom(this.client.send({ cmd: 'profile' }, req.user.id));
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
    return firstValueFrom(this.client.send({ cmd: 'update' }, {id, ...Data}));
  }

  @UseGuards(AuthNestGuard)
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req) {
    const id = req.user.id;
    return firstValueFrom(this.client.send({ cmd: 'uploadFile' }, {id, file}));
  }
}
