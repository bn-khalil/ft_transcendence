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
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('friends')
@UseGuards(AuthNestGuard)
export class FriendSystemController {

    private async friendAction(path: string, method: string, req, targetId: string){
        const respose = await fetch(`http://ms-chat:8080/api/friends/${path}`,{
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({sourceId: req.user.id, targetId: targetId})
        }
        );
        const message = await respose.text();
        if (!respose.ok)
            throw new BadGatewayException(message || "freindShip action failed");
        return {message};
    }
    @Get('friendship')
    async getFriendship(@Req() req,@Query("targetId") targetId: string){
        const params = new URLSearchParams({
            sourceId: req.user.id,
            targetId
        });
        const res = await fetch(`http://ms-chat:8080/api/friends/friendship?${params}`);
        if (!res.ok)
            throw new BadGatewayException("Couldn't check friendShip");
        return res.text();
    }
    @Post('request')
    async sendRequest(@Req() req, @Body() body){
        return this.friendAction("request", "POST", req, body.targetId);
    }
    @Put('accept')
    async acceptRequest(@Req() req, @Body() body)
    {
        return this.friendAction("accept", "PUT", req, body.targetId);
    }
    @Delete("unfollow")
    unfollow(@Req() req, @Body() body) {
        return this.friendAction("unfollow", "DELETE", req, body.targetId);
    }

    @Post("block")
    block(@Req() req, @Body() body) {
        return this.friendAction("block", "POST", req, body.targetId);
    }

    @Put("unblock")
    unblock(@Req() req, @Body() body) {
        return this.friendAction("unblock", "PUT", req, body.targetId);
    }
}