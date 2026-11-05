import {Module} from "@nestjs/common";
import {postsController} from "./posts.controller";
import { PostsService } from "./posts.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PostEntity } from "./posts.entity";


@Module(
    {
        controllers:[postsController],
        providers:[PostsService],
        imports:[TypeOrmModule.forFeature([PostEntity])],
    }
)

export class postsModule {}