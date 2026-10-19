import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthNestGuard } from '../auth/auth.guard';
import { Inject, NotFoundException } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom } from "rxjs";

@Controller('friends')
@UseGuards(AuthNestGuard)
export class FriendSystemController {
    constructor(@Inject("USER_SERVICE") private readonly userClient: ClientProxy){}
    private async getUser(authId: string){
        const user = await firstValueFrom(this.userClient.send({cmd: "profile"}, authId));
        if (!user?.id)
            throw new NotFoundException("the profile not found");
        return user.id;
    }
    private async friendAction(path: string, method: string, authId: string, targetId: string){
        const sourceId = await this.getUser(authId);
        const respose = await fetch(`http://ms-chat:8080/api/friends/${path}`,{
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({sourceId: sourceId, targetId: targetId})
        }
        );
        const message = await respose.text();
        if (!respose.ok)
            throw new BadGatewayException(message || "freindShip action failed");
        return {message};
    }
    @Get('friendship')
    async getFriendship(@Req() req, @Query("targetId") targetId: string){
        const sourceId = await this.getUser(req.user.id);
        const params = new URLSearchParams({
            sourceId,
            targetId
        });
        const res = await fetch(`http://ms-chat:8080/api/friends/friendship?${params}`);
        if (!res.ok)
            throw new BadGatewayException("Couldn't check friendShip");
        return res.text();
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