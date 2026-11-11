import { Module } from '@nestjs/common';
import {postsModule} from "./posts/posts.module";
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { PostEntity } from './posts/posts.entity';
import { AttachmentsEntity } from './attachments/attachment.entity';
import { AttachmentsModule } from './attachments/attachments.module';
import { AppController } from './app.controller';
import { LikesModule } from './likes/likes.module';
import { LikeEntity } from './likes/like.entity';
import { CommentEntity } from './comments/comment.entity';
import { CommentsModule } from './comments/comments.module';
import { InitialSchema1731340800000 } from './migrations/1731340800000-InitialSchema';



@Module({
  imports: [postsModule,ConfigModule.forRoot({envFilePath: '../../../.env', isGlobal: true }),
    TypeOrmModule.forRoot({
    type: 'postgres',
    host: process.env.FEED_DB_HOST ?? 'localhost',
    port: Number(process.env.FEED_DB_PORT ?? '5434'),
    username: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: 'feed_posts',
    entities: [PostEntity, AttachmentsEntity, LikeEntity, CommentEntity],
    migrations: [InitialSchema1731340800000],
    migrationsRun: true,
    synchronize: false,
  }), AttachmentsModule, LikesModule, CommentsModule],

  providers: [],
  controllers: [AppController],
})
export class AppModule {}
