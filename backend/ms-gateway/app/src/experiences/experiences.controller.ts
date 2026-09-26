import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException, Inject, Req, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from 'src/auth/auth.guard';

@Controller('experiences')
export class ExperiencesController {
  constructor(@Inject('USER_SERVICE') private readonly client: ClientProxy) { }

  @UseGuards(AuthNestGuard)
  @Post()
  create(@Body() Data: any, @Req() req) {
    try {
      return firstValueFrom(this.client.send({ cmd: 'createExperienc' }, Data));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get()
  async findAll() {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findAllExperiencs' }, ""));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'findOneExperienc' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('findByUser:id')
  async findByUser(@Param('id') id: string) {
    try {
      const id = req.user.id;
      return await firstValueFrom(this.client.send({ cmd: 'findByUserExperience' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }


  @Patch()
  update(@Body() Data: any) {
    try {
      const id = req.user.id;
      return firstValueFrom(this.client.send({ cmd: 'updateExperienc' }, { id, ...Data }));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Delete()
  async remove(@Body() Data: any) {
    try {
      return await firstValueFrom(this.client.send({ cmd: 'removeExperienc' }, id));
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}
