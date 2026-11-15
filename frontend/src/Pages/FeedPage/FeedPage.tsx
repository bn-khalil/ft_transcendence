import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { AlertTriangle, FileText, Loader2, Users, TrendingUp, Globe, ArrowUp } from "lucide-react";
import { useFeedPosts } from "./useFeedQueries";
import { useQueryClient } from "@tanstack/react-query";
import type { FeedTab } from "../../Services/FeedTypes";
import { getFeedPosts } from "../../Services/FeedService";
import PostComposer from "./PostComposer";
import PostCard from "./PostCard";
import FeedSkeleton from "./FeedSkeleton";

const TABS: { id: FeedTab; label: string; icon: React.ReactNode }[] = [
  { id: "all", label: "All", icon: <Globe className="w-4 h-4" /> },
  { id: "friends", label: "Friends", icon: <Users className="w-4 h-4" /> },
  { id: "trending", label: "Trending", icon: <TrendingUp className="w-4 h-4" /> },
];

export default function FeedPage() {
  const { pathname } = useLocation();
  const isCompany = pathname.startsWith("/company/");
  const [tab, setTab] = useState<FeedTab>("all");
  const [newPostsAvailable, setNewPostsAvailable] = useState(false);
  const newestPostIdRef = useRef<string | null>(null);
  const qc = useQueryClient();

  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFeedPosts(tab);

  const posts = data?.pages.flatMap((p) => p.items) ?? [];

  // Track the newest post id once the feed loads
  useEffect(() => {
    const firstId = data?.pages[0]?.items[0]?.id;
    if (firstId && !newestPostIdRef.current) {
      newestPostIdRef.current = firstId;
    }
  }, [data]);

  // Reset indicator when tab changes
  useEffect(() => {
    newestPostIdRef.current = null;
    setNewPostsAvailable(false);
  }, [tab]);

  // Poll for new posts every 60s
  const checkForNewPosts = useCallback(async () => {
    if (!newestPostIdRef.current) return;
    try {
      const res = await getFeedPosts({ limit: 1, tab });
      const latestId = res.data.items[0]?.id;
      if (latestId && latestId !== newestPostIdRef.current) {
        setNewPostsAvailable(true);
      }
    } catch {}
  }, [tab]);

  useEffect(() => {
    const interval = setInterval(checkForNewPosts, 60_000);
    return () => clearInterval(interval);
  }, [checkForNewPosts]);

  const handleRefresh = () => {
    newestPostIdRef.current = null;
    setNewPostsAvailable(false);
    qc.invalidateQueries({ queryKey: ["feed", "posts"] });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const emptyMessage =
    tab === "friends"
      ? { title: "No posts from friends yet", sub: "Connect with people to see their posts here!" }
      : tab === "trending"
      ? { title: "Nothing trending right now", sub: "Check back later as posts gain engagement!" }
      : { title: "No posts yet", sub: "Be the first to share something!" };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <PostComposer />

      {/* Tab bar — hidden on company pages */}
      {!isCompany && (
        <div className="bg-white border border-gray-200 flex rounded-lg overflow-hidden">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                tab === t.id
                  ? "bg-global text-white"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      )}

      {newPostsAvailable && (
        <button
          onClick={handleRefresh}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-global text-white text-sm font-medium rounded-lg shadow-sm hover:bg-global-hover transition-colors animate-pulse"
        >
          <ArrowUp className="w-4 h-4" />
          New posts available — click to refresh
        </button>
      )}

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
            {emptyMessage.title}
          </h3>
          <p className="text-sm text-gray-400">{emptyMessage.sub}</p>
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
