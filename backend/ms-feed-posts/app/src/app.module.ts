import { Module } from '@nestjs/common';
import {postsModule} from "./posts/posts.module";


@Module({
  imports: [postsModule],
  providers: [],
  controllers: [],
})
export class AppModule {}
