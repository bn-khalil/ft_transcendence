import { useState, useEffect, useRef } from "react";
import { AlertTriangle, FileText, Loader2, Users, TrendingUp, Globe, ArrowUp, ArrowUpRight, Briefcase, ClipboardList, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import useUserStore from "../AuthPages/userStore";
import { useChat } from "../../context/useChat";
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
  const feedHeadingRef = useRef<HTMLHeadingElement>(null);
  const newestPostIdRef = useRef<string | null>(null);
  const qc = useQueryClient();
  const { client, socketConnected } = useChat();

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

  useEffect(() => {
    const firstId = data?.pages[0]?.items[0]?.id;
    if (firstId && !newestPostIdRef.current) {
      newestPostIdRef.current = firstId;
    }
  }, [data]);

  function selectTab(next: FeedTab) {
    if (next === tab) return;
    newestPostIdRef.current = null;
    setNewPostsAvailable(false);
    setTab(next);
  }

  useEffect(() => {
    let active = true;
    const interval = setInterval(async () => {
      const previousId = newestPostIdRef.current;
      if (!previousId) return;
      try {
        const { data: latest } = await getFeedPosts({ limit: 1, tab });
        if (active && newestPostIdRef.current === previousId && latest.items[0]?.id && latest.items[0].id !== previousId) {
          setNewPostsAvailable(true);
        }
      } catch {
        // A later refresh can recover without replacing posts already loaded.
      }
    }, 60_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [tab]);

  useEffect(() => {
    if (!client || !socketConnected) return;
    const sub = client.subscribe("/user/queue/notifications", (frame) => {
      try {
        const n = JSON.parse(frame.body);
        if (n.type === "NEW_POST") setNewPostsAvailable(true);
        if (n.type === "LIKE_POST" || n.type === "COMMENT_POST") {
          qc.invalidateQueries({ queryKey: ["feed", "posts"] });
        }
      } catch {
        // Skip malformed notification frames.
      }
    });
    return () => sub.unsubscribe();
  }, [client, socketConnected, qc]);

  const handleRefresh = () => {
    newestPostIdRef.current = null;
    setNewPostsAvailable(false);
    qc.invalidateQueries({ queryKey: ["feed", "posts"] });
    feedHeadingRef.current?.scrollIntoView({ block: "start" });
  };

  const emptyMessage =
    tab === "friends"
      ? { title: "No posts from friends yet", sub: "Connect with people to see their posts here." }
      : tab === "trending"
      ? { title: "Nothing trending right now", sub: "Popular discussions will appear here." }
      : { title: "No posts yet", sub: "Share the first update with your network." };


  const workspaceLinks = isCompany ? [
    [Briefcase, "Job listings", "/company/offers"],
    [ClipboardList, "Review applications", "/applications"],
  ] as const : [
    [Briefcase, "Find jobs", "/jobs"],
    [ClipboardList, "Track applications", "/@me/applications"],
    [MessageSquare, "Messages", "/@me/chats"],
  ] as const;

  return (
    <section className="mx-auto max-w-6xl min-w-0 px-4 py-6 sm:px-7 sm:py-9" aria-labelledby="feed-heading">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hp-line)] pb-5">
        <div>
          <h1 ref={feedHeadingRef} id="feed-heading" className="hp-heading text-[clamp(2.2rem,4vw,3.45rem)]">Network feed</h1>
          <p className="mt-1.5 text-sm text-[var(--hp-muted)]">Updates and conversations from the HirePath community.</p>
        </div>
        <Link to={isCompany ? "/company/followers" : "/@me/mynetwork/followers"} className="hp-secondary">
          <Users size={16} aria-hidden="true" /> {isCompany ? "View followers" : "Find people"}
        </Link>
      </header>
      {!isCompany && (
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter posts">
          {TABS.map(({ id, label, icon }) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => selectTab(id)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-md border px-3 text-sm font-semibold transition-colors ${
                tab === id ? "border-[var(--hp-accent-ink)] bg-[var(--hp-accent-wash)] text-[var(--hp-accent-ink)]" : "border-[var(--hp-line)] bg-white text-[var(--hp-muted)] hover:text-[var(--hp-ink)]"
              }`}>
              <span aria-hidden="true">{icon}</span>{label}
            </button>
          ))}
        </div>
      )}
      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_15.75rem] xl:gap-8">
      <div className="min-w-0">
        <PostComposer />
        <div className="mt-5 space-y-3.5">
        {newPostsAvailable && (
          <button type="button" onClick={handleRefresh} className="hp-secondary border-global/35 text-[var(--hp-accent-ink)]">
            <ArrowUp size={16} aria-hidden="true" /> Show new posts
          </button>
        )}

        {isLoading && <FeedSkeleton />}

        {isError && !posts.length && (
          <div role="alert" className="hp-panel p-6 sm:p-8">
            <AlertTriangle size={22} className="mb-3 text-red-700" aria-hidden="true" />
            <h2 className="text-lg font-semibold">Could not load the feed</h2>
            <button type="button" onClick={() => void refetch()} className="hp-secondary mt-4">Try again</button>
          </div>
        )}

        {!isLoading && !isError && posts.length === 0 && (
          <div className="hp-panel px-6 py-10">
            <FileText size={22} className="mb-3 text-[var(--hp-muted)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold">{emptyMessage.title}</h2>
            <p className="mt-1 text-sm text-[var(--hp-muted)]">{emptyMessage.sub}</p>
            {tab === "friends" && <Link className="hp-secondary mt-4" to="/@me/mynetwork/followers">Find people</Link>}
          </div>
        )}

        {posts.map((post) => <PostCard key={post.id} post={post} />)}

        {isFetchingNextPage === false && isError && posts.length > 0 && (
          <p role="alert" className="hp-panel px-4 py-3 text-sm text-[var(--hp-danger)]">Couldn’t load more posts. Try again.</p>
        )}
        {hasNextPage && (
          <div className="flex justify-center pt-2">
            <button type="button" onClick={() => void fetchNextPage()} disabled={isFetchingNextPage} className="hp-secondary">
              {isFetchingNextPage ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Loading…</> : "Load more"}
            </button>
          </div>
        )}
        </div>
      </div>
      <nav aria-label="From your workspace" className="self-start overflow-hidden rounded-[var(--hp-radius)] border border-[var(--hp-line)] bg-[var(--hp-surface)] px-4 pb-3 xl:sticky xl:top-7">
        <h2 className="border-b border-[var(--hp-line)] py-3 text-base font-bold">From your workspace</h2>
        {workspaceLinks.map(([Icon, label, href]) => (
          <Link key={String(href)} to={String(href)} className="my-1 flex min-h-10 items-center gap-2 rounded px-1 text-sm font-semibold hover:bg-[var(--hp-accent-wash)]">
            <Icon size={16} aria-hidden="true" /> {label} <ArrowUpRight size={14} aria-hidden="true" className="ml-auto text-[var(--hp-accent-ink)]" />
          </Link>
        ))}
      </nav>
      </div>
    </section>
  );
}
