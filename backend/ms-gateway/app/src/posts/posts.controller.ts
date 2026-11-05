import {
  BadGatewayException,
  Body,
  Controller,
  Get,
  HttpException,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { isAxiosError } from 'axios';
import type { AxiosResponse } from 'axios';
import { firstValueFrom, Observable } from 'rxjs';
import { AuthNestGuard } from '../auth/auth.guard';
import { RolesGuard } from '../authorization/roles.guard';
import { Roles } from '../authorization/roles.decorator';
import { Role } from '../authorization/role.enum';
import { CreatePostDto } from './create-post.dto';

const FEED_URL = 'http://ms-feed-posts:3000/posts';

@UseGuards(AuthNestGuard, RolesGuard)
@Roles(Role.USER, Role.COMPANY)
@Controller('posts')
export class PostsController {
  constructor(private readonly httpService: HttpService) {}

  @Get()
  getPosts() {
    return this.forward(this.httpService.get(FEED_URL));
  }

  @Post()
  createPost(
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    body: CreatePostDto,
    @Req() req,
  ) {
    return this.forward(
      this.httpService.post(FEED_URL, body, {
        headers: { 'X-User-Id': req.user.id },
      }),
    );
  }

  @Get(':id')
  getPostById(@Param('id', ParseUUIDPipe) id: string) {
    return this.forward(this.httpService.get(`${FEED_URL}/${id}`));
  }

  private async forward(request: Observable<AxiosResponse>) {
    try {
      return (await firstValueFrom(request)).data;
    } catch (error) {
      if (isAxiosError(error) && error.response) {
        throw new HttpException(error.response.data, error.response.status);
      }
      throw new BadGatewayException('Feed service unavailable');
    }
  }
}
