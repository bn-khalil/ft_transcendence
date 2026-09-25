import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException, Inject, Req } from '@nestjs/common';
import { ExperiencesService } from './experiences.service';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('experiences')
export class ExperiencesController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @Post()
  create(@Body() Data: any) {
    try {
      return firstValueFrom(this.client.send({ cmd: 'createExperience' }, Data));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get()
  async findAll() {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findAllExperiences' }, ""));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findOneExperience' }, id));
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
      return firstValueFrom(this.client.send({ cmd: 'updateExperience' }, { id, ...Data }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'removeExperience' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
