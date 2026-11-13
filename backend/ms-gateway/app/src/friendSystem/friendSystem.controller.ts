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
    async getFriendship(@Req() req, @Query("targetId") targetId: string){
        const sourceId = await this.getUser(req.user.id);
        const response = await firstValueFrom(this.httpService.get(`http://ms-chat:8080/api/friends/friendship`,
            {
                params: {sourceId, targetId},
                responseType: 'text',
            }
        ));
        return response.data;
    }
    @Post('follow_company')
    async followCompany(@Req() req, @Body('targetId', new ParseUUIDPipe()) targetId: string) {
        return this.friendAction("follow_company", "POST", req.user.id, targetId);
    }

    @Delete('follow_company')
    async unfollowCompany(@Req() req, @Body('targetId', new ParseUUIDPipe()) targetId: string) {
        return this.friendAction("follow_company", "DELETE", req.user.id, targetId);
    }

    @Get('follow_company')
    async isFollowingCompany(@Req() req, @Query('targetId', new ParseUUIDPipe()) targetId: string) {
        const sourceId = await this.getUser(req.user.id);
        const response = await firstValueFrom(this.httpService.get<boolean>(
            "http://ms-chat:8080/api/friends/follow_company",
            { params: { sourceId, targetId } },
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
    unfollow(@Req() req, @Body() body) {
        return this.friendAction("unfollow", "DELETE", req.user.id, body.targetId);
    }

    @Post("block")
    block(@Req() req, @Body() body) {
        return this.friendAction("block", "POST", req.user.id, body.targetId);
    }

    @Put("unblock")
    unblock(@Req() req, @Body() body) {
        return this.friendAction("unblock", "PUT", req.user.id, body.targetId);
    }
}