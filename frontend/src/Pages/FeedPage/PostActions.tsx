import { Heart, MessageCircle } from "lucide-react";
import type { FeedPost } from "../../Services/FeedTypes";
import { useToggleLike } from "./useFeedQueries";

interface PostActionsProps {
  post: FeedPost;
  onToggleComments: () => void;
  showComments: boolean;
}

export default function PostActions({ post, onToggleComments, showComments }: PostActionsProps) {
  const likeMutation = useToggleLike();

  return (
    <div className="flex items-center gap-5 px-5 pb-4">
      <button
        onClick={() => likeMutation.mutate(post.id)}
        className="flex items-center gap-1.5 text-sm transition-colors hover:text-global cursor-pointer"
      >
        <Heart
          className={`w-5 h-5 ${post.likedByMe ? "fill-global text-global" : "text-gray-400"}`}
        />
        <span className={post.likedByMe ? "text-global font-medium" : "text-gray-500"}>
          {post.likeCount}
        </span>
      </button>

      <button
        onClick={onToggleComments}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-global transition-colors cursor-pointer"
      >
        <MessageCircle className={`w-5 h-5 ${showComments ? "text-global" : ""}`} />
        <span>{post.commentCount}</span>
      </button>
    </div>
  );
}
