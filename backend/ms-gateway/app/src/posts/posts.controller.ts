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

  private async getCompanyProfileId(authId: string): Promise<string | null> {
    try {
      const res = await firstValueFrom(
        this.httpService.get(`${COMPANY_URL}/companies/owner/${authId}`),
      );
      return res.data?.id ?? null;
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

  @Get()
  async getPosts(@Query() query: Record<string, string>, @Req() req) {
    const params = { ...query };
    delete params.blockedIds;

    const userId = await this.getUserProfileId(req.user.id);

    if (query.tab === 'friends' || !query.tab || query.tab === 'all') {
      try {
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

    if (userId) {
      try {
        const res = await firstValueFrom(
          this.httpService.get<string[]>(`${CHAT_FRIENDS_URL}/${userId}/blocked`),
        );
        const blockedProfileIds: string[] = res.data ?? [];
        const blockedAuthIds = (
          await Promise.all(blockedProfileIds.map(pid => this.getAuthIdFromProfileId(pid)))
        ).filter((id): id is string => id !== null);
        if (blockedAuthIds.length) params.blockedIds = blockedAuthIds.join(',');
      } catch {}
    }

    return this.forward(
      this.httpService.get(FEED_URL, {
        params,
        headers: { 'X-User-Id': req.user.id },
      }),
    );
  }


  @Post()
  async createPost(
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    body: CreatePostDto,
    @Req() req,
  ) {
    const post = await this.forward<{ id: string; authorRole?: string | null; isDraft?: boolean }>(
      this.httpService.post(FEED_URL, body, {
        headers: { 'X-User-Id': req.user.id, 'X-User-Role': req.user.role },
      }),
    );
    // Media-only posts are drafts until their first attachment is uploaded.
    // Notify friends when the post actually becomes visible, not on draft creation.
    if (!post.isDraft) {
      this.notifyFriendsNewPost(req.user.id, post).catch(() => {});
    }
    return post;
  }

  private async getActorName(authorAuthId: string, role: string | null): Promise<string> {
    try {
      if (role === 'COMPANY') {
        const res = await firstValueFrom(
          this.httpService.get(`${COMPANY_URL}/companies/owner/${authorAuthId}`),
        );
        return res.data?.name || 'A company';
      }
      const user = await firstValueFrom(
        this.userClient.send<{ firstname?: string; lastname?: string; username?: string }>({ cmd: 'profile' }, authorAuthId),
      );
      const name = [user?.firstname, user?.lastname].filter(Boolean).join(' ') || user?.username;
      return name || 'Someone';
    } catch {
      return 'Someone';
    }
  }

  private async notifyFriendsNewPost(
    authorAuthId: string,
    post: { id: string; authorRole?: string | null },
  ): Promise<void> {
    try {
      const actorId = post.authorRole === 'COMPANY'
        ? await this.getCompanyProfileId(authorAuthId)
        : await this.getUserProfileId(authorAuthId);
      if (!actorId) return;

      const friendsRes = await firstValueFrom(
        this.httpService.get<string[]>(`${CHAT_FRIENDS_URL}/${actorId}/users`),
      );
      const friendIds: string[] = friendsRes.data ?? [];
      if (!friendIds.length) return;

      const link = `/posts/${post.id}`;
      const actorName = await this.getActorName(authorAuthId, post.authorRole ?? null);

      await Promise.all(
        friendIds.map(recipientId =>
          firstValueFrom(
            this.httpService.post(CHAT_NOTIFICATIONS_URL, {
              recipientId,
              actorId,
              type: 'NEW_POST',
              message: `${actorName} shared a new post`,
              link,
            }),
          ).catch(() => {}),
        ),
      );
    } catch {}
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
  @Delete('my-data')
  deleteMyData(@Req() req) {
    return this.forward(
      this.httpService.delete(`${FEED_URL}/by-author`, {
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
  toggleLike(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req,
  ) {
    return this.forward(
      this.httpService.post(`${FEED_URL}/${id}/like`, {}, {
        headers: { 'X-User-Id': req.user.id },
      }),
    );
  }

  @Post(':id/comments')
  createComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    body: CreateCommentDto,
    @Req() req,
  ) {
    return this.forward(
      this.httpService.post(`${FEED_URL}/${id}/comments`, body, {
        headers: { 'X-User-Id': req.user.id, 'X-User-Role': req.user.role },
      }),
    );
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
    @Req() req: Request & { user: { id: string; role?: string } },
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

    const response = this.forwardResponse(this.httpService.post(`${FEED_URL}/${id}/attachments`, upload, {
      headers: { 'Content-Type': contentType, 'X-User-Id': req.user.id },
      timeout: 120000,
      maxRedirects: 0,
    }));
    req.pipe(upload);
    try {
      const result = await response;
      // The feed service promotes a textless post to published when its first
      // attachment lands. Notify friends only for that transition, so a draft
      // never produces a notification for a hidden or deleted post.
      if (result.headers['x-post-published'] === 'true') {
        this.notifyFriendsNewPost(req.user.id, {
          id,
          authorRole: req.user.role ?? null,
        }).catch(() => {});
      }
      return result.data;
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

  private async forwardResponse<T = unknown>(
    request: Observable<AxiosResponse<T>>,
  ): Promise<AxiosResponse<T>> {
    try {
      return await firstValueFrom(request);
    } catch (error) {
      if (isAxiosError(error) && error.response) {
        throw new HttpException(error.response.data, error.response.status);
      }
      throw new BadGatewayException('Feed service unavailable');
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
