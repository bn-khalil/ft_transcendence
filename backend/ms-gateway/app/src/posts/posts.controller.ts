import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Inject,
  Param,
  Patch,
  ParseUUIDPipe,
  PayloadTooLargeException,
  Post,
  Req,
  UseGuards,
  ValidationPipe,
  HttpCode,
  Query
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ClientProxy } from '@nestjs/microservices';
import { isAxiosError } from 'axios';
import type { AxiosResponse } from 'axios';
import type { Request } from 'express';
import { firstValueFrom, Observable } from 'rxjs';
import { AuthNestGuard } from '../auth/auth.guard';
import { RolesGuard } from '../authorization/roles.guard';
import { Roles } from '../authorization/roles.decorator';
import { Role } from '../authorization/role.enum';
import { CreatePostDto } from './create-post.dto';
import { UpdatePostDto } from './update-post.dto';
import { CreateCommentDto } from './create-comment.dto';
import { MAX_UPLOAD_REQUEST_BYTES, UploadRequestStream } from './upload-request.stream';

const FEED_URL = 'http://ms-feed-posts:3000/posts';
const CHAT_FRIENDS_URL = 'http://ms-chat:8080/api/friends';
const CHAT_NOTIFICATIONS_URL = 'http://ms-chat:8080/api/notifications';
const COMPANY_URL = 'http://company-jobs-service:9001/api/v1';

@UseGuards(AuthNestGuard, RolesGuard)
@Roles(Role.USER, Role.COMPANY)
@Controller('posts')
export class PostsController {
  constructor(
    private readonly httpService: HttpService,
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
  ) { }

  private async getUserProfileId(authId: string): Promise<string | null> {
    try {
      const user = await firstValueFrom(this.userClient.send<{ id: string }>({ cmd: 'profile' }, authId));
      return user?.id ?? null;
    } catch {
      return null;
    }
  }

  private async getAuthIdFromProfileId(profileId: string): Promise<string | null> {
    try {
      const user = await firstValueFrom(this.userClient.send<{ authId: string }>({ cmd: 'profile_id' }, profileId));
      return user?.authId ?? null;
    } catch {
      return null;
    }
  }

  private async getActorProfile(authId: string, role: string): Promise<{ id: string; name: string } | null> {
    try {
      if (role === 'COMPANY') {
        const res = await firstValueFrom(
          this.httpService.get<{ id: string; name?: string }>(`${COMPANY_URL}/companies/owner/${authId}`),
        );
        if (!res.data?.id) return null;
        return { id: res.data.id, name: res.data.name || 'Company' };
      }
      const user = await firstValueFrom(
        this.userClient.send<{ id: string; firstname?: string; lastname?: string }>({ cmd: 'profile' }, authId),
      );
      if (!user?.id) return null;
      const name = [user.firstname, user.lastname].filter(Boolean).join(' ') || 'Someone';
      return { id: user.id, name };
    } catch {
      return null;
    }
  }

  private sendNotification(recipientId: string, actorId: string, type: string, message: string, link: string): void {
    firstValueFrom(
      this.httpService.post(CHAT_NOTIFICATIONS_URL, { recipientId, actorId, type, message, link }),
    ).catch(() => { /* notification failure is non-critical */ });
  }

  @Get()
  async getPosts(@Query() query: Record<string, string>, @Req() req) {
    const params = { ...query };

    if (query.tab === 'friends' || !query.tab || query.tab === 'all') {
      try {
        const userId = await this.getUserProfileId(req.user.id);
        if (!userId) {
          params.friendIds = '';
        } else {
          const res = await firstValueFrom(
            this.httpService.get<string[]>(`${CHAT_FRIENDS_URL}/${userId}/users`),
          );
          const friendProfileIds: string[] = res.data ?? [];
          const friendAuthIds = (
            await Promise.all(friendProfileIds.map(pid => this.getAuthIdFromProfileId(pid)))
          ).filter((id): id is string => id !== null);
          params.friendIds = friendAuthIds.join(',');
        }
      } catch {
        params.friendIds = '';
      }
    }

    return this.forward(
      this.httpService.get(FEED_URL, {
        params,
        headers: { 'X-User-Id': req.user.id },
      }),
    );
  }


  @Post()
  createPost(
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    body: CreatePostDto,
    @Req() req,
  ) {
    return this.forward(
      this.httpService.post(FEED_URL, body, {
        headers: { 'X-User-Id': req.user.id, 'X-User-Role': req.user.role },
      }),
    );
  }

  @Get(':id')
  getPostById(@Param('id', ParseUUIDPipe) id: string, @Req() req) {
    return this.forward(
      this.httpService.get(`${FEED_URL}/${id}`, {
        headers: { 'X-User-Id': req.user.id },
      }),
    );
  }

  @HttpCode(204)
  @Delete(':id')
  deletePostById(
    @Param('id', ParseUUIDPipe) id: string, @Req() req,
  ) {
    return this.forward(
      this.httpService.delete
        (
          `${FEED_URL}/${id}`,
          { headers: { 'X-User-Id': req.user.id } }
        )
    )
  }

  @Patch(':id')
  updatePostById(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    body: UpdatePostDto,
    @Req() req,
  ) {
    const extraFields = Object.keys(req.body).filter(
      key => key !== 'content',
    );
    if (extraFields.length) {
      throw new BadRequestException(
        extraFields.map(key => `property ${key} should not exist`),
      );
    }
    return this.forward(
      this.httpService.patch(`${FEED_URL}/${id}`, body, {
        headers: { 'X-User-Id': req.user.id },
      }),
    );
  }

