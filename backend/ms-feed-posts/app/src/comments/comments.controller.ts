import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, Headers, Query,
  ParseUUIDPipe, UnauthorizedException, BadRequestException,
} from '@nestjs/common';

import { isUUID } from 'class-validator';
import { CommentsService } from './comments.service';
import { CreateCommentDto, UpdateCommentDto } from './comments.dto';
import { CommentResponse, CommentPage } from './comments.response';

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post('posts/:postId/comments')
  async createComment(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Headers('x-user-id') userId: string,
    @Headers('x-user-role') userRole: string,
    @Body() createCommentDto: CreateCommentDto,
  ): Promise<CommentResponse> {
    if (!userId || !isUUID(userId)) throw new UnauthorizedException();
    return this.commentsService.createComment(postId, userId, createCommentDto.content, userRole || null, createCommentDto.parentId);
  }

  @Get('posts/:postId/comments')
  async getComments(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Query('limit') limitParam?: string,
    @Query('cursor') cursor?: string,
    @Query('parentId') parentId?: string,
  ): Promise<CommentPage> {
    const limit = limitParam ? parseInt(limitParam, 10) : 20;
    if (isNaN(limit) || limit < 1 || limit > 50)
      throw new BadRequestException('limit must be between 1 and 50');
    const resolvedParentId = parentId && isUUID(parentId) ? parentId : null;
    return this.commentsService.getComments(postId, limit, cursor, resolvedParentId);
  }

  @Patch('posts/:postId/comments/:commentId')
  async updateComment(
    @Param('postId', ParseUUIDPipe) _postId: string,
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @Headers('x-user-id') userId: string,
    @Body() updateCommentDto: UpdateCommentDto,
  ): Promise<CommentResponse> {
    if (!userId || !isUUID(userId)) throw new UnauthorizedException();
    if (!updateCommentDto.content)
      throw new BadRequestException('No fields to update');
    return this.commentsService.updateComment(commentId, userId, updateCommentDto.content);
  }

  @Delete('posts/:postId/comments/:commentId')
  async deleteComment(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @Headers('x-user-id') userId: string,
  ): Promise<void> {
    if (!userId || !isUUID(userId)) throw new UnauthorizedException();
    return this.commentsService.deleteComment(commentId, userId, postId);
  }
}
