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

    private async getCompanyId(authId: string): Promise<string> {
        const response = await firstValueFrom(
            this.httpService.get(
                `http://company-jobs-service:9001/api/v1/companies/owner/${authId}`,
            ),
        );

        if (!response.data?.id)
            throw new NotFoundException('Company Not Found');

        return response.data.id;
    }

    @Get()
    async list(@Req() req){
        let userId: string;
        if (req.user.role === 'USER')
            userId = await this.getUser(req.user.id);
        else
            userId = await this.getCompanyId(req.user.id);
        const response = await firstValueFrom(this.httpService.get(`http://ms-chat:8080/api/notifications`,
            {
                headers: {'X-Notification-User-Id': userId}
            }));
        return response.data;
    }

    @Post()
    async create(@Req() req, @Body() body){
        let userId: string;
        if (req.user.role === 'USER'){
            userId = await this.getUser(req.user.id);
        }
        else
            userId = await this.getCompanyId(req.user.id);
        const data = { ...body, actorId: userId };
        if (data.type === 'FOLLOW' && req.user.role === 'USER') {
            data.link = `/users/${userId}`;
        }
        try {
            const response = await firstValueFrom(this.httpService.post(
                `http://ms-chat:8080/api/notifications`, data
            ));
            return response.data;
        } catch (error) {}
    }
    @Patch(':id/read')
    async markRead(@Req() req, @Param('id', ParseUUIDPipe) id: string){
        let userId: string;
        if (req.user.role === 'USER')
            userId = await this.getUser(req.user.id);
        else
            userId = await this.getCompanyId(req.user.id);
        const response = await firstValueFrom(this.httpService.patch(`http://ms-chat:8080/api/notifications/${id}/read`,
            {},
            {
                headers: {'X-Notification-User-Id': userId}
            }));
        return response.data;
    }
}