  @Post(':id/like')
  async toggleLike(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req,
  ) {
    const result = await this.forward<{ liked: boolean; postAuthorId: string; postAuthorRole: string | null }>(
      this.httpService.post(`${FEED_URL}/${id}/like`, {}, {
        headers: { 'X-User-Id': req.user.id },
      }),
    );

    if (result.liked && result.postAuthorId && result.postAuthorId !== req.user.id) {
      const postLink = result.postAuthorRole === 'COMPANY' ? `/company/posts/${id}` : `/posts/${id}`;
      Promise.all([
        this.getActorProfile(req.user.id, req.user.role),
        this.getUserProfileId(result.postAuthorId),
      ]).then(([actor, recipientProfileId]) => {
        if (!actor || !recipientProfileId) return;
        this.sendNotification(
          recipientProfileId,
          actor.id,
          'LIKE_POST',
          `${actor.name} liked your post`,
          postLink,
        );
      });
    }

    return result;
  }

  @Post(':id/comments')
  async createComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    body: CreateCommentDto,
    @Req() req,
  ) {
    const result = await this.forward<{ postAuthorId: string; postAuthorRole: string | null; parentCommentAuthorId: string | null }>(
      this.httpService.post(`${FEED_URL}/${id}/comments`, body, {
        headers: { 'X-User-Id': req.user.id, 'X-User-Role': req.user.role },
      }),
    );

    const postLink = result.postAuthorRole === 'COMPANY' ? `/company/posts/${id}` : `/posts/${id}`;

    if (result.postAuthorId && result.postAuthorId !== req.user.id) {
      Promise.all([
        this.getActorProfile(req.user.id, req.user.role),
        this.getUserProfileId(result.postAuthorId),
      ]).then(([actor, recipientProfileId]) => {
        if (!actor || !recipientProfileId) return;
        this.sendNotification(
          recipientProfileId,
          actor.id,
          'COMMENT_POST',
          `${actor.name} commented on your post`,
          postLink,
        );
      });
    }

    if (result.parentCommentAuthorId && result.parentCommentAuthorId !== req.user.id && result.parentCommentAuthorId !== result.postAuthorId) {
      Promise.all([
        this.getActorProfile(req.user.id, req.user.role),
        this.getUserProfileId(result.parentCommentAuthorId),
      ]).then(([actor, recipientProfileId]) => {
        if (!actor || !recipientProfileId) return;
        this.sendNotification(
          recipientProfileId,
          actor.id,
          'REPLY_COMMENT',
          `${actor.name} replied to your comment`,
          postLink,
        );
      });
    }

    return result;
  }

  @Get(':id/comments')
  getComments(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: Record<string, string>,
  ) {
    return this.forward(
      this.httpService.get(`${FEED_URL}/${id}/comments`, { params: query }),
    );
  }

  @Patch(':id/comments/:commentId')
  updateComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    body: CreateCommentDto,
    @Req() req,
  ) {
    return this.forward(
      this.httpService.patch(`${FEED_URL}/${id}/comments/${commentId}`, body, {
        headers: { 'X-User-Id': req.user.id },
      }),
    );
  }

  @HttpCode(204)
  @Delete(':id/comments/:commentId')
  deleteComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @Req() req,
  ) {
    return this.forward(
      this.httpService.delete(`${FEED_URL}/${id}/comments/${commentId}`, {
        headers: { 'X-User-Id': req.user.id },
      }),
    );
  }

  @Get(':id/attachments')
  listAttachments(@Param('id', ParseUUIDPipe) id: string) {
    return this.forward(
      this.httpService.get(`${FEED_URL}/${id}/attachments`),
    );
  }

  @Post(':id/attachments')
  async uploadAttachments(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request & { user: { id: string } },
  ) {
    const contentType = req.headers['content-type'];
    if (!contentType || !/^multipart\/form-data\s*;/i.test(contentType)) {
      throw new BadRequestException('Use multipart/form-data with the files field');
    }
    if (Number(req.headers['content-length']) > MAX_UPLOAD_REQUEST_BYTES) {
      throw new PayloadTooLargeException('Upload request exceeds the size limit');
    }

    const upload = new UploadRequestStream();
    let streamError: Error | undefined;
    upload.on('error', error => { streamError = error; });
    const onAborted = () => upload.destroy(new BadRequestException('Upload interrupted'));
    const onError = (error: Error) => upload.destroy(error);
    req.once('aborted', onAborted);
    req.once('error', onError);

    const response = this.forward(this.httpService.post(`${FEED_URL}/${id}/attachments`, upload, {
      headers: { 'Content-Type': contentType, 'X-User-Id': req.user.id },
      timeout: 120000,
      maxRedirects: 0,
    }));
    req.pipe(upload);
    try {
      return await response;
    } catch (error) {
      throw streamError ?? error;
    } finally {
      req.removeListener('aborted', onAborted);
      req.removeListener('error', onError);
      req.unpipe(upload);
      upload.destroy();
      if (!req.readableEnded && !req.destroyed) req.resume();
    }
  }

  private async forward<T = unknown>(request: Observable<AxiosResponse<T>>): Promise<T> {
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
