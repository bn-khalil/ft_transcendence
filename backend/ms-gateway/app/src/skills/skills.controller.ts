import { Controller, Get, Post, Body, Patch, Delete, BadRequestException, Inject, Req, UseGuards, Param } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from 'src/auth/auth.guard';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { Role } from 'src/authorization/role.enum';
import { Roles } from 'src/authorization/roles.decorator';
import { RolesGuard } from 'src/authorization/roles.guard';

@Controller('skills')
export class SkillsController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Post()
  async create(@Body() Data: CreateSkillDto, @Req() req) {
    try {
      const userId = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'createSkill' }, { userId, ...Data }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get()
  async findAll() {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findAllSkills' }, {}));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get('findByUser')
  async findByUser(@Req() req) {
    try {
      const id = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'findByUserSkill' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @UseGuards(AuthNestGuard)
  @Get('findByUserId/:id')
  async findByUserId(@Param('id') id) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findByUserIdSkill' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.USER)
  @Patch()
  async update(@Body() Data: UpdateSkillDto, @Req() req) {
    try {
      const userId = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'updateSkill' }, { ...Data, userId }));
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
      return await firstValueFrom(this.client.send({ cmd: 'removeSkill' }, { ...Data, userId }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
