import type { AxiosRequestConfig } from "axios";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import {
  getFeedPosts,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
  getComments,
  createComment,
  updateComment,
  deleteComment,
  uploadAttachments,
} from "../../Services/FeedService";
import type {
  FeedPage,
  FeedPost,
  FeedTab,
  CommentPage,
  CreatePostBody,
  UpdatePostBody,
  CreateCommentBody,
} from "../../Services/FeedTypes";
import { getAuthIdFromToken } from "./useAuthorProfile";

function feedKey(tab?: FeedTab) {
  const base = ["feed", "posts", getAuthIdFromToken() ?? "anon"] as const;
  return tab ? ([...base, tab] as const) : base;
}
function commentsKey(postId: string) {
  return ["feed", "comments", postId, getAuthIdFromToken() ?? "anon"] as const;
}

export function useFeedPosts(tab: FeedTab = "all", authorId?: string) {
  return useInfiniteQuery<FeedPage>({
    queryKey: authorId ? [...feedKey(tab), { authorId }] : [...feedKey(tab)],
    queryFn: async ({ pageParam }) => {
      const res = await getFeedPosts({
        limit: 20,
        cursor: pageParam as string | undefined,
        authorId,
        tab,
      });
      return res.data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      body,
      files,
      onUploadProgress,
      onAttachmentsUploaded,
    }: {
      body: CreatePostBody;
      files?: File[];
      onUploadProgress?: AxiosRequestConfig["onUploadProgress"];
      onAttachmentsUploaded?: () => Promise<void>;
    }) => {
      const res = await createPost(body);
      const post = res.data;
      if (files?.length) {
        try {
          await uploadAttachments(post.id, files, onUploadProgress);
        } catch (err) {
          // A media-only post has no visible content yet, so remove the empty
          // draft. A text post is already valid: keep it and report the
          // attachment failure instead of discarding the user's text.
          if (!body.content?.trim()) {
            await deletePost(post.id).catch(() => {});
            throw err;
          }
          return { post, attachmentError: err };
        }
        await onAttachmentsUploaded?.();
      }
      return { post };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["feed", "posts"] });
    },
  });
}

export function useUpdatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdatePostBody }) =>
      updatePost(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["feed", "posts"] });
    },
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePost(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["feed", "posts"] });
    },
  });
}

export function useToggleLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => toggleLike(postId),
    onMutate: async (postId) => {
      await qc.cancelQueries({ queryKey: ["feed", "posts"] });
      await qc.cancelQueries({ queryKey: ["feed", "post", postId] });
      const previous = qc.getQueriesData<InfiniteData<FeedPage>>({
        queryKey: ["feed", "posts"],
      });
      const previousPost = qc.getQueryData<FeedPost>(["feed", "post", postId]);

      qc.setQueriesData<InfiniteData<FeedPage>>(
        { queryKey: ["feed", "posts"] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              items: page.items.map((post) =>
                post.id === postId
                  ? {
                      ...post,
                      likedByMe: !post.likedByMe,
                      likeCount: post.likedByMe
                        ? post.likeCount - 1
                        : post.likeCount + 1,
                    }
                  : post
              ),
            })),
          };
        }
      );

      qc.setQueryData<FeedPost>(["feed", "post", postId], (old) =>
        old
          ? {
              ...old,
              likedByMe: !old.likedByMe,
              likeCount: old.likedByMe ? old.likeCount - 1 : old.likeCount + 1,
            }
          : old
      );

      return { previous, previousPost };
    },
    onError: (_err, postId, context) => {
      if (context?.previous) {
        for (const [key, data] of context.previous) {
          qc.setQueryData(key, data);
        }
      }
      if (context?.previousPost) {
        qc.setQueryData(["feed", "post", postId], context.previousPost);
      }
    },
    onSettled: (_data, _err, postId) => {
      qc.invalidateQueries({ queryKey: ["feed", "posts"] });
      qc.invalidateQueries({ queryKey: ["feed", "post", postId] });
    },
  });
}

export function usePostComments(postId: string, enabled: boolean) {
  return useInfiniteQuery<CommentPage>({
    queryKey: commentsKey(postId),
    queryFn: async ({ pageParam }) => {
      const res = await getComments(postId, {
        limit: 20,
        cursor: pageParam as string | undefined,
        parentId: null,
      });
      return res.data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled,
  });
}

export function useCommentReplies(postId: string, commentId: string, enabled: boolean) {
  return useInfiniteQuery<CommentPage>({
    queryKey: ["feed", "replies", commentId, getAuthIdFromToken() ?? "anon"],
    queryFn: async ({ pageParam }) => {
      const res = await getComments(postId, {
        limit: 20,
        cursor: pageParam as string | undefined,
        parentId: commentId,
      });
      return res.data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled,
  });
}

export function useCreateComment(postId: string, parentId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCommentBody) =>
      createComment(postId, { ...body, ...(parentId ? { parentId } : {}) }),
    onSuccess: () => {
      if (parentId) {
        qc.invalidateQueries({ queryKey: ["feed", "replies", parentId] });
      }
      qc.invalidateQueries({ queryKey: commentsKey(postId) });
      qc.invalidateQueries({ queryKey: ["feed", "posts"] });
    },
  });
}

export function useUpdateComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      commentId,
      body,
    }: {
      commentId: string;
      body: CreateCommentBody;
    }) => updateComment(postId, commentId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: commentsKey(postId) });
    },
  });
}

export function useDeleteComment(postId: string, parentId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => deleteComment(postId, commentId),
    onMutate: async (commentId) => {
      await qc.cancelQueries({ queryKey: commentsKey(postId) });
      await qc.cancelQueries({ queryKey: ["feed", "posts"] });

      const prevComments = qc.getQueryData<InfiniteData<CommentPage>>(
        commentsKey(postId)
      );
      const prevFeed = qc.getQueriesData<InfiniteData<FeedPage>>({
        queryKey: ["feed", "posts"],
      });

      qc.setQueryData<InfiniteData<CommentPage>>(
        commentsKey(postId),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              items: page.items.filter((c) => c.id !== commentId),
            })),
          };
        }
      );

      qc.setQueriesData<InfiniteData<FeedPage>>(
        { queryKey: ["feed", "posts"] },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              items: page.items.map((post) =>
                post.id === postId
                  ? {
                      ...post,
                      commentCount: Math.max(0, post.commentCount - 1),
                      recentComments: post.recentComments.filter(
                        (c) => c.id !== commentId
                      ),
                    }
                  : post
              ),
            })),
          };
        }
      );

      return { prevComments, prevFeed };
    },
    onError: (_err, _commentId, context) => {
      if (context?.prevComments) {
        qc.setQueryData(commentsKey(postId), context.prevComments);
      }
      if (context?.prevFeed) {
        for (const [key, data] of context.prevFeed) {
          qc.setQueryData(key, data);
        }
      }
    },
    onSettled: () => {
      if (parentId) {
        qc.invalidateQueries({ queryKey: ["feed", "replies", parentId] });
      }
      qc.invalidateQueries({ queryKey: commentsKey(postId) });
      qc.invalidateQueries({ queryKey: ["feed", "posts"] });
    },
  });
}
