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
  CommentPage,
  CreatePostBody,
  UpdatePostBody,
  CreateCommentBody,
} from "../../Services/FeedTypes";
import { getAuthIdFromToken } from "./useAuthorProfile";

function feedKey() {
  return ["feed", "posts", getAuthIdFromToken() ?? "anon"] as const;
}
function commentsKey(postId: string) {
  return ["feed", "comments", postId, getAuthIdFromToken() ?? "anon"] as const;
}

export function useFeedPosts(authorId?: string) {
  return useInfiniteQuery<FeedPage>({
    queryKey: authorId ? [...feedKey(), { authorId }] : [...feedKey()],
    queryFn: async ({ pageParam }) => {
      const res = await getFeedPosts({
        limit: 20,
        cursor: pageParam as string | undefined,
        authorId,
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
    }: {
      body: CreatePostBody;
      files?: File[];
    }) => {
      const res = await createPost(body);
      const post = res.data;
      if (files?.length) {
        await uploadAttachments(post.id, files);
      }
      return post;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...feedKey()] });
    },
  });
}

export function useUpdatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdatePostBody }) =>
      updatePost(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...feedKey()] });
    },
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePost(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...feedKey()] });
    },
  });
}

export function useToggleLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => toggleLike(postId),
    onMutate: async (postId) => {
      await qc.cancelQueries({ queryKey: [...feedKey()] });
      const previous = qc.getQueriesData<InfiniteData<FeedPage>>({
        queryKey: [...feedKey()],
      });

      qc.setQueriesData<InfiniteData<FeedPage>>(
        { queryKey: [...feedKey()] },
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
      return { previous };
    },
    onError: (_err, _postId, context) => {
      if (context?.previous) {
        for (const [key, data] of context.previous) {
          qc.setQueryData(key, data);
        }
      }
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: [...feedKey()] });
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
      });
      return res.data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled,
  });
}

export function useCreateComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCommentBody) => createComment(postId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: commentsKey(postId) });
      qc.invalidateQueries({ queryKey: [...feedKey()] });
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

export function useDeleteComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => deleteComment(postId, commentId),
    onMutate: async (commentId) => {
      await qc.cancelQueries({ queryKey: commentsKey(postId) });
      await qc.cancelQueries({ queryKey: [...feedKey()] });

      const prevComments = qc.getQueryData<InfiniteData<CommentPage>>(
        commentsKey(postId)
      );
      const prevFeed = qc.getQueriesData<InfiniteData<FeedPage>>({
        queryKey: [...feedKey()],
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
        { queryKey: [...feedKey()] },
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
      qc.invalidateQueries({ queryKey: commentsKey(postId) });
      qc.invalidateQueries({ queryKey: [...feedKey()] });
    },
  });
}
