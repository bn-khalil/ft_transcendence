import { HttpService } from "@nestjs/axios";
import { Body, Controller, Delete, Get, HttpException, Param, Patch, Post, Query, Req, UploadedFiles, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileFieldsInterceptor } from "@nestjs/platform-express";
import { firstValueFrom } from "rxjs";
import { AuthNestGuard } from "src/auth/auth.guard";
import { Role } from "src/authorization/role.enum";
import { Roles } from "src/authorization/roles.decorator";
import { RolesGuard } from "src/authorization/roles.guard";

@Controller()
export class ApplicationController {
    constructor(private readonly httpService: HttpService) { }

    @Post("offers/applications")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.USER)
    async createApplication(@Req() req) {
            const response = await firstValueFrom(
                this.httpService.post(`${process.env.MS_COMPANY_JOBS_URL}offers/applications`, req, {
                    headers: { "content-type": req.headers["content-type"] },
                    maxBodyLength: Infinity,
                }),
            );
            return response.data;
        
    }

    @Get("user/:userId/applications")
    @UseGuards(AuthNestGuard)
    async getApplicationsByUser(@Param("userId") userId: string, @Query() query) {
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}user/${userId}/applications`, { params: query }),
        );
        return response.data;
    }

    @Get("company/:companyId/applications")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async getApplicationsByCompany(@Param("companyId") companyId: string, @Query() query) {
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}company/${companyId}/applications`, { params: query }),
        );
        return response.data;
    }

    @Get("application/:applicationId")
    @UseGuards(AuthNestGuard)
    async getApplication(@Param("applicationId") applicationId: string) {
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}application/${applicationId}`),
        );
        return response.data;
    }

    @Patch("application/:applicationId")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.COMPANY)
    async editApplicationStatus(@Param("applicationId") applicationId: string, @Body() body) {
        const response = await firstValueFrom(
            this.httpService.patch(`${process.env.MS_COMPANY_JOBS_URL}application/${applicationId}`, body),
        );
        return response.data;
    }

    @Get("offer/:offerId/user/:userId/application")
    @UseGuards(AuthNestGuard)
    async getApply(@Param("offerId") offerId: string, @Param("userId") userId: string) {
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}offer/${offerId}/user/${userId}/application`),
        );
        return response.data;
    }

    @Get("applications/:applicationId/resume-url")
    @UseGuards(AuthNestGuard)
    async getResume(@Param("applicationId") applicationId: string) {
        const response = await firstValueFrom(
            this.httpService.get(`${process.env.MS_COMPANY_JOBS_URL}applications/${applicationId}/resume-url`),
        );
        return response.data;
    }

    @Delete("application/:applicationId")
    @UseGuards(AuthNestGuard, RolesGuard)
    @Roles(Role.USER)
    async deleteApplication(@Param("applicationId") applicationId: string) {
        await firstValueFrom(
            this.httpService.delete(`${process.env.MS_COMPANY_JOBS_URL}application/${applicationId}`),
        );
    }
}