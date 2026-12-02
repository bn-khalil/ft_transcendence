import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { InterviewController } from "./interview.controller";

@Module({ imports: [HttpModule], controllers: [InterviewController] })
export class InterviewModule {}