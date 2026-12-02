import { HttpService } from "@nestjs/axios";
import { Body, Controller, Delete, Get, Param, Req, Post, Query, UseGuards, BadRequestException, NotFoundException, ForbiddenException } from "@nestjs/common";
import { UUID } from "crypto";
import { firstValueFrom } from "rxjs";
import { AuthNestGuard } from "src/auth/auth.guard";
import { Role } from "src/authorization/role.enum";
import { Roles } from "src/authorization/roles.decorator";
import { RolesGuard } from "src/authorization/roles.guard";

@Controller()
export class JobController {
    constructor(private readonly httpService: HttpService) { }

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

    @Get("offers")
    async getAllJobs(@Query() query) {
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}offers`, { params: query }),
        );
        return response.data;
    }

    @Get("offers/:id")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.USER)
    async getOffer(@Param("id") id: string) {
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}offers/${id}`)
        );
        return response.data;
    }

    @Get("company/:companyId/offers")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async getOffersByCompany(@Param("companyId") companyId: string, @Query() query) {
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}company/${companyId}/offers`, { params: query }),
        );
        return response.data;
    }


    @Post("offers")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async createOffer(@Body() body) {
        const response = await firstValueFrom(
            this.httpService.post(`${process.env.MS_COMPANY_JOBS_URL}offers`, body),
        );
        return response.data;
    }


    @Delete("offers/:id")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async deleteOffer(@Param("id") id: string, @Req() req: any) {
        const companyId = await this.getCompanyId(req.user.id);
        if (!companyId)
            throw new BadRequestException("Missing companyId on authenticated user");
        
        if (companyId !== req.user.id)
            throw new ForbiddenException("You can only edit your own offers");
        const response = await firstValueFrom(
            this.httpService.delete(`${process.env.MS_COMPANY_JOBS_URL}offers/${id}`, {
                headers: {
                    "X-Company-Id": companyId,
                },
            }),
        );
        return response.data;
    }
}
