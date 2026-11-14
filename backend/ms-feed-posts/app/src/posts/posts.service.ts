import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from 'typeorm';
import { PostEntity } from './posts.entity';
import { UpdatePostDto } from './posts.dto';
import { PostResponse, toPostResponse } from './posts.response';
import { encodeCursor, decodeCursor, encodeOffsetCursor, decodeOffsetCursor } from './posts.cursor';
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



    async getPosts(options: {
        limit: number;
        cursor?: string;
        authorId?: string;
        viewerId?: string;
        tab?: 'all' | 'friends' | 'trending';
        friendIds?: string[];
    }): Promise<FeedPage> {
        const { limit, cursor, authorId, tab = 'all', friendIds } = options;

        if (tab === 'friends' && (!friendIds || friendIds.length === 0)) {
            return { items: [], nextCursor: null, hasMore: false };
        }

        let pageItems: PostEntity[];
        let hasMore: boolean;
        let nextCursorValue: string | null;

        if (tab === 'trending') {
            const offset = cursor ? decodeOffsetCursor(cursor).offset : 0;
            const now = new Date();
            const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);
            const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

            const params: any[] = [twoDaysAgo, sevenDaysAgo, limit + 1, offset];
            let authorFilter = '';
            if (authorId) {
                authorFilter = 'AND p."authorId" = $5';
                params.push(authorId);
            }

            const rows: { id: string }[] = await this.postRepository.query(
                `SELECT p.id FROM posts p
                 LEFT JOIN (
                   SELECT "postId", COUNT(*)::int AS cnt FROM likes
                   WHERE "createdAt" >= $1 GROUP BY "postId"
                 ) rl ON rl."postId" = p.id
                 LEFT JOIN (
                   SELECT "postId", COUNT(*)::int AS cnt FROM comments
                   WHERE "createdAt" >= $1 GROUP BY "postId"
                 ) rc ON rc."postId" = p.id
                 WHERE p."createdAt" >= $2 ${authorFilter}
                 ORDER BY (COALESCE(rl.cnt, 0) + COALESCE(rc.cnt, 0) * 2) DESC,
                          p."createdAt" DESC, p.id DESC
                 LIMIT $3 OFFSET $4`,
                params,
            );

            hasMore = rows.length > limit;
            const ids = (hasMore ? rows.slice(0, limit) : rows).map(r => r.id);

            if (ids.length === 0) {
                return { items: [], nextCursor: null, hasMore: false };
            }

            const entities = await this.postRepository.findBy({ id: In(ids) });
            const idOrder = new Map(ids.map((id, i) => [id, i]));
            pageItems = entities.sort((a, b) => (idOrder.get(a.id) ?? 0) - (idOrder.get(b.id) ?? 0));
            nextCursorValue = hasMore ? encodeOffsetCursor(offset + limit) : null;
        } else {
            const queryBuilder = this.postRepository.createQueryBuilder('post')
                .orderBy('post.createdAt', 'DESC')
                .addOrderBy('post.id', 'DESC')
                .take(limit + 1);

            if (authorId) queryBuilder.andWhere('post.authorId = :authorId', { authorId });

            if (tab === 'friends' && friendIds?.length) {
                queryBuilder.andWhere('post.authorId IN (:...friendIds)', { friendIds });
            }

            if (cursor) {
                const cursorData = decodeCursor(cursor);
                queryBuilder.andWhere(
                    '(post.createdAt < :cursorTimestamp OR (post.createdAt = :cursorTimestamp AND post.id < :cursorId))',
                    { cursorTimestamp: new Date(cursorData.timestamp), cursorId: cursorData.id },
                );
            }

            const fetchedRows = await queryBuilder.getMany();
            hasMore = fetchedRows.length > limit;
            pageItems = hasMore ? fetchedRows.slice(0, limit) : fetchedRows;
            nextCursorValue = hasMore ? encodeCursor(pageItems[pageItems.length - 1]) : null;
        }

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
            nextCursor: nextCursorValue,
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
