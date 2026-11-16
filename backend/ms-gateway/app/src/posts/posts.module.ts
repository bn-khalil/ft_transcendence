import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { PostsController } from "./posts.controller";
import { UsersModule } from "src/users/users.module";

@Module({
    imports: [HttpModule.register({ timeout: 5000 }), UsersModule],
    controllers: [PostsController],
})
export class PostsModule {}
