import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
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
import { HttpService } from '@nestjs/axios';


@Controller('chat')
@UseGuards(AuthNestGuard)
export class ChatController {
    constructor(@Inject("USER_SERVICE") private readonly userClient: ClientProxy,
    private readonly httpService: HttpService
){}
    private async getUser(authId: string){
        const user = await firstValueFrom(this.userClient.send({cmd: "profile"}, authId));
        if (!user?.id)
            throw new NotFoundException("the profile not found");
        return user.id;
    }

    @Get('conversations')
    async conversations(@Req() req) {
        const userId = await this.getUser(req.user.id);
        const response = await firstValueFrom(this.httpService.get(`http://ms-chat:8080/conversations/${userId}`));
        return response.data;
    }
    @Get('pending')
    async pending(@Req() req){
        const userId = await this.getUser(req.user.id);
        const response = await firstValueFrom(this.httpService.get(`http://ms-chat:8080/pending/${userId}`));
        return response.data;
    }

    @Get('messages/:otherUserId')
    async messages(@Req() req, @Param('otherUserId') otherUserId: string, @Query() query) {
        const userId = await this.getUser(req.user.id);
        
        const response = await firstValueFrom(this.httpService.get(`http://ms-chat:8080/messages/${userId}/${otherUserId}`,
            {params: query}
        ));
        return response.data;
    }

    @Post('upload/:receiverId')
    @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
    )
    async upload(@UploadedFile() file, @Req() req, @Param('receiverId', ParseUUIDPipe) receiverId: string) {
        if (!file) {
            throw new BadRequestException('File is Required');
        }
        const userId = await this.getUser(req.user.id);
        const receiver = await firstValueFrom(this.userClient.send({cmd: 'profile_id'}, receiverId));
        if (!receiver?.id){
            throw new NotFoundException('Recipient not found');
        }
        const form = new FormData();
        form.append(
            'file',
            new Blob([new Uint8Array(file.buffer)], { type: file.mimetype }),
            file.originalname,
        );

        const response = await firstValueFrom(this.httpService.post(`http://ms-chat:8080/api/messages/upload/${receiverId}`,
            form, {headers:{'X-Chat-User-Id': userId}}
        ));
        return response.data;
    }

    @Get('files/:fileName')
    async file(@Req() req, @Param('fileName') fileName: string, @Res() res) {
        const userId = await this.getUser(req.user.id);
        const response = await firstValueFrom(this.httpService.get(
            `http://ms-chat:8080/api/messages/files/${encodeURIComponent(fileName)}`,
            {
                responseType: 'arraybuffer',
                headers: {'X-Chat-User-Id': userId},
                validateStatus: () => true
            }
        ));
        if (response.status !== 200)
        {
           return  res.status(response.status).send(response.data);
        }
        res.setHeader(
            'Content-Type',
            response.headers['content-type'] || 'application/octet-stream',
        );
        res.send(Buffer.from(response.data));
    }
    @Delete('/messages')
    async deleteMessage(@Req() req, @Body() body){
        const userId = await this.getUser(req.user.id);
        const response = await firstValueFrom(this.httpService.delete(`http://ms-chat:8080/messages/${body.messageId}`, {
            params: {userId}
        }));
        return response.data;
    }
    @Get('presence/:userId')
    async presence(@Param("userId") userId: string){
        const response = await firstValueFrom(this.httpService.get(`http://ms-chat:8080/presence/${encodeURIComponent(userId)}`));
        return response.data;
    }
}