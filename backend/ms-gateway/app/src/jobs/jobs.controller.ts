import { HttpService } from "@nestjs/axios";
import { Body, Controller, Delete, Get, Param, Patch, Req, Post, Query, UseGuards, BadRequestException, NotFoundException, ForbiddenException, ParseUUIDPipe, HttpCode } from "@nestjs/common";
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
                `${process.env.MS_COMPANY_JOBS_URL}companies/owner/${encodeURIComponent(authId)}`,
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
    @Roles(Role.USER, Role.COMPANY)
    async getOffer(@Param("id", ParseUUIDPipe) id: string) {
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}offers/${id}`)
        );
        return response.data;
    }

    @Get("company/:companyId/offers")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async getOffersByCompany(@Param("companyId", ParseUUIDPipe) companyId: string, @Query() query, @Req() req: any) {
        const callerCompanyId = await this.getCompanyId(req.user.id);
        if (companyId !== callerCompanyId)
            throw new ForbiddenException("You can only view offers for your own company");

        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}company/${companyId}/offers`, {
                params: query,
                headers: {
                    "X-Company-Id": callerCompanyId,
                },
            }),
        );
        return response.data;
    }


    @Post("offers")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async createOffer(@Body() body, @Req() req: any) {
        const companyId = await this.getCompanyId(req.user.id);
        if (!companyId)
            throw new BadRequestException("Missing companyId on authenticated user");
        if (body?.companyId && body.companyId !== companyId)
            throw new ForbiddenException("You can only create offers for your own company");

        const response = await firstValueFrom(
            this.httpService.post(`${process.env.MS_COMPANY_JOBS_URL}offers`, { ...body, companyId }, {
                headers: {
                    "X-Company-Id": companyId,
                },
            }),
        );
        return response.data;
    }


    @Patch("offers/:id")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async editOffer(@Param("id", ParseUUIDPipe) id: string, @Body() body, @Req() req: any) {
        const companyId = await this.getCompanyId(req.user.id);
        if (!companyId)
            throw new BadRequestException("Missing companyId on authenticated user");
        const response = await firstValueFrom(
            this.httpService.patch(`${process.env.MS_COMPANY_JOBS_URL}offers/${id}`, body, {
                headers: {
                    "X-Company-Id": companyId,
                },
            }),
        );
        return response.data;
    }

    @Patch("offers/:id/close")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async closeOffer(@Param("id", ParseUUIDPipe) id: string, @Req() req: any) {
        const companyId = await this.getCompanyId(req.user.id);
        if (!companyId)
            throw new BadRequestException("Missing companyId on authenticated user");
        const response = await firstValueFrom(
            this.httpService.patch(`${process.env.MS_COMPANY_JOBS_URL}offers/${id}/close`, {}, {
                headers: {
                    "X-Company-Id": companyId,
                },
            }),
        );
        return response.data;
    }

    @Delete("offers/:id")
    @HttpCode(204)
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async deleteOffer(@Param("id", ParseUUIDPipe) id: string, @Req() req: any) {
        const companyId = await this.getCompanyId(req.user.id);
        if (!companyId)
            throw new BadRequestException("Missing companyId on authenticated user");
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
