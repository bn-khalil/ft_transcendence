import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  Req,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from '../auth/auth.guard';
import { RolesGuard } from '../authorization/roles.guard';
import { Roles } from '../authorization/roles.decorator';
import { Role } from '../authorization/role.enum';
import type { Request } from 'express';

@Controller('company')
export class CompanyController {
  constructor(private readonly httpService: HttpService) {}

  @Get('profile')
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async getProfile(@Req() req: Request & { user: { id: string } }) {
    const path = '/companies/owner/' + encodeURIComponent(req.user.id);
    const response = await firstValueFrom(this.httpService.get<unknown>(path));
    return response.data;
  }

  @Post('init')
  @HttpCode(200)
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async initializeProfile(@Req() req: Request & { user: { id: string } }) {
    const path = '/companies/init';
    const response = await firstValueFrom(
      this.httpService.post<unknown>(path, {
        authId: req.user.id,
      }),
    );
    return response.data;
  }

  @Get()
  async getCompanies(@Query() query: object) {
    const path = '/companies';
    const response = await firstValueFrom(
      this.httpService.get<unknown>(path, {
        params: query,
      }),
    );
    return response.data;
  }

  @Get(':id')
  async getCompany(@Param('id') id: string) {
    const path = '/companies/' + encodeURIComponent(id);
    const response = await firstValueFrom(this.httpService.get<unknown>(path));
    return response.data;
  }

  @Put(':id')
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async updateProfile(@Param('id') id: string, @Body() company: unknown) {
    const path = '/companies/' + encodeURIComponent(id);
    const response = await firstValueFrom(
      this.httpService.put<unknown>(path, company),
    );
    return response.data;
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY, Role.ADMIN)
  async deleteCompany(@Param('id') id: string) {
    const path = '/companies/' + encodeURIComponent(id);
    await firstValueFrom(this.httpService.delete<unknown>(path));
  }

  @Get(':id/offers')
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY, Role.ADMIN)
  async getOffers(@Param('id') id: string, @Query() query: object) {
    const path = '/company/' + encodeURIComponent(id) + '/offers';
    const response = await firstValueFrom(
      this.httpService.get<unknown>(path, {
        params: query,
      }),
    );
    return response.data;
  }

  @Get(':id/applications')
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY, Role.ADMIN)
  async getApplications(@Param('id') id: string, @Query() query: object) {
    const path = '/company/' + encodeURIComponent(id) + '/applications';
    const response = await firstValueFrom(
      this.httpService.get<unknown>(path, {
        params: query,
      }),
    );
    return response.data;
  }

  @Post(':id/upload-image')
  @HttpCode(200)
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async uploadImage(@Param('id') id: string, @Req() request: Request) {
    const response = await firstValueFrom(
      this.httpService.post<unknown>(
        '/companies/' + encodeURIComponent(id) + '/upload-image',
        request,
        { headers: { 'Content-Type': request.headers['content-type'] } },
      ),
    );
    return response.data;
  }

  @Get(':id/upload-image/:filename')
  async getImage(@Param('id') id: string, @Param('filename') filename: string) {
    const response = await firstValueFrom(
      this.httpService.get<Buffer>(
        '/companies/' +
          encodeURIComponent(id) +
          '/upload-image/' +
          encodeURIComponent(filename),
        { responseType: 'arraybuffer' },
      ),
    );
    return new StreamableFile(response.data, {
      type: response.headers['content-type'] as string,
    });
  }

  @Delete(':id/upload-image/:filename')
  @HttpCode(204)
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async deleteImage(
    @Param('id') id: string,
    @Param('filename') filename: string,
  ) {
    const path =
      '/companies/' +
      encodeURIComponent(id) +
      '/upload-image/' +
      encodeURIComponent(filename);
    await firstValueFrom(this.httpService.delete<unknown>(path));
  }
}
