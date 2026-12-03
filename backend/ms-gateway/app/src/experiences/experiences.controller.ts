import { Controller, Get, Post, Body, Patch, Delete, BadRequestException, Inject, Req, UseGuards, Param } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from 'src/auth/auth.guard';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
import { Role } from 'src/authorization/role.enum';
import { Roles } from 'src/authorization/roles.decorator';
import { RolesGuard } from 'src/authorization/roles.guard';

@Controller('experiences')
export class ExperiencesController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Post()
  async create(@Body() Data: CreateExperienceDto, @Req() req) {
    try {
      const userId = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'createExperience' }, { userId, ...Data }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get()
  async findAll() {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findAllExperiences' }, ""));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get('findByUser')
  async findByUser(@Req() req) {
    try {
      const id = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'findByUserExperience' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get('findByUserId/:id')
  async findByUserId(@Param('id') id) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findByUserIdExperience' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Patch()
  async update(@Body() Data: UpdateExperienceDto, @Req() req) {
    try {
      const userId = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'updateExperience' }, { ...Data, userId }));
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
      return await firstValueFrom(this.client.send({ cmd: 'removeExperience' }, { ...Data, userId }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}