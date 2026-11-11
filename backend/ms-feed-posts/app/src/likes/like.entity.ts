import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, Unique } from 'typeorm';
import { PostEntity } from '../posts/posts.entity';

@Entity('likes')
@Unique('UQ_like_post_account', ['postId', 'accountId'])
export class LikeEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  postId: string;

  @Column('uuid')
  accountId: string;

  @CreateDateColumn({ type: 'timestamp', precision: 3 })
  createdAt: Date;

  @ManyToOne(() => PostEntity, { onDelete: 'CASCADE' })
  post: PostEntity;
}
