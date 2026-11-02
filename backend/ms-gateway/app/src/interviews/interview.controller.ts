import { HttpService } from "@nestjs/axios";
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { firstValueFrom } from "rxjs";
import { AuthNestGuard } from "src/auth/auth.guard";
import { Role } from "src/authorization/role.enum";
import { Roles } from "src/authorization/roles.decorator";
import { RolesGuard } from "src/authorization/roles.guard";

@Controller()
export class InterviewController {
    constructor(private readonly httpService: HttpService) { }


    @Post("interview/create")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async createInterview(@Body() body) {
        const response = await firstValueFrom(
            this.httpService.post(`${process.env.MS_COMPANY_JOBS_URL}interview/create`, body),
        );
        return response.data;
    }

    @Patch("interview/:applicationId/edit")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async createOrEditInterview(@Param("applicationId") applicationId: string, @Body() body) {
        const response = await firstValueFrom(
            this.httpService.patch(`${process.env.MS_COMPANY_JOBS_URL}interview/${applicationId}/edit`, body),
        );
        return response.data;
    }

    @Get("interview/:applicationId")
    @UseGuards(AuthNestGuard)
    async getInterviewWithApplicationId(@Param("applicationId") applicationId: string) {
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}interview/${applicationId}`),
        );
        return response.data;
    }

    @Delete("interview/:interviewId")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async deleteInterview(@Param("interviewId") interviewId: string) {
        const response = await firstValueFrom(
            this.httpService.delete(`${process.env.MS_COMPANY_JOBS_URL}interview/${interviewId}`),
        );
        return response.data;
    }
}