import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, ManyToOne} from "typeorm";
import { PostEntity } from "../posts/posts.entity";

@Entity('attachments')
export class AttachmentsEntity
{
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({unique: true})
    objectKey: string;

    @Column({ length: 255 })
    originalName: string;

    @Column({ length: 100 })
    mimeType: string;

    @Column({type: 'integer'})
    size: number;

    @CreateDateColumn()
    createdAt: Date;

    @ManyToOne(() => PostEntity, post => post.attachments, {nullable: false, onDelete: 'CASCADE'})
    post: PostEntity;

}