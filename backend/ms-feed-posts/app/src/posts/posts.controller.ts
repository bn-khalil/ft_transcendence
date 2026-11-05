import {
  Get,
  Controller,
  Headers,
  Param,
  ParseUUIDPipe,
  UnauthorizedException,
} from '@nestjs/common';
import { isUUID } from 'class-validator';
import { PostsService } from './posts.service';
import { Post, Body } from '@nestjs/common';
import { CreatePostDto } from './posts.dto';
import { PostEntity } from './posts.entity';

@Controller('posts')
export class postsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  getPosts(): Promise<PostEntity[]> {
    return this.postsService.getPosts();
  }

  @Post()
  createPost(
    @Body() createPostDto: CreatePostDto,
    @Headers('x-user-id') authorId: string,
  ): Promise<PostEntity> {
    if (!isUUID(authorId)) {
      throw new UnauthorizedException('Verified author identity is required');
    }
    return this.postsService.createPost(
      createPostDto.title,
      createPostDto.content,
      authorId,
    );
  }

  @Get(':id')
  getPostById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<PostEntity> {
    return this.postsService.getPostById(id);
  }
}
