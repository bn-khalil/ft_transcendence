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

export interface AttachmentResponse {
    id: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
}

const PRESIGN_EXPIRY_SECONDS = 24 * 60 * 60;

@Injectable()
export class AttachmentsService implements OnModuleInit
{
    private readonly client: Client;
    private readonly publicClient: Client;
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
        const accessKey = this.configService.getOrThrow<string>('MINIO_USER');
        const secretKey = this.configService.getOrThrow<string>('MINIO_PASS');
        this.client = new Client({
            endPoint: this.configService.getOrThrow<string>('MINIO_ENDPOINT'),
            port: Number(this.configService.getOrThrow<string>('MINIO_PORT')),
            useSSL: this.configService.getOrThrow<string>('MINIO_USE_SSL') === 'true',
            accessKey,
            secretKey,
            region: 'us-east-1',
        });
        const publicUrl = new URL(this.configService.getOrThrow<string>('MINIO_PUBLIC_URL'));
        this.publicClient = new Client({
            endPoint: publicUrl.hostname,
            port: Number(publicUrl.port) || (publicUrl.protocol === 'https:' ? 443 : 80),
            useSSL: publicUrl.protocol === 'https:',
            accessKey,
            secretKey,
            region: 'us-east-1',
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
    ): Promise<{ attachments: AttachmentResponse[]; published: boolean }> {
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
                const saved = await attachments.save(records);
                const published = post.isDraft;
                if (published) {
                    post.isDraft = false;
                    await posts.save(post);
                }
                return {
                    attachments: await Promise.all(saved.map(a => this.toAttachmentResponse(a))),
                    published,
                };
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
            incoming.push({ originalName: file.originalname.slice(0, 255), ...inspected });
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
        if (attachments.length > limits.MAX_FILES_PER_POST)
            throw new BadRequestException('A post can contain up to 10 files')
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

    async toAttachmentResponse(attachment: AttachmentsEntity): Promise<AttachmentResponse> {
        const url = await this.publicClient.presignedGetObject(
            this.bucketName,
            attachment.objectKey,
            PRESIGN_EXPIRY_SECONDS,
        );
        return {
            id: attachment.id,
            originalName: attachment.originalName,
            mimeType: attachment.mimeType,
            size: attachment.size,
            url,
        };
    }

    async getAttachmentsByPostId(postId: string): Promise<AttachmentResponse[]> {
        const attachments = await this.attachmentsRepository.find({
            where: { post: { id: postId } },
            order: { createdAt: 'ASC' },
        });
        return Promise.all(attachments.map(a => this.toAttachmentResponse(a)));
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

        const grouped = new Map<string, AttachmentsEntity[]>();
        for (const a of attachments) {
            const pid = a.post?.id ?? (a as any).postId;
            if (!pid) continue;
            if (!grouped.has(pid)) grouped.set(pid, []);
            grouped.get(pid)!.push(a);
        }

        const entries = await Promise.all(
            Array.from(grouped.entries()).map(async ([pid, entities]) => [
                pid,
                await Promise.all(entities.map(a => this.toAttachmentResponse(a))),
            ] as [string, AttachmentResponse[]]),
        );
        return new Map(entries);
    }

    /**
     * Removes every object stored under a post's prefix. Called after the post
     * row has been deleted so storage does not outlive the feed entry.
     */
    async deletePostObjects(postId: string): Promise<void> {
        try {
            const keys = await this.listObjectKeys(`posts/${postId}/`);
            if (!keys.length) return;
            const results = await Promise.allSettled(
                keys.map(key => this.client.removeObject(this.bucketName, key)),
            );
            results.forEach((result, index) => {
                if (result.status === 'rejected') {
                    this.logger.error(`Failed to remove attachment object for post ${postId}: ${keys[index]}`);
                }
            });
        } catch (err) {
            this.logger.error(`Failed to list attachment objects for post ${postId}`, err);
        }
    }

    private listObjectKeys(prefix: string): Promise<string[]> {
        return new Promise((resolve, reject) => {
            const keys: string[] = [];
            const objects = this.client.listObjects(this.bucketName, prefix, true);
            objects.on('data', object => {
                if (object.name) keys.push(object.name);
            });
            objects.on('error', reject);
            objects.on('end', () => resolve(keys));
        });
    }

    /**
     * Deletes a post only when it is still an empty draft owned by the caller.
     * A failed upload for any other post (including another user's post) must
     * never remove feed content.
     */
    async cleanupOrphanedPost(postId: string, authorId?: string): Promise<void> {
        if (!authorId) return;
        try {
            const result = await this.postsRepository
                .createQueryBuilder()
                .delete()
                .from(PostEntity)
                .where('id = :postId', { postId })
                .andWhere('"authorId" = :authorId', { authorId })
                .andWhere('"isDraft" = true')
                .andWhere(`btrim(content) = ''`)
                .andWhere(`NOT EXISTS (
                    SELECT 1 FROM attachments a WHERE a."postId" = :postId
                )`)
                .execute();

            if (result.affected) {
                this.logger.log(`Deleted empty draft post ${postId} after failed attachment upload`);
                await this.deletePostObjects(postId);
            }
        } catch (err) {
            this.logger.error(`Failed to cleanup orphaned post ${postId}`, err);
        }
    }

}
