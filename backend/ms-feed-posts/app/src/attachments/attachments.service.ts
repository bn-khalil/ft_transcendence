import { ForbiddenException, Injectable, NotFoundException, OnModuleInit, BadRequestException, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { Client } from "minio";
import { AttachmentsEntity } from "./attachment.entity";
import { DataSource, In, Repository } from "typeorm";
import { PostEntity } from "../posts/posts.entity";
import * as limits from './attachments.constants';
import {fileTypeFromBuffer} from 'file-type'
import {randomUUID} from 'node:crypto';
import type { Readable } from 'node:stream';

export interface AttachmentResponse {
    id: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
}

@Injectable()
export class AttachmentsService implements OnModuleInit
{
    private readonly client: Client;
    private readonly bucketName: string;
    private readonly logger = new Logger(AttachmentsService.name);
    constructor(
        private readonly configService: ConfigService,
        @InjectRepository(AttachmentsEntity)
        private readonly attachmentsRepository: Repository<AttachmentsEntity>,
        @InjectRepository(PostEntity)
        private readonly postsRepository: Repository<PostEntity>,
        private readonly dataSource: DataSource,
    ){
        this.bucketName = this.configService.getOrThrow<string>('FEED_ATTACHMENTS_BUCKET');
        this.client = new Client({
            endPoint: this.configService.getOrThrow<string>('MINIO_ENDPOINT'),
            port: Number(this.configService.getOrThrow<string>('MINIO_PORT')),
            useSSL: this.configService.getOrThrow<string>('MINIO_USE_SSL') === 'true',
            accessKey: this.configService.getOrThrow<string>('MINIO_USER'),
            secretKey: this.configService.getOrThrow<string>('MINIO_PASS'),
        });
    }
    async onModuleInit(): Promise<void>
    {
        const exists = await this.client.bucketExists(this.bucketName);
        if (!exists)
              await this.client.makeBucket(this.bucketName, 'us-east-1');
    }

    private createObjectKey(postId: string): string
    {
        return `posts/${postId}/${randomUUID()}`;
    }

    async uploadFiles(
        postId: string,
        authorId: string,
        files: { buffer: Buffer; originalname: string }[],
    ): Promise<AttachmentsEntity[]> {
        if (!files.length) {
            throw new BadRequestException('Provide at least one file');
        }
        const inspected = await this.validateUpload(postId, authorId, files);
        const objectKeys: string[] = [];

        try {
            return await this.dataSource.transaction(async manager => {
                const posts = manager.getRepository(PostEntity);
                const attachments = manager.getRepository(AttachmentsEntity);
                const post = await posts.findOne({
                    where: { id: postId },
                    lock: { mode: 'pessimistic_write' },
                });
                if (!post) {
                    throw new NotFoundException('Post not found');
                }
                if (post.authorId !== authorId) {
                    throw new ForbiddenException('you cannot add attachments to this post');
                }

                const existing = await attachments.find({ where: { post: { id: postId } } });
                this.validatePostLimits(existing, inspected);

                const records: AttachmentsEntity[] = [];
                for (let index = 0; index < files.length; index++) {
                    const file = files[index];
                    const metadata = inspected[index];
                    const objectKey = this.createObjectKey(postId);
                    objectKeys.push(objectKey);
                    await this.client.putObject(
                        this.bucketName,
                        objectKey,
                        file.buffer,
                        metadata.size,
                        { 'Content-Type': metadata.mimeType },
                    );
                    records.push(attachments.create({
                        post,
                        objectKey,
                        originalName: metadata.originalName,
                        mimeType: metadata.mimeType,
                        size: metadata.size,
                    }));
                }
                return attachments.save(records);
            });
        } catch (error) {
            const cleanup = await Promise.allSettled(
                objectKeys.map(key => this.client.removeObject(this.bucketName, key)),
            );
            cleanup.forEach((result, index) => {
                if (result.status === 'rejected') {
                    this.logger.error(`Failed to remove attachment object: ${objectKeys[index]}`);
                }
            });
            throw error;
        }
    }

    async validateUpload(
        postId: string,
        authorId: string,
        files: { buffer: Buffer; originalname: string }[],
    ): Promise<{ originalName: string; mimeType: string; size: number }[]> {
        await this.getOwnedPost(postId, authorId);
        const totalBytes = files.reduce((total, file) => total + file.buffer.length, 0);
        if (totalBytes > limits.MAX_TOTAL_BYTES_PER_POST) {
            throw new BadRequestException('Post attachments exceed the combined size limit');
        }
        const incoming: { originalName: string; mimeType: string; size: number }[] = [];
        for (const file of files) {
            const inspected = await this.inspectFIle(file.buffer);
            incoming.push({ originalName: file.originalname, ...inspected });
        }
        const existing = await this.attachmentsRepository.find({ where: { post: { id: postId } } });
        this.validatePostLimits(existing, incoming);
        return incoming;
    }

    private async getOwnedPost(postId: string, authorId: string): Promise<PostEntity>
    {
        const post = await this.postsRepository.findOneBy({id: postId});
        if (!post)
            throw new NotFoundException('Post not found');
        if (post.authorId !== authorId)
            throw new ForbiddenException('you cannot add attachments to this post');
        return post;
    }

    private validatePostLimits(
    existing: { mimeType: string; size: number }[],
    incoming: { mimeType: string; size: number }[],
    ): void {
        const attachments = [...existing, ...incoming];
        const imageCount = attachments.filter(file => limits.IMAGE_MIME_TYPES.includes(file.mimeType)).length
        const videoCount = attachments.filter( file => limits.VIDEO_MIME_TYPES.includes(file.mimeType)).length
        const totalBytes = attachments.reduce((total, file) => total + file.size, 0)
        if (imageCount > limits.MAX_IMAGES_PER_POST)
            throw new BadRequestException('A post can contain up to 10 images')
        if (videoCount > limits.MAX_VIDEOS_PER_POST)
            throw new BadRequestException('A post can contain up to 2 videos')
        if (totalBytes > limits.MAX_TOTAL_BYTES_PER_POST)
            throw new BadRequestException('Post attachments exceed the combined size limit');
    }
    private validateFile(file: {mimeType: string; size: number}): void
    {
        if (!Number.isInteger(file.size) || file.size <= 0)
            throw new BadRequestException("File is empty or has an invalid size");
        let maxBytes: number;
        if (limits.IMAGE_MIME_TYPES.includes(file.mimeType))
            maxBytes = limits.MAX_IMAGE_BYTES;
        else if (limits.VIDEO_MIME_TYPES.includes(file.mimeType))
            maxBytes = limits.MAX_VIDEO_BYTES;
        else if (limits.DOCUMENT_MIME_TYPES.includes(file.mimeType))
            maxBytes = limits.MAX_PDF_BYTES;
        else
            throw new BadRequestException('Unsupported file type');

        if (file.size > maxBytes)
            throw new BadRequestException('File exceeds its size limit');
    }


    private async inspectFIle(buffer: Buffer): Promise<{ mimeType: string; size: number }>
    {
        const type = await fileTypeFromBuffer(buffer);
        if (!type)
            throw new BadRequestException('Unsupported file type');
        const file = {mimeType:type.mime, size: buffer.length};
        this.validateFile(file);
        return file;
    }

    toAttachmentResponse(attachment: AttachmentsEntity, postId: string): AttachmentResponse {
        return {
            id: attachment.id,
            originalName: attachment.originalName,
            mimeType: attachment.mimeType,
            size: attachment.size,
            url: `/posts/${postId}/attachments/${attachment.id}/download`,
        };
    }

    async getAttachmentsByPostId(postId: string): Promise<AttachmentResponse[]> {
        const attachments = await this.attachmentsRepository.find({
            where: { post: { id: postId } },
            order: { createdAt: 'ASC' },
        });
        return attachments.map(a => this.toAttachmentResponse(a, postId));
    }

    async getBulkAttachments(postIds: string[]): Promise<Map<string, AttachmentResponse[]>> {
        if (!postIds.length) return new Map();
        const attachments = await this.attachmentsRepository
            .createQueryBuilder('a')
            .leftJoin('a.post', 'post')
            .addSelect('post.id')
            .where('post.id IN (:...postIds)', { postIds })
            .orderBy('a.createdAt', 'ASC')
            .getMany();

        const map = new Map<string, AttachmentResponse[]>();
        for (const a of attachments) {
            const pid = a.post?.id ?? (a as any).postId;
            if (!pid) continue;
            const list = map.get(pid) ?? [];
            list.push(this.toAttachmentResponse(a, pid));
            map.set(pid, list);
        }
        return map;
    }

    async cleanupOrphanedPost(postId: string): Promise<void> {
        try {
            const count = await this.attachmentsRepository.count({ where: { post: { id: postId } } });
            if (count === 0) {
                await this.postsRepository.delete({ id: postId });
                this.logger.log(`Deleted orphaned post ${postId} after failed attachment upload`);
            }
        } catch (err) {
            this.logger.error(`Failed to cleanup orphaned post ${postId}`, err);
        }
    }

    async getFileStream(attachmentId: string): Promise<{ stream: Readable; mimeType: string; originalName: string; size: number }> {
        const attachment = await this.attachmentsRepository.findOneBy({ id: attachmentId });
        if (!attachment) throw new NotFoundException('Attachment not found');
        const stream = await this.client.getObject(this.bucketName, attachment.objectKey);
        return {
            stream,
            mimeType: attachment.mimeType,
            originalName: attachment.originalName,
            size: attachment.size,
        };
    }
}
