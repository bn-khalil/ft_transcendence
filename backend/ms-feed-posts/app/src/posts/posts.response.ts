import { CommentResponse } from '../comments/comments.response';
import { PostEntity } from './posts.entity';

// Explicit response shape returned by the API. Keeps internal entity details
// (relations, lazy fields) out of the HTTP contract.
export interface PostResponse {
  id: string;
  authorId: string | null;
  authorRole: string | null;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
  recentComments: CommentResponse[];
}

export function toPostResponse(
  post: PostEntity,
  likeCount = 0,
  likedByMe = false,
  commentCount = 0,
  recentComments: CommentResponse[] = [],
): PostResponse {
  return {
    id: post.id,
    authorId: post.authorId,
    authorRole: post.authorRole,
    title: post.title,
    content: post.content,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    likeCount,
    likedByMe,
    commentCount,
    recentComments,
  };
}


export interface FeedPage {
  items: PostResponse[];
  nextCursor: string | null;
  hasMore: boolean;
}
