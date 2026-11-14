import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { PostsController } from "./posts.controller";
import { AttachmentsPublicController } from "./attachments-public.controller";
import { UsersModule } from "src/users/users.module";

@Module({
    imports: [HttpModule.register({ timeout: 5000 }), UsersModule],
    controllers: [AttachmentsPublicController, PostsController],
})
export class PostsModule {}
