import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthNestGuard } from '../auth/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { Inject, NotFoundException } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom } from "rxjs";

@Controller('chat')
@UseGuards(AuthNestGuard)
export class ChatController {
    constructor(@Inject("USER_SERVICE") private readonly userClient: ClientProxy){}
    private async getUser(authId: string){
        const user = await firstValueFrom(this.userClient.send({cmd: "profile"}, authId));
        if (!user?.id)
            throw new NotFoundException("the profile not found");
        return user.id;
    }

    @Get('conversations')
    async conversatios(@Req() req) {
        const userId = await this.getUser(req.user.id);
        const response = await fetch(`http://ms-chat:8080/conversations/${userId}`);
        if (!response.ok) {
            throw new BadGatewayException('Chat service unavaliable');
        }
        return response.json();
    }

    @Get('messages/:otherUserId')
    async messages(@Req() req, @Param('otherUserId') otherUserId, @Query() query) {
        const params = new URLSearchParams(query).toString();
        const userId = await this.getUser(req.user.id);
        const url = `http://ms-chat:8080/messages/${userId}/${otherUserId}${params ? `?${params}` : ''}`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new BadGatewayException('Could not load messages');
        }
        return response.json();
    }

    @Post('upload')
    @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
    )
    async upload(@UploadedFile() file) {
        if (!file) {
            throw new BadRequestException('File is Required');
        }

        const form = new FormData();
        form.append(
            'file',
            new Blob([new Uint8Array(file.buffer)], { type: file.mimetype }),
            file.originalname,
        );

        const response = await fetch('http://ms-chat:8080/api/messages/upload', {
            method: 'POST',
            body: form,
        });

        if (!response.ok) {
            throw new BadGatewayException('Could not upload file');
        }
        return response.json();
    }

    @Get('files/:fileName')
    async file(@Param('fileName') fileName, @Res() res) {
        const response = await fetch(
            `http://ms-chat:8080/api/messages/files/${fileName}`,
        );
        if (!response.ok) {
            throw new BadGatewayException('Could not load file');
        }

        res.setHeader(
            'Content-Type',
            response.headers.get('content-type') ?? 'application/octet-stream',
        );
        res.send(Buffer.from(await response.arrayBuffer()));
    }

}