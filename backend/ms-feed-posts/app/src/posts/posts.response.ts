import { CommentResponse } from '../comments/comments.response';
import { AttachmentResponse } from '../attachments/attachments.service';
import { PostEntity } from './posts.entity';

export interface PostResponse {
  id: string;
  authorId: string;
  authorRole: string | null;
  content: string;
  isDraft: boolean;
  createdAt: Date;
  updatedAt: Date;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
  recentComments: CommentResponse[];
  attachments: AttachmentResponse[];
}

export function toPostResponse(
  post: PostEntity,
  likeCount = 0,
  likedByMe = false,
  commentCount = 0,
  recentComments: CommentResponse[] = [],
  attachments: AttachmentResponse[] = [],
): PostResponse {
  return {
    id: post.id,
    authorId: post.authorId,
    authorRole: post.authorRole,
    content: post.content,
    isDraft: post.isDraft,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    likeCount,
    likedByMe,
    commentCount,
    recentComments,
    attachments,
  };
}


export interface FeedPage {
  items: PostResponse[];
  nextCursor: string | null;
  hasMore: boolean;
}
