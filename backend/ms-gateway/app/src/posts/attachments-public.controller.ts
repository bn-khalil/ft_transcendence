import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Res,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { isAxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';

const FEED_URL = 'http://ms-feed-posts:3000/posts';

@Controller('posts')
export class AttachmentsPublicController {
  constructor(private readonly httpService: HttpService) {}

  @Get(':id/attachments/:attachmentId/download')
  async downloadAttachment(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('attachmentId', ParseUUIDPipe) attachmentId: string,
    @Res() res: any,
  ) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(
          `${FEED_URL}/${id}/attachments/${attachmentId}/download`,
          { responseType: 'stream' },
        ),
      );
      res.set(response.headers);
      response.data.pipe(res);
    } catch (error) {
      if (isAxiosError(error) && error.response) {
        res.status(error.response.status).json(error.response.data);
      } else {
        res.status(502).json({ message: 'Feed service unavailable' });
      }
    }
  }
}
