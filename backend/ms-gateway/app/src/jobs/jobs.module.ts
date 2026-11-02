import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { JobController } from './jobs.controller';

@Module({ imports: [HttpModule], controllers: [JobController] })
export class JobsModule {}
