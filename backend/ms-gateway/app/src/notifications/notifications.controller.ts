import {
  Body,
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { ClientProxy } from '@nestjs/microservices';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from '../auth/auth.guard';
@Controller('notifications')
@UseGuards(AuthNestGuard)
export class NotificationsController{
    constructor(@Inject('USER_SERVICE')  private readonly userClient: ClientProxy,
        private readonly httpService: HttpService){}
    
    private async getUser(authId: string){
        const user = await firstValueFrom(this.userClient.send({cmd: 'profile'}, authId));
        if (!user?.id)
            throw new NotFoundException('Profile Not Found');
        return user.id;
    }

    @Get()
    async list(@Req() req){
        const userId = await this.getUser(req.user.id);
        const response = await firstValueFrom(this.httpService.get(`http://ms-chat:8080/api/notifications`,
            {
                headers: {'X-Notification-User-Id': userId}
            }));
        return response.data;
    }
    @Post()
    async create(@Req() req, @Body() body){
        const userId = await this.getUser(req.user.id);
        const response = await firstValueFrom(this.httpService.post(
            `http://ms-chat:8080/api/notifications`,
            { ...body, actorId: userId },
        ));
        return response.data;
    }
    @Patch(':id/read')
    async markRead(@Req() req, @Param('id', ParseUUIDPipe) id: string){
        const userId = await this.getUser(req.user.id);
        const response = await firstValueFrom(this.httpService.patch(`http://ms-chat:8080/api/notifications/${id}/read`,
            {},
            {
                headers: {'X-Notification-User-Id': userId}
            }));
        return response.data;
    }
}
