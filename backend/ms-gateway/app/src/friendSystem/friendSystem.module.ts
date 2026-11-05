import { Module } from "@nestjs/common";
import { HttpModule } from "@nestjs/axios";
import { UsersModule } from "src/users/users.module";
import { FriendSystemController } from "./friendSystem.controller";

@Module({
    imports: [HttpModule, UsersModule],
    controllers: [FriendSystemController],
})
export class FriendSystemModule {};