import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CommentEntity } from './comment.entity';
import { PostEntity } from '../posts/posts.entity';
import { isUUID } from 'class-validator';
import { CommentResponse, CommentPage, toCommentResponse } from './comments.response';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<PostEntity>,
  ) {}

  async createComment(postId: string, accountId: string, content: string): Promise<CommentResponse & { postAuthorId: string }> {
    const post = await this.postRepository.findOneBy({ id: postId });
    if (!post) throw new NotFoundException('Post not found');

    const comment = this.commentRepository.create({ postId, accountId, content });
    const savedComment = await this.commentRepository.save(comment);
    return { ...toCommentResponse(savedComment), postAuthorId: post.authorId };
  }

  async getComments(postId: string, limit: number, cursor?: string): Promise<CommentPage> {
    const post = await this.postRepository.findOneBy({ id: postId });
    if (!post) throw new NotFoundException('Post not found');

    const queryBuilder = this.commentRepository.createQueryBuilder('comment')
      .where('comment.postId = :postId', { postId })
      .orderBy('comment.createdAt', 'DESC')
      .addOrderBy('comment.id', 'DESC')
      .take(limit + 1);

    if (cursor) {
      const cursorData = this.decodeCursor(cursor);
      queryBuilder.andWhere(
        '(comment.createdAt < :cursorTimestamp OR (comment.createdAt = :cursorTimestamp AND comment.id < :cursorId))',
        { cursorTimestamp: new Date(cursorData.timestamp), cursorId: cursorData.id },
      );
    }

    const fetchedRows = await queryBuilder.getMany();
    const hasMore = fetchedRows.length > limit;
    const pageItems = hasMore ? fetchedRows.slice(0, limit) : fetchedRows;

    return {
      items: pageItems.map(toCommentResponse),
      nextCursor: hasMore ? this.encodeCursor(pageItems[pageItems.length - 1]) : null,
      hasMore,
    };
  }

  async getLatestComments(postId: string, limit = 3): Promise<CommentResponse[]> {
    const latestComments = await this.commentRepository.find({
      where: { postId },
      order: { createdAt: 'DESC', id: 'DESC' },
      take: limit,
    });
    return latestComments.map(toCommentResponse);
  }

  async updateComment(commentId: string, accountId: string, content: string): Promise<CommentResponse> {
    const comment = await this.findCommentOrFail(commentId);
    if (!comment.accountId || !accountId || comment.accountId !== accountId)
      throw new ForbiddenException('You cannot edit this comment');

    comment.content = content;
    const updatedComment = await this.commentRepository.save(comment);
    return toCommentResponse(updatedComment);
  }

  async deleteComment(commentId: string, accountId: string, postId?: string): Promise<void> {
    const comment = await this.findCommentOrFail(commentId);

    const isCommentOwner = !!comment.accountId && !!accountId && comment.accountId === accountId;

    let isPostOwner = false;
    if (!isCommentOwner && postId) {
      const post = await this.postRepository.findOneBy({ id: postId });
      isPostOwner = !!post && !!post.authorId && !!accountId && post.authorId === accountId;
    }

    if (!isCommentOwner && !isPostOwner)
      throw new ForbiddenException('You cannot delete this comment');

    await this.commentRepository.remove(comment);
  }

  async getCommentCount(postId: string): Promise<number> {
    return this.commentRepository.count({ where: { postId } });
  }

  async getBulkCommentCounts(postIds: string[]): Promise<Map<string, number>> {
    const commentCountRows = await this.commentRepository
      .createQueryBuilder('comment')
      .select('comment.postId', 'postId')
      .addSelect('COUNT(*)::int', 'count')
      .where('comment.postId IN (:...postIds)', { postIds })
      .groupBy('comment.postId')
      .getRawMany<{ postId: string; count: number }>();

    return new Map(commentCountRows.map(row => [row.postId, row.count]));
  }

  async getBulkRecentComments(postIds: string[]): Promise<Map<string, CommentResponse[]>> {
    const rankedComments = await this.commentRepository
      .createQueryBuilder('comment')
      .select('comment')
      .addSelect(
        'ROW_NUMBER() OVER (PARTITION BY comment."postId" ORDER BY comment."createdAt" DESC, comment.id DESC)',
        'rowNumber',
      )
      .where('comment.postId IN (:...postIds)', { postIds })
      .getRawAndEntities();

    const recentCommentsByPostId = new Map<string, CommentResponse[]>();
    for (let index = 0; index < rankedComments.raw.length; index++) {
      const rawRow = rankedComments.raw[index];
      if (parseInt(rawRow.rowNumber, 10) > 3) continue;

      const commentEntity = rankedComments.entities[index];
      const postComments = recentCommentsByPostId.get(commentEntity.postId) ?? [];
      postComments.push(toCommentResponse(commentEntity));
      recentCommentsByPostId.set(commentEntity.postId, postComments);
    }

    return recentCommentsByPostId;
  }

  private async findCommentOrFail(commentId: string): Promise<CommentEntity> {
    const comment = await this.commentRepository.findOneBy({ id: commentId });
    if (!comment) throw new NotFoundException('Comment not found');
    return comment;
  }

  private encodeCursor(comment: CommentEntity): string {
    const payload = JSON.stringify({ timestamp: comment.createdAt.getTime(), id: comment.id });
    return Buffer.from(payload, 'utf8').toString('base64url');
  }

  private decodeCursor(cursorToken: string): { timestamp: number; id: string } {
    try {
      const json = Buffer.from(cursorToken, 'base64url').toString('utf8');
      const parsed = JSON.parse(json);
      if (
        typeof parsed.timestamp !== 'number' ||
        !Number.isFinite(parsed.timestamp) ||
        !isUUID(parsed.id)
      )
        throw new Error();
      return { timestamp: parsed.timestamp, id: parsed.id };
    } catch {
      throw new BadRequestException('Invalid cursor');
    }
  }
}
