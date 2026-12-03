import {
  BadRequestException,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  UnauthorizedException,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { isUUID } from 'class-validator';
import type {} from 'multer';
import { AttachmentsService } from './attachments.service';
import { AttachmentCleanupInterceptor } from './attachment-cleanup.interceptor';
import * as limits from './attachments.constants';
import { UploadStorage } from './upload.storage';

@Controller('posts/:postId/attachments')
export class AttachmentsController {
  constructor(private readonly attachmentsService: AttachmentsService) {}

  @Post()
  @HttpCode(201)
  @UseInterceptors(AttachmentCleanupInterceptor, FilesInterceptor('files', limits.MAX_FILES_PER_POST, {
    storage: new UploadStorage(),
    limits: { fileSize: limits.MAX_VIDEO_BYTES, fields: 0 },
  }))
  async uploadFiles(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Headers('x-user-id') authorId: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Res({ passthrough: true }) res: Response,
  ) {
    if (!isUUID(authorId)) {
      throw new UnauthorizedException('author identity is required');
    }
    if (!files?.length) {
      throw new BadRequestException('Provide at least one file');
    }
    const result = await this.attachmentsService.uploadFiles(postId, authorId, files);
    res.setHeader('X-Post-Published', result.published ? 'true' : 'false');
    return result.attachments;
  }

  @Get()
  async listAttachments(
    @Param('postId', ParseUUIDPipe) postId: string,
  ) {
    return this.attachmentsService.getAttachmentsByPostId(postId);
  }

}
