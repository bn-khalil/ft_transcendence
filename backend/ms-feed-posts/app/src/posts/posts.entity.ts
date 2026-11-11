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

  @Column({ type: 'uuid', nullable: true })
  authorId: string | null;

  @Column({ type: 'varchar', length: 16, nullable: true })
  authorRole: string | null;

  @Column({ type: 'varchar', length: 100 })
  title: string;

  @Column({ type: 'varchar', length: 2000 })
  content: string;

  @CreateDateColumn({type: 'timestamp', precision: 3})
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => AttachmentsEntity, attachment => attachment.post)
  attachments: AttachmentsEntity[];
}
