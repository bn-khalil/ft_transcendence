export interface FeedComment {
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

export interface FeedAttachment {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
}

export interface FeedPost {
  id: string;
  authorId: string;
  authorRole: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
  recentComments: FeedComment[];
  attachments: FeedAttachment[];
}

export interface FeedPage {
  items: FeedPost[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface CommentPage {
  items: FeedComment[];
  nextCursor: string | null;
  hasMore: boolean;
}

export type FeedTab = 'all' | 'friends' | 'trending';

export interface CreatePostBody {
  content?: string;
}

export interface UpdatePostBody {
  content: string;
}

export interface CreateCommentBody {
  content: string;
  parentId?: string;
}

export interface LikeResponse {
  liked: boolean;
}
