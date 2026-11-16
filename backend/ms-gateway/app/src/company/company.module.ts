import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CompanyController } from './company.controller';

@Module({
  imports: [
    HttpModule.register({
      baseURL: 'http://company-jobs-service:9001/api/v1',
      paramsSerializer: { indexes: null },
    }),
  ],
  controllers: [CompanyController],
})
export class CompanyModule {}
