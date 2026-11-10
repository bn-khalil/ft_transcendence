import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from 'typeorm';
import { PostEntity } from './posts.entity';
import { UpdatePostDto } from './posts.dto';
import { PostResponse, toPostResponse } from './posts.response';
import { encodeCursor, decodeCursor } from './posts.cursor';
import { FeedPage } from './posts.response';




@Injectable()
export class PostsService {
    constructor(
        @InjectRepository(PostEntity)
        private readonly postRepository: Repository<PostEntity>,
    ) { }


    async getPosts(options: {
        limit: number;
        cursor?: string;
        authorId?: string;
    }): Promise<FeedPage>
    {
        const { limit, cursor, authorId } = options;

        const queryBuilder = this.postRepository
            .createQueryBuilder('post')
            .orderBy('post.createdAt', 'DESC')
            .addOrderBy('post.id', 'DESC')
            .take(limit + 1);

        if (authorId) {
            queryBuilder.andWhere('post.authorId = :authorId', { authorId });
        }

        if (cursor) {
            const cursorData = decodeCursor(cursor);
            queryBuilder.andWhere(
                '(post.createdAt < :cursorTimestamp OR (post.createdAt = :cursorTimestamp AND post.id < :cursorId))',
                {
                    cursorTimestamp: new Date(cursorData.timestamp),
                    cursorId: cursorData.id,
                },
            );
        }

        const fetchedRows = await queryBuilder.getMany();
        const hasMore = fetchedRows.length > limit;
        const pageItems = hasMore ? fetchedRows.slice(0, limit) : fetchedRows;

        return {
            items: pageItems.map(toPostResponse),
            nextCursor: hasMore ? encodeCursor(pageItems[pageItems.length - 1]) : null,
            hasMore,
        };
    }



    async createPost(
        title: string,
        content: string,
        authorId: string,
        authorRole: string | null,
    ): Promise<PostResponse> {
        const newPost = this.postRepository.create({ title, content, authorId, authorRole });
        const saved = await this.postRepository.save(newPost);
        return toPostResponse(saved);
    }

    async getPostById(id: string): Promise<PostResponse> {
        return toPostResponse(await this.findPostOrFail(id));
    }

    async deletePostById(id: string, authorId: string): Promise<void> {
        const post = await this.findPostOrFail(id);
        if (post.authorId !== authorId)
            throw new ForbiddenException('you cannot delete this post');
        await this.postRepository.remove(post);
    }

    async updatePostById(id: string, updatePostDto: UpdatePostDto, authorId: string): Promise<PostResponse> {
        if (updatePostDto.title === undefined && updatePostDto.content === undefined) {
            throw new BadRequestException('Provide title or content');
        }
        const post = await this.findPostOrFail(id);
        if (post.authorId !== authorId) {
            throw new ForbiddenException('you cannot update this post');
        }
        if (updatePostDto.title !== undefined) post.title = updatePostDto.title;
        if (updatePostDto.content !== undefined) post.content = updatePostDto.content;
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
