import { useParams, useNavigate } from "react-router-dom";
import useUserStore from "../AuthPages/userStore";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { getPost } from "../../Services/FeedService";
import PostCard from "./PostCard";
import FeedSkeleton from "./FeedSkeleton";

class PostNotFoundError extends Error {}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const role = useUserStore((s) => s.user.role);
  const feedPath = role === "COMPANY" ? "/feed" : "/home";
  const validId = !!id && UUID_RE.test(id);

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ["feed", "post", id],
    queryFn: async () => {
      const res = await getPost(id!);
      if ((res.data as { notFound?: boolean })?.notFound) throw new PostNotFoundError();
      return res.data;
    },
    enabled: validId,
    retry: (failureCount, error) => !(error instanceof PostNotFoundError) && failureCount < 1,
    staleTime: 0,
    gcTime: 0,
  });

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <button
        onClick={() => window.history.length > 2 ? navigate(-1) : navigate(feedPath)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {isLoading && <FeedSkeleton />}

      {(isError || !validId) && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 flex flex-col items-center text-center">
          <AlertTriangle className="w-10 h-10 text-global mb-3" />
          <h3 className="text-lg font-semibold text-gray-800 mb-1">Post not found</h3>
          <p className="text-sm text-gray-500">This post may have been deleted.</p>
        </div>
      )}

      {post && <PostCard post={post} defaultShowComments />}
    </div>
  );
}
