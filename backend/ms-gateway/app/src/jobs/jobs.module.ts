import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { JobController } from './jobs.controller';

@Module({
  imports: [HttpModule.register({ paramsSerializer: { indexes: null } })],
  controllers: [JobController],
})
export class JobsModule {}
