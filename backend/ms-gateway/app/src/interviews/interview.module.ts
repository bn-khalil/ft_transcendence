import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { ApplicationController } from "src/applications/applications.controller";
import { InterviewController } from "./interview.controller";
import { JobController } from "src/jobs/jobs.controller";

@Module({ imports: [HttpModule], controllers: [JobController, ApplicationController, InterviewController] })
export class InterviewModule {}