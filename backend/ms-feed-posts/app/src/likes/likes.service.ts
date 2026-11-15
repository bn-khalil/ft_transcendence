import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LikeEntity } from './like.entity';
import { PostEntity } from '../posts/posts.entity';

@Injectable()
export class LikesService {
  constructor(
    @InjectRepository(LikeEntity)
    private readonly likeRepository: Repository<LikeEntity>,
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<PostEntity>,
  ) {}

  async toggleLike(postId: string, accountId: string): Promise<{ liked: boolean; postAuthorId: string; postAuthorRole: string | null }> {
    const post = await this.postRepository.findOneBy({ id: postId });
    if (!post) throw new NotFoundException('Post not found');

    const existing = await this.likeRepository.findOneBy({ postId, accountId });

    if (existing) {
      await this.likeRepository.remove(existing);
      return { liked: false, postAuthorId: post.authorId, postAuthorRole: post.authorRole };
    }

    await this.likeRepository
      .createQueryBuilder()
      .insert()
      .into(LikeEntity)
      .values({ postId, accountId })
      .orIgnore()
      .execute();
    return { liked: true, postAuthorId: post.authorId, postAuthorRole: post.authorRole };
  }
}
