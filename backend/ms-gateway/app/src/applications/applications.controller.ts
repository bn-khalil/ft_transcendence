import { HttpService } from "@nestjs/axios";
import { Body, Controller, Delete, ForbiddenException, Get, HttpCode, Inject, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom } from "rxjs";
import { AuthNestGuard } from "src/auth/auth.guard";
import { Role } from "src/authorization/role.enum";
import { Roles } from "src/authorization/roles.decorator";
import { RolesGuard } from "src/authorization/roles.guard";

@Controller()
export class ApplicationController {
    constructor(
        private readonly httpService: HttpService,
        @Inject("USER_SERVICE") private readonly userClient: ClientProxy,
    ) { }

    private async getUser(authId: string): Promise<string> {
        const user = await firstValueFrom(this.userClient.send({ cmd: 'profile' }, authId));
        if (!user?.id)
            throw new NotFoundException('Profile Not Found');
        return user.id;
    }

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

    private async getCallerHeaders(user: { id: string; role: Role }): Promise<Record<string, string>> {
        if (user.role === Role.COMPANY) {
            return { "X-Company-Id": await this.getCompanyId(user.id) };
        }
        if (user.role === Role.USER) {
            return { "X-User-Id": await this.getUser(user.id) };
        }
        throw new ForbiddenException("You are not allowed to access this application");
    }

    @Post("offers/applications")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.USER)
    async createApplication(@Req() req) {
        const userId = await this.getUser(req.user.id);
        const response = await firstValueFrom(
            this.httpService.post(`${process.env.MS_COMPANY_JOBS_URL}offers/applications`, req, {
                headers: {
                    "content-type": req.headers["content-type"],
                    "X-User-Id": userId,
                },
                maxBodyLength: Infinity,
            }),
        );
        return response.data;
    }

    @Get("user/:userId/applications")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.USER)
    async getApplicationsByUser(@Param("userId", ParseUUIDPipe) userId: string, @Query() query, @Req() req: any) {
        const callerUserId = await this.getUser(req.user.id);
        if (userId !== callerUserId)
            throw new ForbiddenException("You can only view your own applications");
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}user/${userId}/applications`, {
                params: query,
                headers: { "X-User-Id": callerUserId },
            }),
        );
        return response.data;
    }

    @Get("company/:companyId/applications")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async getApplicationsByCompany(@Param("companyId", ParseUUIDPipe) companyId: string, @Query() query, @Req() req: any) {
        const callerCompanyId = await this.getCompanyId(req.user.id);
        if (companyId !== callerCompanyId)
            throw new ForbiddenException("You can only view applications for your own company");
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}company/${companyId}/applications`, {
                params: query,
                headers: { "X-Company-Id": callerCompanyId },
            }),
        );
        return response.data;
    }

    @Get("application/:applicationId")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.USER, Role.COMPANY)
    async getApplication(@Param("applicationId", ParseUUIDPipe) applicationId: string, @Req() req: any) {
        const headers = await this.getCallerHeaders(req.user);
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}application/${applicationId}`, { headers }),
        );
        return response.data;
    }

    @Patch("application/:applicationId")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async editApplicationStatus(@Param("applicationId", ParseUUIDPipe) applicationId: string, @Body() body, @Req() req: any) {
        const companyId = await this.getCompanyId(req.user.id);
        const response = await firstValueFrom(
            this.httpService.patch(`${process.env.MS_COMPANY_JOBS_URL}application/${applicationId}`, body, {
                headers: { "X-Company-Id": companyId },
            }),
        );
        return response.data;
    }

    @Get("offer/:offerId/user/:userId/application")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.USER)
    async getApply(
        @Param("offerId", ParseUUIDPipe) offerId: string,
        @Param("userId", ParseUUIDPipe) userId: string,
        @Req() req: any,
    ) {
        const callerUserId = await this.getUser(req.user.id);
        if (userId !== callerUserId)
            throw new ForbiddenException("You can only check your own application status");
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}offer/${offerId}/user/${userId}/application`, {
                headers: { "X-User-Id": callerUserId },
            }),
        );
        return response.data;
    }

    @Get("applications/:applicationId/resume-url")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.USER, Role.COMPANY)
    async getResume(@Param("applicationId", ParseUUIDPipe) applicationId: string, @Req() req: any) {
        const headers = await this.getCallerHeaders(req.user);
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}applications/${applicationId}/resume-url`, { headers }),
        );
        return response.data;
    }

    @Delete("application/:applicationId")
    @HttpCode(204)
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.USER)
    async deleteApplication(@Param("applicationId", ParseUUIDPipe) applicationId: string, @Req() req: any) {
        const userId = await this.getUser(req.user.id);
        await firstValueFrom(
            this.httpService.delete(`${process.env.MS_COMPANY_JOBS_URL}application/${applicationId}`, {
                headers: { "X-User-Id": userId },
            }),
        );
    }
}