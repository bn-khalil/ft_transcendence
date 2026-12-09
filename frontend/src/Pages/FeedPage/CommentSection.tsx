import { useState, useEffect } from "react";
import { Send, Loader2 } from "lucide-react";
import type { FeedPost } from "../../Services/FeedTypes";
import { usePostComments, useCreateComment } from "./useFeedQueries";
import { useQueryClient } from "@tanstack/react-query";
import { useChat } from "../../context/useChat";
import CommentItem from "./CommentItem";
import { useFeedNotify } from "./useFeedNotify";
import { getAuthIdFromToken } from "./useAuthorProfile";

interface CommentSectionProps {
  post: FeedPost;
}

export default function CommentSection({ post }: CommentSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  const commentsQuery = usePostComments(post.id, expanded);
  const createMutation = useCreateComment(post.id);
  const { notify, actorName } = useFeedNotify();
  const authId = getAuthIdFromToken();
  const { client, socketConnected } = useChat();
  const qc = useQueryClient();

  useEffect(() => {
    if (!client || !socketConnected || !expanded) return;
    const sub = client.subscribe("/user/queue/notifications", (frame) => {
      try {
        const n = JSON.parse(frame.body);
        if (n.type === "COMMENT_POST" && n.link === `/posts/${post.id}`) {
          qc.invalidateQueries({ queryKey: ["feed", "comments", post.id] });
          qc.invalidateQueries({ queryKey: ["feed", "posts"] });
        }
      } catch {
        // Skip malformed notification frames.
      }
    });
    return () => sub.unsubscribe();
  }, [client, socketConnected, expanded, post.id, qc]);

  const handleSubmit = async () => {
    const trimmed = newComment.trim();
    if (!trimmed) return;
    setSubmitError(null);
    try {
      await createMutation.mutateAsync({ content: trimmed });
      setNewComment("");
      if (!expanded) setExpanded(true);
      if (post.authorId && post.authorId !== authId) {
        notify(post.authorId, post.authorRole, "COMMENT_POST", `${actorName} commented on your post`, post.id);
      }
    } catch (err) {
      const msg = typeof err === "object" && err !== null && "message" in err ? err.message : undefined;
      setSubmitError(typeof msg === "string" ? msg : "Failed to post comment.");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const MAX_PREVIEW = 2;

  const allComments = expanded
    ? commentsQuery.data?.pages.flatMap((p) => p.items) ?? []
    : (post.recentComments ?? []).slice(0, MAX_PREVIEW);

  const hasMore = expanded
    ? commentsQuery.hasNextPage
    : post.commentCount > MAX_PREVIEW;

  return (
    <div className="border-t border-[var(--hp-line)] px-4 pt-3 pb-4 sm:px-5">
      <div className="flex gap-2">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a comment..."
          maxLength={1000}
          aria-label="Comment" className="hp-input min-w-0 flex-1 text-sm"
        />
        <button
          onClick={handleSubmit}
          disabled={createMutation.isPending || !newComment.trim()}
          className="hp-icon-button text-[var(--hp-accent-ink)] disabled:opacity-40"
          aria-label="Send comment"
        >
          {createMutation.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </div>

      {submitError && (
        <p className="text-xs text-red-500 mt-1 px-1">{submitError}</p>
      )}

      {allComments.length > 0 && (
        <div className="mt-3 space-y-1">
          {allComments.map((c) => (
            <CommentItem key={c.id} comment={c} postId={post.id} postAuthorId={post.authorId} />
          ))}
        </div>
      )}

      {!expanded && hasMore && (
        <button
          onClick={() => setExpanded(true)}
          className="text-xs text-global hover:text-global-hover mt-2"
        >
          View all {post.commentCount} comments
        </button>
      )}

      {expanded && commentsQuery.hasNextPage && (
        <button
          onClick={() => commentsQuery.fetchNextPage()}
          disabled={commentsQuery.isFetchingNextPage}
          className="text-xs text-global hover:text-global-hover mt-2 disabled:opacity-50"
        >
          {commentsQuery.isFetchingNextPage
            ? "Loading..."
            : "Load more comments"}
        </button>
      )}
    </div>
  );
}
