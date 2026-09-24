import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException, Inject, Req } from '@nestjs/common';
import { EducationsService } from './educations.service';
import { CreateEducationDto } from './dto/create-education.dto';
import { UpdateEducationDto } from './dto/update-education.dto';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('educations')
export class EducationsController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @Post()
  async create(@Body() Data: any) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'createEducation' }, Data));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get()
  async findAll() {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findAllEducations' }, ""));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findOneEducation' }, id));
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
  async update(@Body() Data: any, @Req() req) {
    try {
      const id = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'updateEducation' }, { id, ...Data }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'removeEducation' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
