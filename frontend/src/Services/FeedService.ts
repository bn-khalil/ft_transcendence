import { apiClient } from "./api";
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

export const getFeedPosts = async (params?: {
  limit?: number;
  cursor?: string;
  authorId?: string;
}) => {
  try {
    const response = await apiClient.get<FeedPage>("/posts", { params });
    return response;
  } catch (error: any) {
    throw error.response?.data || "Internal Server Error";
  }
};

export const getPost = async (id: string) => {
  try {
    const response = await apiClient.get<FeedPost>(`/posts/${id}`);
    return response;
  } catch (error: any) {
    throw error.response?.data || "Internal Server Error";
  }
};

export const createPost = async (body: CreatePostBody) => {
  try {
    const response = await apiClient.post<FeedPost>("/posts", body);
    return response;
  } catch (error: any) {
    throw error.response?.data || "Internal Server Error";
  }
};

export const updatePost = async (id: string, body: UpdatePostBody) => {
  try {
    const response = await apiClient.patch<FeedPost>(`/posts/${id}`, body);
    return response;
  } catch (error: any) {
    throw error.response?.data || "Internal Server Error";
  }
};

export const deletePost = async (id: string) => {
  try {
    const response = await apiClient.delete(`/posts/${id}`);
    return response;
  } catch (error: any) {
    throw error.response?.data || "Internal Server Error";
  }
};

export const toggleLike = async (postId: string) => {
  try {
    const response = await apiClient.post<LikeResponse>(
      `/posts/${postId}/like`
    );
    return response;
  } catch (error: any) {
    throw error.response?.data || "Internal Server Error";
  }
};

export const getComments = async (
  postId: string,
  params?: { limit?: number; cursor?: string }
) => {
  try {
    const response = await apiClient.get<CommentPage>(
      `/posts/${postId}/comments`,
      { params }
    );
    return response;
  } catch (error: any) {
    throw error.response?.data || "Internal Server Error";
  }
};

export const createComment = async (
  postId: string,
  body: CreateCommentBody
) => {
  try {
    const response = await apiClient.post<FeedComment>(
      `/posts/${postId}/comments`,
      body
    );
    return response;
  } catch (error: any) {
    throw error.response?.data || "Internal Server Error";
  }
};

export const updateComment = async (
  postId: string,
  commentId: string,
  body: CreateCommentBody
) => {
  try {
    const response = await apiClient.patch<FeedComment>(
      `/posts/${postId}/comments/${commentId}`,
      body
    );
    return response;
  } catch (error: any) {
    throw error.response?.data || "Internal Server Error";
  }
};

export const deleteComment = async (postId: string, commentId: string) => {
  try {
    const response = await apiClient.delete(
      `/posts/${postId}/comments/${commentId}`
    );
    return response;
  } catch (error: any) {
    throw error.response?.data || "Internal Server Error";
  }
};

export const uploadAttachments = async (postId: string, files: File[]) => {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  try {
    const response = await apiClient.post<FeedAttachment[]>(
      `/posts/${postId}/attachments`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response;
  } catch (error: any) {
    throw error.response?.data || "Internal Server Error";
  }
};
