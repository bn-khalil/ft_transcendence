import {Module} from "@nestjs/common";
import {postsController} from "./posts.controller";
import { PostsService } from "./posts.service";


@Module(
    {
        controllers:[postsController],
        providers:[PostsService],
        imports:[],
    }
)

export class postsModule {}