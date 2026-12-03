import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AttachmentsEntity } from '../attachments/attachment.entity';

@Entity('posts')
@Index('idx_posts_created_at_id', ['createdAt', 'id'])
@Index('idx_posts_author_id', ['authorId'])
export class PostEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  authorId: string;

  @Column({ type: 'varchar', length: 16, nullable: true })
  authorRole: string | null;

  @Column({ type: 'varchar', length: 3000, default: '' })
  content: string;

  // A post created without text is a draft until at least one attachment is
  // uploaded. Drafts are never returned by the feed and can only be removed
  // by their author.
  @Column({ type: 'boolean', default: false })
  isDraft: boolean;

  @CreateDateColumn({type: 'timestamp', precision: 3})
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => AttachmentsEntity, attachment => attachment.post)
  attachments: AttachmentsEntity[];
}
