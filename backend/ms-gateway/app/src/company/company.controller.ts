import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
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
import { AuthNestGuard } from '../auth/auth.guard';
import { RolesGuard } from '../authorization/roles.guard';
import { Roles } from '../authorization/roles.decorator';
import { Role } from '../authorization/role.enum';
import type { Request } from 'express';

type CompanyRequest = Request & { user: { id: string; role: Role } };

@Controller('company')
export class CompanyController {
  private readonly api: HttpService['axiosRef'];

  constructor(http: HttpService) {
    this.api = http.axiosRef;
  }

  @Get('profile')
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async getProfile(@Req() req: CompanyRequest) {
    const { data } = await this.api.get<unknown>(
      `/companies/owner/${encodeURIComponent(req.user.id)}`,
    );
    return data;
  }

  @Post('init')
  @HttpCode(200)
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async initializeProfile(@Req() req: CompanyRequest) {
    const { data } = await this.api.post<unknown>('/companies/init', {
      authId: req.user.id,
    });
    return data;
  }

  @Get()
  async getCompanies(@Query() query: object) {
    const { data } = await this.api.get<unknown>('/companies', {
      params: query,
    });
    return data;
  }

  @Get('byOwner/:authId')
  async getCompanyByOwner(@Param('authId') authId: string) {
    const response = await this.api.get<unknown>('/companies/owner/' + authId);
    return response.data;
  }

  @Get(':id')
  async getCompany(@Param('id') id: string) {
    const { data } = await this.api.get<{ ownerId: string }>(
      `/companies/${encodeURIComponent(id)}`,
    );
    return data;
  }

  @Put(':id')
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async updateProfile(
    @Param('id') id: string,
    @Body() company: unknown,
    @Req() req: CompanyRequest,
  ) {
    await this.checkOwner(id, req.user);
    const { data } = await this.api.put<unknown>(
      `/companies/${encodeURIComponent(id)}`,
      company,
    );
    return data;
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async deleteCompany(@Param('id') id: string, @Req() req: CompanyRequest) {
    await this.checkOwner(id, req.user);
    this.api
      .delete('http://ms-feed-posts:3000/posts/by-author', {
        headers: { 'X-User-Id': req.user.id },
      })
      .catch(() => {});
    await this.api
      .delete(`http://ms-chat:8080/api/friends/${encodeURIComponent(id)}/all`)
      .catch(() => {});
    await this.api.delete(`/companies/${encodeURIComponent(id)}`);
  }

  @Get(':id/offers')
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async getOffers(
    @Param('id') id: string,
    @Query() query: object,
    @Req() req: CompanyRequest,
  ) {
    await this.checkOwner(id, req.user);
    const { data } = await this.api.get<unknown>(
      `/company/${encodeURIComponent(id)}/offers`,
      { params: query },
    );
    return data;
  }

  @Get(':id/applications')
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async getApplications(
    @Param('id') id: string,
    @Query() query: object,
    @Req() req: CompanyRequest,
  ) {
    await this.checkOwner(id, req.user);
    const { data } = await this.api.get<unknown>(
      `/company/${encodeURIComponent(id)}/applications`,
      { params: query },
    );
    return data;
  }

  @Post(':id/upload-image')
  @HttpCode(200)
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async uploadImage(@Param('id') id: string, @Req() req: CompanyRequest) {
    await this.checkOwner(id, req.user);
    const { data } = await this.api.post<unknown>(
      `/companies/${encodeURIComponent(id)}/upload-image`,
      req,
      { headers: { 'Content-Type': req.headers['content-type'] } },
    );
    return data;
  }

  @Get(':id/upload-image/:filename')
  async getImage(@Param('id') id: string, @Param('filename') filename: string) {
    const { data, headers } = await this.api.get<Buffer>(
      `/companies/${encodeURIComponent(id)}/upload-image/${encodeURIComponent(filename)}`,
      { responseType: 'arraybuffer' },
    );
    return new StreamableFile(data, {
      type: headers['content-type'] as string,
    });
  }

  @Delete(':id/upload-image/:filename')
  @HttpCode(204)
  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  async deleteImage(
    @Param('id') id: string,
    @Param('filename') filename: string,
    @Req() req: CompanyRequest,
  ) {
    await this.checkOwner(id, req.user);
    await this.api.delete(
      `/companies/${encodeURIComponent(id)}/upload-image/${encodeURIComponent(filename)}`,
    );
  }

  private async checkOwner(id: string, user: CompanyRequest['user']) {
    const company = await this.getCompany(id);
    if (company.ownerId !== user.id) {
      throw new ForbiddenException('This company belongs to another user');
    }
  }
}
