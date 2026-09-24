import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException, Inject, Req } from '@nestjs/common';
import { SkillsService } from './skills.service';
import { CreateSkillDto } from './dto/create-skill.dto';
import { UpdateSkillDto } from './dto/update-skill.dto';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('skills')
export class SkillsController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @Post()
  create(@Body() Data: any) {
    try {
      return firstValueFrom(this.client.send({ cmd: 'createSkill' }, Data));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get()
  async findAll() {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findAllSkills' }, {}));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findOneSkill' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('findByUser:id')
  async findByUser(@Param('id') id: string) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findByUser' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  @Patch(':id')
  update(@Body() Data: any, @Req() req) {
    try {
      const id = req.user.id;
      return firstValueFrom(this.client.send({ cmd: 'updateSkill' }, { id, ...Data }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'removeSkill' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
