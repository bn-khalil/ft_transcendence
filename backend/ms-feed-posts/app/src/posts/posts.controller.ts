import {
  Get,
  Controller,
  Headers,
  Param,
  ParseUUIDPipe,
  UnauthorizedException,
  Delete,
  Patch,
  HttpCode,
  Query
} from '@nestjs/common';
import { isUUID } from 'class-validator';
import { PostsService } from './posts.service';
import { Post, Body } from '@nestjs/common';
import { CreatePostDto, UpdatePostDto } from './posts.dto';
import { PostResponse, FeedPage } from './posts.response';
import { ListPostsQueryDto } from './posts.dto';



@Controller('posts')
export class postsController {
  constructor(private readonly postsService: PostsService) { }

  @Get()
  getPosts(
    @Query() query: ListPostsQueryDto,
    @Headers('x-user-id') viewerId: string,
  ): Promise<FeedPage> {
    const friendIds = query.friendIds
      ? query.friendIds.split(',').filter(id => isUUID(id))
      : undefined;

    const blockedIds = query.blockedIds
      ? query.blockedIds.split(',').filter(id => isUUID(id))
      : undefined;

    return this.postsService.getPosts({
      limit: query.limit ?? 20,
      cursor: query.cursor,
      authorId: query.authorId,
      viewerId: isUUID(viewerId) ? viewerId : undefined,
      tab: query.tab ?? 'all',
      friendIds,
      blockedIds,
    });
  }

  @Post()
  createPost(
    @Body() createPostDto: CreatePostDto,
    @Headers('x-user-id') authorId: string,
    @Headers('x-user-role') authorRole: string,
  ): Promise<PostResponse> {
    if (!isUUID(authorId)) {
      throw new UnauthorizedException('author identity is required');
    }
    const validRoles = ['USER', 'COMPANY'];
    const sanitizedRole = validRoles.includes(authorRole) ? authorRole : null;
    return this.postsService.createPost(
      createPostDto.content ?? '',
      authorId,
      sanitizedRole,
    );
  }

  @Get(':id')
  getPostById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Headers('x-user-id') viewerId: string,
  ): Promise<PostResponse> {
    return this.postsService.getPostById(id, viewerId);
  }

  @HttpCode(204)
  @Delete('by-author')
  purgeUserContent(@Headers('x-user-id') authorId: string) {
    if (!isUUID(authorId))
      throw new UnauthorizedException('author identity is required');
    return this.postsService.purgeUserContent(authorId);
  }

  @HttpCode(204)
  @Delete(':id')
  deletePostById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Headers('x-user-id') authorId: string) {
    if (!isUUID(authorId))
      throw new UnauthorizedException('author identity is required')
    return this.postsService.deletePostById(id, authorId);
  }

  @Patch(':id')
  updatePostById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updatePostDto: UpdatePostDto,
    @Headers('x-user-id') authorId: string,
  ): Promise<PostResponse> {
    if (!isUUID(authorId)) {
      throw new UnauthorizedException('author identity is required');
    }
    return this.postsService.updatePostById(id, updatePostDto, authorId);
  }
}
