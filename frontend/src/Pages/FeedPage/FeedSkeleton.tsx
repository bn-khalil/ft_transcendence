function PostCardSkeleton() {
  return (
    <div className="hp-panel p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full hp-skeleton" />
        <div className="flex-1">
          <div className="h-3 hp-skeleton rounded w-32 mb-2" />
          <div className="h-2 hp-skeleton rounded w-20" />
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-3 hp-skeleton rounded w-full" />
        <div className="h-3 hp-skeleton rounded w-4/5" />
        <div className="h-3 hp-skeleton rounded w-3/5" />
      </div>
      <div className="flex gap-4 pt-3 border-t border-gray-100">
        <div className="h-4 hp-skeleton rounded w-16" />
        <div className="h-4 hp-skeleton rounded w-20" />
      </div>
    </div>
  );
}

export default function FeedSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading posts">
      <span className="sr-only">Loading posts</span>
      <PostCardSkeleton />
      <PostCardSkeleton />
      <PostCardSkeleton />
    </div>
  );
}
