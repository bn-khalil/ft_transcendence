import {
  BadRequestException,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UnauthorizedException,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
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
  @UseInterceptors(AttachmentCleanupInterceptor, FilesInterceptor('files', undefined, {
    storage: new UploadStorage(),
    limits: { fileSize: limits.MAX_VIDEO_BYTES, fields: 0 },
  }))
  async uploadFiles(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Headers('x-user-id') authorId: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (!isUUID(authorId)) {
      throw new UnauthorizedException('author identity is required');
    }
    if (!files?.length) {
      throw new BadRequestException('Provide at least one file');
    }
    return this.attachmentsService.uploadFiles(postId, authorId, files);
  }

  @Get()
  async listAttachments(
    @Param('postId', ParseUUIDPipe) postId: string,
  ) {
    return this.attachmentsService.getAttachmentsByPostId(postId);
  }

}
