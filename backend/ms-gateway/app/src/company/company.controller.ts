import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, BadRequestException, Req } from '@nestjs/common';
import { CompanyService } from './company.service';
import { firstValueFrom } from 'rxjs';
import { AuthNestGuard } from 'src/auth/auth.guard';
import { Role } from 'src/authorization/role.enum';
import { Roles } from 'src/authorization/roles.decorator';
import { RolesGuard } from 'src/authorization/roles.guard';
import { HttpService } from '@nestjs/axios';

@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService, private readonly httpService: HttpService) { }

  @UseGuards(AuthNestGuard, RolesGuard)
  @Roles(Role.COMPANY)
  @Get('profile')
  async getProfile(@Req() req) {
    const id = req.user.id;
    const response = await firstValueFrom(
      this.httpService.get(
        `http://company-jobs-service:9001/api/v1/companies/owner/${id}`,
      ),
    );
    return response.data;
  }

  // @Post()
  // create(@Body() createCompanyDto: CreateCompanyDto) {
  //   return this.companyService.create(createCompanyDto);
  // }

  // @Get()
  // findAll() {

  //   return this.companyService.findAll();
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.companyService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateCompanyDto: UpdateCompanyDto) {
  //   return this.companyService.update(+id, updateCompanyDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.companyService.remove(+id);
  // }
}
