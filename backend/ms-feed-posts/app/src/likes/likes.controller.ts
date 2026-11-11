import { Controller, Post, Param, ParseUUIDPipe, Headers, UnauthorizedException } from '@nestjs/common';
import { LikesService } from './likes.service';
import { isUUID } from 'class-validator';

@Controller('posts/:postId/like')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post()
  async toggleLike(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Headers('x-user-id') userId: string,
  ): Promise<{ liked: boolean }> {
    if (!userId || !isUUID(userId)) throw new UnauthorizedException();
    const liked = await this.likesService.toggleLike(postId, userId);
    return { liked };
  }
}
