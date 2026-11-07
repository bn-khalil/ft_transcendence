import {
  Get,
  Controller,
  Headers,
  Param,
  ParseUUIDPipe,
  UnauthorizedException,
  Delete,
  Patch,
  HttpCode
} from '@nestjs/common';
import { isUUID } from 'class-validator';
import { PostsService } from './posts.service';
import { Post, Body } from '@nestjs/common';
import { CreatePostDto, UpdatePostDto } from './posts.dto';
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
      throw new UnauthorizedException('author identity is required');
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
  
  @HttpCode(204)
  @Delete(':id')
  deletePostById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Headers('x-user-id') authorId: string) 
  {
    if (!isUUID(authorId))
        throw new UnauthorizedException('author identity is required')
    return this.postsService.deletePostById(id, authorId);
  }

  @Patch(':id')
  updatePostById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updatePostDto: UpdatePostDto,
    @Headers('x-user-id') authorId: string,
  ): Promise<PostEntity> {
    if (!isUUID(authorId)) {
      throw new UnauthorizedException('author identity is required');
    }
    return this.postsService.updatePostById(id, updatePostDto, authorId);
  }
}
