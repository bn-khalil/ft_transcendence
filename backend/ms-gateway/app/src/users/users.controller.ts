import { Controller, Get, Post, Body, Patch, Param, Inject, UseGuards, Req, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from 'src/auth/auth.guard';
import { Role } from 'src/authorization/role.enum';
import { Roles } from 'src/authorization/roles.decorator';
import { RolesGuard } from 'src/authorization/roles.guard';
import { AboutDto, CreateUserDto, SearchDto } from './dto/create-user.dto';
import { unlink } from 'fs/promises';

@Controller('users')
export class UsersController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Get('profile')
  async getProfile(@Req() req) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'profile' }, req.user.id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  @UseGuards(AuthNestGuard)
  @Get('getUser/:id')
  async getUser(@Param('id') id) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'profile_id' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get('byAuth/:authId')
  async getUserByAuthId(@Param('authId') authId: string) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'profile' }, authId));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Patch()
  async update(@Body() Data: CreateUserDto, @Req() req) {
    try {
      const id = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'update' }, { id, ...Data }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req) {
    try {
      const id = req.user.id;
      const user = await firstValueFrom(this.client.send({ cmd: 'profile' }, id));
      if (user.image)
        await unlink("./uploads/" + user.image);
        
      return await firstValueFrom(this.client.send({ cmd: 'uploadFile' }, { id, file }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Post('updateAbout')
  async updateAbout(@Req() req, @Body() body: AboutDto) {
    try {
      const id = req.user.id;
      const about = body.about;
      return await firstValueFrom(this.client.send({ cmd: 'updateAbout' }, { id, about }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Post('searchUsers')
  async searchUsers(@Body() body: SearchDto) {
    try {
      const val = body.val;
      return await firstValueFrom(this.client.send({ cmd: 'searchUsers' }, { val }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

}
