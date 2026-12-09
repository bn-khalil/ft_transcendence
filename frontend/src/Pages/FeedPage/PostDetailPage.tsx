import { useParams, useNavigate } from "react-router-dom";
import useUserStore from "../AuthPages/userStore";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { getPost } from "../../Services/FeedService";
import PostCard from "./PostCard";
import FeedSkeleton from "./FeedSkeleton";

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const role = useUserStore((s) => s.user.role);
  const feedPath = role === "COMPANY" ? "/feed" : "/home";

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ["feed", "post", id],
    queryFn: async () => {
      const res = await getPost(id!);
      return res.data;
    },
    enabled: !!id,
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-7 sm:px-8 sm:py-10">
      <button
        onClick={() => window.history.length > 2 ? navigate(-1) : navigate(feedPath)}
        className="hp-secondary"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to feed
      </button>

      {isLoading && <FeedSkeleton />}

      {isError && (
        <div className="hp-panel p-8">
          <AlertTriangle className="w-10 h-10 text-[var(--hp-accent-ink)] mb-3" />
          <h3 className="text-lg font-semibold text-gray-800 mb-1">Post not found</h3>
          <p className="text-sm text-gray-500">This post may have been deleted.</p>
        </div>
      )}

      {post && <PostCard post={post} defaultShowComments />}
    </div>
  );
}
