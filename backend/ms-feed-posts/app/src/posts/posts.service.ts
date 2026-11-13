import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from 'typeorm';
import { PostEntity } from './posts.entity';
import { UpdatePostDto } from './posts.dto';
import { PostResponse, toPostResponse } from './posts.response';
import { encodeCursor, decodeCursor } from './posts.cursor';
import { FeedPage } from './posts.response';
import { LikeEntity } from '../likes/like.entity';
import { CommentsService } from '../comments/comments.service';
import { CommentResponse } from '../comments/comments.response';
import { AttachmentsService, AttachmentResponse } from '../attachments/attachments.service';





@Injectable()
export class PostsService {
    constructor(
        @InjectRepository(PostEntity)
        private readonly postRepository: Repository<PostEntity>,
        @InjectRepository(LikeEntity)
        private readonly likeRepository: Repository<LikeEntity>,
        private readonly commentsService: CommentsService,
        private readonly attachmentsService: AttachmentsService,
    ) { }



    async getPosts(options: { limit: number; cursor?: string; authorId?: string; viewerId?: string }): Promise<FeedPage> {
        const { limit, cursor, authorId } = options;

        const queryBuilder = this.postRepository.createQueryBuilder('post')
            .orderBy('post.createdAt', 'DESC')
            .addOrderBy('post.id', 'DESC')
            .take(limit + 1);

        if (authorId) queryBuilder.andWhere('post.authorId = :authorId', { authorId });

        if (cursor) {
            const cursorData = decodeCursor(cursor);
            queryBuilder.andWhere(
                '(post.createdAt < :cursorTimestamp OR (post.createdAt = :cursorTimestamp AND post.id < :cursorId))',
                { cursorTimestamp: new Date(cursorData.timestamp), cursorId: cursorData.id },
            );
        }

        const fetchedRows = await queryBuilder.getMany();
        const hasMore = fetchedRows.length > limit;
        const pageItems = hasMore ? fetchedRows.slice(0, limit) : fetchedRows;

        const postIds = pageItems.map(post => post.id);

        const likeCountRows = postIds.length
            ? await this.likeRepository
                .createQueryBuilder('like')
                .select('like.postId', 'postId')
                .addSelect('COUNT(*)::int', 'count')
                .where('like.postId IN (:...postIds)', { postIds })
                .groupBy('like.postId')
                .getRawMany<{ postId: string; count: number }>()
            : [];

        const viewerLikeRows = postIds.length && options.viewerId
            ? await this.likeRepository
                .createQueryBuilder('like')
                .select('like.postId', 'postId')
                .where('like.postId IN (:...postIds)', { postIds })
                .andWhere('like.accountId = :viewerId', { viewerId: options.viewerId })
                .getRawMany<{ postId: string }>()
            : [];

        const likeCountByPostId = new Map(likeCountRows.map(row => [row.postId, row.count]));
        const postsLikedByViewer = new Set(viewerLikeRows.map(row => row.postId));

        const commentCountRows = postIds.length
            ? await this.commentsService.getBulkCommentCounts(postIds)
            : new Map<string, number>();

        const recentCommentsByPostId = postIds.length
            ? await this.commentsService.getBulkRecentComments(postIds)
            : new Map<string, CommentResponse[]>();

        const attachmentsByPostId = postIds.length
            ? await this.attachmentsService.getBulkAttachments(postIds)
            : new Map<string, AttachmentResponse[]>();

        return {
            items: pageItems.map(post =>
                toPostResponse(
                    post,
                    likeCountByPostId.get(post.id) ?? 0,
                    postsLikedByViewer.has(post.id),
                    commentCountRows.get(post.id) ?? 0,
                    recentCommentsByPostId.get(post.id) ?? [],
                    attachmentsByPostId.get(post.id) ?? [],
                ),
            ),
            nextCursor: hasMore ? encodeCursor(pageItems[pageItems.length - 1]) : null,
            hasMore,
        };
    }




    async createPost(
        content: string,
        authorId: string,
        authorRole: string | null,
    ): Promise<PostResponse> {
        const newPost = this.postRepository.create({ content, authorId, authorRole });
        const saved = await this.postRepository.save(newPost);
        return toPostResponse(saved);
    }

    async getPostById(id: string, viewerId?: string): Promise<PostResponse> {
        const post = await this.findPostOrFail(id);

        const likeCount = await this.likeRepository.count({ where: { postId: id } });

        const likedByViewer = viewerId
            ? await this.likeRepository.findOneBy({ postId: id, accountId: viewerId })
            : null;

        const commentCount = await this.commentsService.getCommentCount(id);
        const recentComments = await this.commentsService.getLatestComments(id, 3);
        const attachments = await this.attachmentsService.getAttachmentsByPostId(id);

        return toPostResponse(post, likeCount, !!likedByViewer, commentCount, recentComments, attachments);
    }

    async deletePostById(id: string, authorId: string): Promise<void> {
        const post = await this.findPostOrFail(id);
        if (!post.authorId || !authorId || post.authorId !== authorId)
            throw new ForbiddenException('you cannot delete this post');
        await this.postRepository.remove(post);
    }

    async updatePostById(id: string, updatePostDto: UpdatePostDto, authorId: string): Promise<PostResponse> {
        const post = await this.findPostOrFail(id);
        if (!post.authorId || !authorId || post.authorId !== authorId) {
            throw new ForbiddenException('you cannot update this post');
        }
        post.content = updatePostDto.content;
        return toPostResponse(await this.postRepository.save(post));
    }

    private async findPostOrFail(id: string): Promise<PostEntity> {
        const post = await this.postRepository.findOne({ where: { id } });
        if (!post) {
            throw new NotFoundException(`Post not found`);
        }
        return post;
    }
}
