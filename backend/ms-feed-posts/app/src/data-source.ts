import { DataSource } from 'typeorm';
import { ConfigModule } from '@nestjs/config';
import { PostEntity } from './posts/posts.entity';
import { AttachmentsEntity } from './attachments/attachment.entity';
import { LikeEntity } from './likes/like.entity';
import { CommentEntity } from './comments/comment.entity';

ConfigModule.forRoot({ envFilePath: '../../../.env', isGlobal: true });

export default new DataSource({
  type: 'postgres',
  host: process.env.FEED_DB_HOST ?? 'localhost',
  port: Number(process.env.FEED_DB_PORT ?? '5434'),
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: 'feed_posts',
  entities: [PostEntity, AttachmentsEntity, LikeEntity, CommentEntity],
  migrations: ['dist/migrations/*.js'],
});
