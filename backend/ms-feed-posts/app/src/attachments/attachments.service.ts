import { ForbiddenException, Injectable, NotFoundException, OnModuleInit, BadRequestException, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { Client } from "minio";
import { AttachmentsEntity } from "./attachment.entity";
import { DataSource, Repository } from "typeorm";
import { PostEntity } from "../posts/posts.entity";
import * as limits from './attachments.constants';
import {fileTypeFromBuffer} from 'file-type'
import {randomUUID} from 'node:crypto';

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
}
