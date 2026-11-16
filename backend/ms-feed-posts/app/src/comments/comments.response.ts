import { CommentEntity } from './comment.entity';

export interface CommentResponse {
  id: string;
  postId: string;
  accountId: string;
  authorRole: string | null;
  parentId: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
  replyCount?: number;
}

export function toCommentResponse(comment: CommentEntity, replyCount?: number): CommentResponse {
  return {
    id: comment.id,
    postId: comment.postId,
    accountId: comment.accountId,
    authorRole: comment.authorRole ?? null,
    parentId: comment.parentId ?? null,
    content: comment.content,
    createdAt: comment.createdAt.toISOString(),
    updatedAt: comment.updatedAt.toISOString(),
    ...(replyCount !== undefined ? { replyCount } : {}),
  };
}

export interface CommentPage {
  items: CommentResponse[];
  nextCursor: string | null;
  hasMore: boolean;
}
