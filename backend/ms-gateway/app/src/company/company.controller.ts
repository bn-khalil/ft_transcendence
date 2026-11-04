import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  GatewayTimeoutException,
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
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { FileInterceptor } from '@nestjs/platform-express';
import { isAxiosError } from 'axios';
import type { AxiosResponse } from 'axios';
import { firstValueFrom } from 'rxjs';
import type { Observable } from 'rxjs';
import { AuthNestGuard } from '../auth/auth.guard';
import { Role } from '../authorization/role.enum';
import { Roles } from '../authorization/roles.decorator';
import { RolesGuard } from '../authorization/roles.guard';

const COMPANY_API_URL = 'http://company-jobs-service:9001/api/v1/companies';
const IMAGE_FILENAME =
  /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(png|jpg)$/;

@Controller('company')
export class CompanyController {
  constructor(private readonly httpService: HttpService) {}

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  @Get('profile')
  async getProfile(@Req() req) {
    const id = req.user.id;
    const response = await this.companyRequest(
      this.httpService.get(`${COMPANY_API_URL}/owner/${id}`),
    );
    return this.companyWithGatewayImages(response.data, req);
  }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  @Post('init')
  @HttpCode(200)
  async initializeProfile(@Req() req) {
    const response = await this.companyRequest(
      this.httpService.post(`${COMPANY_API_URL}/init`, { authId: req.user.id }),
    );
    return this.companyWithGatewayImages(response.data, req);
  }

  @Get()
  async getCompanies(@Query() query, @Req() req) {
    const response = await this.companyRequest(
      this.httpService.get(COMPANY_API_URL, {
        params: query,
        paramsSerializer: { indexes: null },
      }),
    );
    return {
      ...response.data,
      content: response.data.content.map((company) =>
        this.companyWithGatewayImages(company, req),
      ),
    };
  }

  @Get(':id')
  async getCompany(@Param('id', ParseUUIDPipe) id: string, @Req() req) {
    const response = await this.companyRequest(
      this.httpService.get(`${COMPANY_API_URL}/${id}`),
    );
    return this.companyWithGatewayImages(response.data, req);
  }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  @Put(':id')
  async updateProfile(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() company,
    @Req() req,
  ) {
    await this.checkOwner(id, req.user.id);
    const response = await this.companyRequest(
      this.httpService.put(`${COMPANY_API_URL}/${id}`, company),
    );
    return this.companyWithGatewayImages(response.data, req);
  }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  @Get(':id/offers')
  async getCompanyOffers(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query,
    @Req() req,
  ) {
    await this.checkOwner(id, req.user.id);
    const response = await this.companyRequest(
      this.httpService.get(
        `http://company-jobs-service:9001/api/v1/company/${id}/offers`,
        {
          params: query,
          paramsSerializer: { indexes: null },
        },
      ),
    );
    return response.data;
  }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  @Get(':id/applications')
  async getCompanyApplications(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query,
    @Req() req,
  ) {
    await this.checkOwner(id, req.user.id);
    const response = await this.companyRequest(
      this.httpService.get(
        `http://company-jobs-service:9001/api/v1/company/${id}/applications`,
        {
          params: query,
          paramsSerializer: { indexes: null },
        },
      ),
    );
    return response.data;
  }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  @Post(':id/upload-image')
  @HttpCode(200)
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req,
  ) {
    if (!file) throw new BadRequestException('An image file is required');
    await this.checkOwner(id, req.user.id);

    const form = new FormData();
    form.append(
      'file',
      new Blob([Uint8Array.from(file.buffer)], { type: file.mimetype }),
      file.originalname,
    );
    const response = await this.companyRequest(
      this.httpService.post(`${COMPANY_API_URL}/${id}/upload-image`, form),
    );

    return {
      url: this.gatewayImageUrl(response.data.url, req),
    };
  }

  @Get(':id/upload-image/:filename')
  async getImage(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('filename') filename: string,
  ) {
    if (!IMAGE_FILENAME.test(filename)) {
      throw new BadRequestException('Invalid company image filename');
    }
    const response = await this.companyRequest(
      this.httpService.get(
        `${COMPANY_API_URL}/${id}/upload-image/${filename}`,
        {
          responseType: 'arraybuffer',
        },
      ),
    );
    return new StreamableFile(Buffer.from(response.data), {
      type: response.headers['content-type'] as string,
    });
  }

  private gatewayImageUrl(url: string, req) {
    const protocol = req.get('x-forwarded-proto') || req.protocol;
    const origin = `${protocol}://${req.get('host')}`;
    return url?.replace(
      /^(?:https?:\/\/[^/]+)?\/(?:api\/v1\/companies|company)\/([^/]+)\/upload-image\//,
      `${origin}/company/$1/upload-image/`,
    );
  }

  private companyWithGatewayImages(company, req) {
    return {
      ...company,
      logoUrl: this.gatewayImageUrl(company.logoUrl, req),
      photoUrls:
        company.photoUrls?.map((url) => this.gatewayImageUrl(url, req)) ??
        company.photoUrls,
    };
  }

  private async checkOwner(companyId: string, ownerId: string) {
    const response = await this.companyRequest(
      this.httpService.get(`${COMPANY_API_URL}/${companyId}`),
    );
    if (response.data.ownerId !== ownerId) {
      throw new ForbiddenException(
        'You can only change your own company profile',
      );
    }
  }

  private async companyRequest(request: Observable<AxiosResponse>) {
    try {
      return await firstValueFrom(request);
    } catch (error) {
      if (!isAxiosError(error)) throw error;
      if (error.response) {
        let body = error.response.data;
        if (Buffer.isBuffer(body)) {
          const text = body.toString('utf8');
          try {
            body = JSON.parse(text);
          } catch {
            body = text;
          }
        }
        throw new HttpException(body, error.response.status);
      }
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        throw new GatewayTimeoutException(
          'Company service did not respond in time',
        );
      }
      throw new BadGatewayException('Company service is unavailable');
    }
  }
}
