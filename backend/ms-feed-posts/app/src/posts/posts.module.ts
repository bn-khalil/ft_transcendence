import {Module} from "@nestjs/common";
import {postsController} from "./posts.controller";
import { PostsService } from "./posts.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PostEntity } from "./posts.entity";
import { LikeEntity } from "../likes/like.entity";
import { CommentsModule } from "../comments/comments.module";


@Module(
    {
        controllers:[postsController],
        providers:[PostsService],
        imports:[TypeOrmModule.forFeature([PostEntity, LikeEntity]), CommentsModule],
    }
)

export class postsModule {}