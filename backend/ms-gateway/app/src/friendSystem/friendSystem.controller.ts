import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Query,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthNestGuard } from '../auth/auth.guard';
import { Inject, NotFoundException } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom } from "rxjs";
import { HttpService } from '@nestjs/axios';

@Controller('friends')
@UseGuards(AuthNestGuard)
export class FriendSystemController {
    constructor(@Inject("USER_SERVICE") private readonly userClient: ClientProxy,
    private readonly httpService: HttpService,
){}
    private async getUser(authId: string){
        const user = await firstValueFrom(this.userClient.send({cmd: "profile"}, authId));
        if (!user?.id)
            throw new NotFoundException("the profile not found");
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
    private async friendAction(path: string, method: 'PUT' | 'POST' | 'DELETE', authId: string, targetId: string){
        const sourceId = await this.getUser(authId);
        const response = await firstValueFrom(this.httpService.request(
            {
                url:`http://ms-chat:8080/api/friends/${path}`,
                method,
                data: {sourceId, targetId},
                responseType: 'text',
            }
        ));
        return {message: response.data};
    }
    @Get('friendship')
    async getFriendship(@Req() req, @Query("targetId") targetId: string, @Query("targetType") targetType = "USER"){
        const sourceId = await this.getUser(req.user.id);
        const response = await firstValueFrom(this.httpService.get(`http://ms-chat:8080/api/friends/friendship`,
            {
                params: {sourceId, targetId, targetType},
                responseType: 'text',
            }
        ));
        return response.data;
    }

    @Post('request')
    async sendRequest(@Req() req, @Body() body){
        return this.friendAction("request", "POST", req.user.id, body.targetId);
    }

    @Put('accept')
    async acceptRequest(@Req() req, @Body() body)
    {
        return this.friendAction("accept", "PUT", req.user.id, body.targetId);
    }

    @Delete("unfollow")
    async unfollow(@Req() req, @Body() body) {
        return this.friendAction("unfollow", "DELETE", req.user.id, body.targetId);
    }

    @Post('followCompany')
    async sendFollowCompany(@Req() req, @Body() body){
        return this.friendAction("follow_company", "POST", req.user.id, body.targetId);
    }

    @Delete("unfollowCompany")
    async unfollowCompany(@Req() req, @Body() body) {
        return this.friendAction("unfollow_company", "DELETE", req.user.id, body.targetId);
    }

    @Post("block")
    async block(@Req() req, @Body() body) {
        return this.friendAction("block", "POST", req.user.id, body.targetId);
    }

    @Put("unblock")
    async unblock(@Req() req, @Body() body) {
        return this.friendAction("unblock", "PUT", req.user.id, body.targetId);
    }
    @Get("followers")
    async followers(@Req() req){
        let userId: string;
        if (req.user.role === 'USER')
            userId = await this.getUser(req.user.id);
        else
            userId = await this.getCompanyId(req.user.id);
        const respone = await firstValueFrom(this.httpService.get(`http://ms-chat:8080/api/friends/${userId}/users`));
        return respone.data;
    }
}