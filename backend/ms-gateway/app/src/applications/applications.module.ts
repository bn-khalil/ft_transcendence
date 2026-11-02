import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { ApplicationController } from "./applications.controller";

@Module({ imports: [HttpModule], controllers: [ApplicationController] })
export class ApplicationModule{}