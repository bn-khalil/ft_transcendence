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

  // @UseGuards(AuthNestGuard)
  // @Get()
  // async findAll() {
  //   return await firstValueFrom(this.client.send({ cmd: 'findAll' }, {}));
  // }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Get('profile')
  async getProfile(@Req() req) {
    try {
      const profile = await firstValueFrom(this.client.send({ cmd: 'profile' }, req.user.id));
      return await firstValueFrom(this.client.send({ cmd: 'profile' }, req.user.id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  @UseGuards(AuthNestGuard)
  @Get('getUser/:id')
  async getUser(@Param('id') id) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'profile' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // @UseGuards(AuthNestGuard)
  // @Get(':id')
  // findOne(@Param('id') id: string, @Req() req) {
  //   const rid = req.user.id;

  //   return firstValueFrom(this.client.send({ cmd: 'findOne' }, { id, rid }));
  // }

  // @UseGuards(AuthNestGuard)
  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return firstValueFrom(this.client.send({ cmd: 'remove' }, { id }));
  // }

  // @UseGuards(AuthNestGuard)
  // @Post()
  // create(@Body() Data: any) {
  //   return firstValueFrom(this.client.send({ cmd: 'create' }, { Data }));
  // }

  @UseGuards(AuthNestGuard)
  @Patch()
  update(@Body() Data: any, @Req() req) {
    try {
      const id = req.user.id;
      return firstValueFrom(this.client.send({ cmd: 'update' }, { id, ...Data }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req) {
    try {
      const id = req.user.id;
      return firstValueFrom(this.client.send({ cmd: 'uploadFile' }, { id, file }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
