import { useState, useEffect, useRef, useCallback } from "react";
import { AlertTriangle, FileText, Loader2, Users, TrendingUp, Globe, ArrowUp } from "lucide-react";
import useUserStore from "../AuthPages/userStore";
import { useChat } from "../../context/ChatProvider";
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
  const isCompany = useUserStore((s) => s.user.role) === "COMPANY";
  const [tab, setTab] = useState<FeedTab>("all");
  const [newPostsAvailable, setNewPostsAvailable] = useState(false);
  const newestPostIdRef = useRef<string | null>(null);
  const qc = useQueryClient();
  const { client, socketConnected } = useChat() as any;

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

  // Refetch feed on mount so counts are fresh after navigating back
  useEffect(() => {
    qc.invalidateQueries({ queryKey: ["feed", "posts"] });
  }, []);

  // Real-time new posts via WebSocket notifications
  useEffect(() => {
    if (!client || !socketConnected) return;
    const sub = client.subscribe("/user/queue/notifications", (frame: any) => {
      try {
        const n = JSON.parse(frame.body);
        if (n.type === "NEW_POST") setNewPostsAvailable(true);
        if (n.type === "LIKE_POST" || n.type === "COMMENT_POST") {
          qc.invalidateQueries({ queryKey: ["feed", "posts"] });
        }
      } catch {}
    });
    return () => sub.unsubscribe();
  }, [client, socketConnected]);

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
        <div className="bg-white border border-gray-100 shadow-sm flex gap-1 rounded-2xl p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-xl transition-all duration-200 cursor-pointer ${
                tab === t.id
                  ? "bg-global text-white shadow-sm"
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
          className="w-full flex items-center justify-center gap-2 py-3 bg-global text-white text-sm font-semibold rounded-2xl shadow-md hover:brightness-105 hover:shadow-lg transition-all duration-200"
        >
          <ArrowUp className="w-4 h-4" />
          New posts available — tap to refresh
        </button>
      )}

      {isLoading && <FeedSkeleton />}

      {isError && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
            <AlertTriangle className="w-7 h-7 text-global" />
          </div>
          <h3 className="text-base font-semibold text-gray-800 mb-1">Failed to load feed</h3>
          <p className="text-sm text-gray-400 mb-5">Something went wrong. Please try again.</p>
          <button
            onClick={() => refetch()}
            className="px-5 py-2 bg-global hover:bg-global-hover text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
          >
            Try Again
          </button>
        </div>
      )}

      {!isLoading && !isError && posts.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-gray-200" />
          </div>
          <h3 className="text-base font-semibold text-gray-700 mb-1">{emptyMessage.title}</h3>
          <p className="text-sm text-gray-400">{emptyMessage.sub}</p>
        </div>
      )}

      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      {hasNextPage && (
        <div className="flex justify-center py-2">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="flex items-center gap-2 px-7 py-2.5 bg-white border border-gray-200 text-gray-600 hover:border-global hover:text-global text-sm font-medium rounded-2xl shadow-sm hover:shadow transition-all duration-150 disabled:opacity-50"
          >
            {isFetchingNextPage
              ? <><Loader2 className="w-4 h-4 animate-spin" />Loading...</>
              : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
