import type { AxiosRequestConfig } from "axios";
import { apiClient } from "./api";
import { serviceFailure } from "../utils/serviceFailure";
import type {
  FeedPage,
  CommentPage,
  FeedPost,
  FeedComment,
  FeedAttachment,
  CreatePostBody,
  UpdatePostBody,
  CreateCommentBody,
  LikeResponse,
} from "./FeedTypes";

async function feedRequest<T>(request: () => Promise<T>): Promise<T> {
  try {
    return await request();
  } catch (error) {
    throw serviceFailure(error);
  }
}

export const getFeedPosts = (params?: {
  limit?: number;
  cursor?: string;
  authorId?: string;
  tab?: string;
}) => feedRequest(() => apiClient.get<FeedPage>("/posts", { params }));

export const getPost = (id: string) =>
  feedRequest(() => apiClient.get<FeedPost>(`/posts/${id}`));

export const createPost = (body: CreatePostBody) =>
  feedRequest(() => apiClient.post<FeedPost>("/posts", body));

export const updatePost = (id: string, body: UpdatePostBody) =>
  feedRequest(() => apiClient.patch<FeedPost>(`/posts/${id}`, body));

export const deletePost = (id: string) =>
  feedRequest(() => apiClient.delete(`/posts/${id}`));

export const toggleLike = (postId: string) =>
  feedRequest(() => apiClient.post<LikeResponse>(`/posts/${postId}/like`));

export const getComments = (
  postId: string,
  params?: { limit?: number; cursor?: string; parentId?: string | null }
) => feedRequest(() => apiClient.get<CommentPage>(`/posts/${postId}/comments`, { params }));

export const createComment = (postId: string, body: CreateCommentBody) =>
  feedRequest(() => apiClient.post<FeedComment>(`/posts/${postId}/comments`, body));

export const updateComment = (postId: string, commentId: string, body: CreateCommentBody) =>
  feedRequest(() => apiClient.patch<FeedComment>(`/posts/${postId}/comments/${commentId}`, body));

export const deleteComment = (postId: string, commentId: string) =>
  feedRequest(() => apiClient.delete(`/posts/${postId}/comments/${commentId}`));

export const uploadAttachments = (postId: string, files: File[], onUploadProgress?: AxiosRequestConfig["onUploadProgress"]) => {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  return feedRequest(() => apiClient.post<FeedAttachment[]>(`/posts/${postId}/attachments`, formData, { onUploadProgress }));
};
