import { Module } from '@nestjs/common';
import {postsModule} from "./posts/posts.module";
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { PostEntity } from './posts/posts.entity';
import { AttachmentsEntity } from './attachments/attachment.entity';
import { AttachmentsModule } from './attachments/attachments.module';
import { AppController } from './app.controller';



@Module({
  imports: [postsModule,ConfigModule.forRoot({envFilePath: '../../../.env', isGlobal: true }),
    TypeOrmModule.forRoot({
    type: 'postgres',
    host: process.env.FEED_DB_HOST ?? 'localhost',
    port: Number(process.env.FEED_DB_PORT ?? '5434'),
    username: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: 'feed_posts',
    entities: [PostEntity, AttachmentsEntity],
    synchronize: true,
  }), AttachmentsModule],

  providers: [],
  controllers: [AppController],
})
export class AppModule {}
