import { AlertTriangle, FileText, Loader2 } from "lucide-react";
import { useFeedPosts } from "./useFeedQueries";
import PostComposer from "./PostComposer";
import PostCard from "./PostCard";
import FeedSkeleton from "./FeedSkeleton";

export default function FeedPage() {
  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFeedPosts();

  const posts = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <PostComposer />

      {isLoading && <FeedSkeleton />}

      {isError && (
        <div className="bg-white border border-gray-200 p-8 flex flex-col items-center text-center">
          <AlertTriangle className="w-10 h-10 text-global mb-3" />
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            Failed to load feed
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            Something went wrong. Please try again.
          </p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-global hover:bg-global-hover text-white text-sm font-medium rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {!isLoading && !isError && posts.length === 0 && (
        <div className="bg-white border border-gray-200 p-12 flex flex-col items-center text-center">
          <FileText className="w-12 h-12 text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-1">
            No posts yet
          </h3>
          <p className="text-sm text-gray-400">
            Be the first to share something!
          </p>
        </div>
      )}

      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      {hasNextPage && (
        <div className="flex justify-center py-4">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="flex items-center gap-2 px-6 py-2.5 border border-global text-global hover:bg-global hover:text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            {isFetchingNextPage && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {isFetchingNextPage ? "Loading..." : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
