import { Body, Controller, Post, Req, UseGuards } from "@nestjs/common";
import { firstValueFrom } from "rxjs";
import { AuthNestGuard } from "src/auth/auth.guard";
import { Role } from "src/authorization/role.enum";
import { Roles } from "src/authorization/roles.decorator";
import { RolesGuard } from "src/authorization/roles.guard";
import { HttpService } from '@nestjs/axios';

@Controller()
export class applicationController{

    constructor(private readonly httpService: HttpService) { }
    

    @Post('/offers/applications')
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async createApplication(
        @Req() req,
        @Body() applicationDto: any
    ){
        const id = req.user.id;
        const response = await firstValueFrom(
        this.httpService.post(
            `http://company-jobs-service:9001/api/v1//offers/applications`,
            {
                ...applicationDto,
                userId: id,
            },
        ),
        );
        return response.data;
    }
}
