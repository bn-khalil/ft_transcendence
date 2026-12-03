import { Controller, Get, Post, Body, Patch, Delete, BadRequestException, Inject, Req, UseGuards, Param } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from 'src/auth/auth.guard';
import { CreateEducationDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';
import { Role } from 'src/authorization/role.enum';
import { Roles } from 'src/authorization/roles.decorator';
import { RolesGuard } from 'src/authorization/roles.guard';

@Controller('educations')
export class EducationsController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Post()
  async create(@Body() Data: CreateEducationDto, @Req() req) {
    try {
      const userId = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'createEducation' }, { userId, ...Data }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get()
  async findAll() {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findAllEducations' }, ""));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get('findByUser')
  async findByUser(@Req() req) {
    try {
      const id = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'findByUserEducation' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get('findByUserId/:id')
  async findByUserId(@Param('id') id) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findByUserIdEducation' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Patch()
  async update(@Body() Data: UpdateEducationDto, @Req() req) {
    try {
      const userId = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'updateEducation' }, { ...Data, userId }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Delete()
  async remove(@Body() Data: any, @Req() req) {
    try {
      const userId = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'removeEducation' }, { ...Data, userId }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
