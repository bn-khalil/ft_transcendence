import { CommentEntity } from './comment.entity';

export interface CommentResponse {
  id: string;
  postId: string;
  accountId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export function toCommentResponse(comment: CommentEntity): CommentResponse {
  return {
    id: comment.id,
    postId: comment.postId,
    accountId: comment.accountId,
    content: comment.content,
    createdAt: comment.createdAt.toISOString(),
    updatedAt: comment.updatedAt.toISOString(),
  };
}

export interface CommentPage {
  items: CommentResponse[];
  nextCursor: string | null;
  hasMore: boolean;
}
