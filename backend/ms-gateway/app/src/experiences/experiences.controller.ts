import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException, Inject, Req, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from 'src/auth/auth.guard';
import { CreateExperienceDto } from './dto/create-experience.dto';
import { UpdateExperienceDto } from './dto/update-experience.dto';

@Controller('experiences')
export class ExperiencesController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @UseGuards(AuthNestGuard)
  @Post()
  create(@Body() Data: CreateExperienceDto, @Req() req) {
    try {
      const id = req.user.id;
      return firstValueFrom(this.client.send({ cmd: 'createExperience' }, {id, ...Data}));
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

  // @Get(':id')
  // async findOne(@Param('id') id: string) {
  //   try {
  //     return await firstValueFrom(this.client.send({ cmd: 'findOneExperienc' }, id));
  //   } catch (error) {
  //     throw new BadRequestException(error.message);
  //   }
  // }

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


  @Patch()
  update(@Body() Data: UpdateExperienceDto) {
    try {
      return firstValueFrom(this.client.send({ cmd: 'updateExperience' }, Data));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete()
  async remove(@Body() Data: any) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'removeExperience' }, Data.id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}