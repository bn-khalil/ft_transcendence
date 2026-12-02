import { HttpService } from "@nestjs/axios";
import { Body, Controller, Delete, ForbiddenException, Get, HttpCode, Inject, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom } from "rxjs";
import { AuthNestGuard } from "src/auth/auth.guard";
import { Role } from "src/authorization/role.enum";
import { Roles } from "src/authorization/roles.decorator";
import { RolesGuard } from "src/authorization/roles.guard";

@Controller()
export class InterviewController {
    constructor(
        private readonly httpService: HttpService,
        @Inject("USER_SERVICE") private readonly userClient: ClientProxy,
    ) { }

    private async getUser(authId: string): Promise<string> {
        const user = await firstValueFrom(this.userClient.send({ cmd: "profile" }, authId));
        if (!user?.id)
            throw new NotFoundException("Profile Not Found");
        return user.id;
    }

    private async getCompanyId(authId: string): Promise<string> {
        const response = await firstValueFrom(
            this.httpService.get(
                `${process.env.MS_COMPANY_JOBS_URL}companies/owner/${encodeURIComponent(authId)}`,
            ),
        );
        if (!response.data?.id)
            throw new NotFoundException("Company Not Found");
        return response.data.id;
    }

    private async getCallerHeaders(user: { id: string; role: Role }): Promise<Record<string, string>> {
        if (user.role === Role.COMPANY) {
            return { "X-Company-Id": await this.getCompanyId(user.id) };
        }
        if (user.role === Role.USER) {
            return { "X-User-Id": await this.getUser(user.id) };
        }
        throw new ForbiddenException("You are not allowed to access this interview");
    }

    @Post("interview/create")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async createInterview(@Body() body, @Req() req: any) {
        const companyId = await this.getCompanyId(req.user.id);
        const response = await firstValueFrom(
            this.httpService.post(`${process.env.MS_COMPANY_JOBS_URL}interview/create`, body, {
                headers: { "X-Company-Id": companyId },
            }),
        );
        return response.data;
    }

    @Patch("interview/:interviewId/edit")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async createOrEditInterview(@Param("interviewId", ParseUUIDPipe) interviewId: string, @Body() body, @Req() req: any) {
        const companyId = await this.getCompanyId(req.user.id);
        const response = await firstValueFrom(
            this.httpService.patch(`${process.env.MS_COMPANY_JOBS_URL}interview/${interviewId}/edit`, body, {
                headers: { "X-Company-Id": companyId },
            }),
        );
        return response.data;
    }

    @Get("interview/:applicationId")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.USER, Role.COMPANY)
    async getInterviewWithApplicationId(@Param("applicationId", ParseUUIDPipe) applicationId: string, @Req() req: any) {
        const headers = await this.getCallerHeaders(req.user);
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}interview/${applicationId}`, { headers }),
        );
        return response.data;
    }

    @Delete("interview/:interviewId")
    @HttpCode(204)
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async deleteInterview(@Param("interviewId", ParseUUIDPipe) interviewId: string, @Req() req: any) {
        const companyId = await this.getCompanyId(req.user.id);
        await firstValueFrom(
            this.httpService.delete(`${process.env.MS_COMPANY_JOBS_URL}interview/${interviewId}`, {
                headers: { "X-Company-Id": companyId },
            }),
        );
    }
}