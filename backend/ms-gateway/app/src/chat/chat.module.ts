import { Module } from "@nestjs/common";
import { HttpModule } from "@nestjs/axios";
import { UsersModule } from "src/users/users.module";
import { ChatController } from "./chat.controller";

@Module({
    imports: [HttpModule, UsersModule],
    controllers: [ChatController],
})
export class ChatModule {};