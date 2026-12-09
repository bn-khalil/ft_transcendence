import { Heart, MessageCircle } from "lucide-react";
import type { FeedPost } from "../../Services/FeedTypes";
import { useToggleLike } from "./useFeedQueries";
import { useFeedNotify } from "./useFeedNotify";
import { getAuthIdFromToken } from "./useAuthorProfile";

interface PostActionsProps {
  post: FeedPost;
  onToggleComments: () => void;
  showComments: boolean;
}

export default function PostActions({ post, onToggleComments, showComments }: PostActionsProps) {
  const likeMutation = useToggleLike();
  const { notify, actorName } = useFeedNotify();
  const authId = getAuthIdFromToken();

  const handleLike = () => {
    likeMutation.mutate(post.id, {
      onSuccess: (response) => {
        const liked = response?.data?.liked;
        if (liked && post.authorId && post.authorId !== authId) {
          notify(post.authorId, post.authorRole, "LIKE_POST", `${actorName} liked your post`, post.id);
        }
      },
    });
  };

  return (
    <div className="flex items-center gap-2 border-t border-[var(--hp-line)] px-4 py-2">
      <button
        type="button" aria-label={`${post.likedByMe ? "Unlike" : "Like"} post, ${post.likeCount} likes`} aria-pressed={post.likedByMe} onClick={handleLike}
        className="inline-flex min-h-10 items-center gap-2 rounded-md px-2.5 text-sm transition-colors hover:bg-[var(--hp-canvas)]"
      >
        <Heart
          className={`w-5 h-5 ${post.likedByMe ? "fill-global text-global" : "text-gray-400"}`}
        />
        <span className={post.likedByMe ? "text-global font-medium" : "text-gray-500"}>
          {post.likeCount}
        </span>
      </button>

      <button
        type="button" aria-label={`Comments, ${post.commentCount}`} aria-expanded={showComments} onClick={onToggleComments}
        className="inline-flex min-h-10 items-center gap-2 rounded-md px-2.5 text-sm text-[var(--hp-muted)] transition-colors hover:bg-[var(--hp-canvas)]"
      >
        <MessageCircle className={`w-5 h-5 ${showComments ? "text-global" : ""}`} />
        <span>{post.commentCount}</span>
      </button>
    </div>
  );
}
