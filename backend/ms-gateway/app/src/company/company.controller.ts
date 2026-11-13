import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpException,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  BadGatewayException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { FileInterceptor } from '@nestjs/platform-express';
import { isAxiosError } from 'axios';
import type { Request } from 'express';
import { AuthNestGuard } from '../auth/auth.guard';
import { RolesGuard } from '../authorization/roles.guard';
import { Roles } from '../authorization/roles.decorator';
import { Role } from '../authorization/role.enum';

interface CompanyRequest extends Request {
  user: { id: string };
}

@Controller('company')
@Roles(Role.COMPANY)
export class CompanyController {
  private api: HttpService['axiosRef'];

  constructor(http: HttpService) {
    this.api = http.axiosRef;
    // Preserve the backend's error status and message.
    this.api.interceptors.response.use(undefined, function (error: unknown) {
      if (!isAxiosError<string | Record<string, unknown>>(error)) throw error;
      if (!error.response)
        throw new BadGatewayException('Company service is unavailable');
      let message = error.response.data;
      if (Buffer.isBuffer(message)) message = message.toString('utf8');
      throw new HttpException(message, error.response.status);
    });
  }

  @Get('profile')
  @UseGuards(AuthNestGuard, RolesGuard)
  async getProfile(@Req() request: CompanyRequest) {
    const response = await this.api.get<unknown>(
      '/companies/owner/' + request.user.id,
    );
    return response.data;
  }

  @Post('init')
  @HttpCode(200)
  @UseGuards(AuthNestGuard, RolesGuard)
  async initializeProfile(@Req() request: CompanyRequest) {
    const response = await this.api.post<unknown>('/companies/init', {
      authId: request.user.id,
    });
    return response.data;
  }

  @Get()
  async getCompanies(@Query() query: object) {
    const response = await this.api.get<unknown>('/companies', {
      params: query,
    });
    return response.data;
  }

  @Get('byOwner/:authId')
  async getCompanyByOwner(@Param('authId') authId: string) {
    const response = await this.api.get<unknown>('/companies/owner/' + authId);
    return response.data;
  }

  @Get(':id')
  async getCompany(@Param('id', ParseUUIDPipe) id: string) {
    const response = await this.api.get<unknown>('/companies/' + id);
    return response.data;
  }

  @Put(':id')
  @UseGuards(AuthNestGuard, RolesGuard)
  async updateProfile(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() company: unknown,
    @Req() request: CompanyRequest,
  ) {
    await this.checkOwner(id, request.user.id);
    const response = await this.api.put<unknown>('/companies/' + id, company);
    return response.data;
  }

  @Get(':id/offers')
  @UseGuards(AuthNestGuard, RolesGuard)
  async getOffers(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: object,
    @Req() request: CompanyRequest,
  ) {
    await this.checkOwner(id, request.user.id);
    const response = await this.api.get<unknown>('/company/' + id + '/offers', {
      params: query,
    });
    return response.data;
  }

  @Get(':id/applications')
  @UseGuards(AuthNestGuard, RolesGuard)
  async getApplications(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: object,
    @Req() request: CompanyRequest,
  ) {
    await this.checkOwner(id, request.user.id);
    const response = await this.api.get<unknown>(
      '/company/' + id + '/applications',
      { params: query },
    );
    return response.data;
  }

  @Post(':id/upload-image')
  @HttpCode(200)
  @UseGuards(AuthNestGuard, RolesGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() request: CompanyRequest,
  ) {
    await this.checkOwner(id, request.user.id);
    const form = new FormData();
    if (file) {
      const image = new Blob([Uint8Array.from(file.buffer)], {
        type: file.mimetype,
      });
      form.append('file', image, file.originalname);
    }
    const response = await this.api.post<unknown>(
      '/companies/' + id + '/upload-image',
      form,
    );
    return response.data;
  }

  @Get(':id/upload-image/:filename')
  async getImage(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('filename') filename: string,
  ) {
    const response = await this.api.get<Buffer>(
      '/companies/' + id + '/upload-image/' + encodeURIComponent(filename),
      { responseType: 'arraybuffer' },
    );
    return new StreamableFile(response.data, {
      type: response.headers['content-type'] as string,
    });
  }

  private async checkOwner(id: string, ownerId: string) {
    const response = await this.api.get<{ ownerId: string }>(
      '/companies/' + id,
    );
    if (response.data.ownerId !== ownerId) {
      throw new ForbiddenException('This company belongs to another user');
    }
  }
}
