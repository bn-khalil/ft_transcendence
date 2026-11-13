import { useState, useRef, useEffect } from "react";
import {
  Heart,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import type { FeedPost } from "../../Services/FeedTypes";
import { useToggleLike, useDeletePost } from "./useFeedQueries";
import { getAuthIdFromToken } from "./useAuthorProfile";

interface PostActionsProps {
  post: FeedPost;
  onToggleComments: () => void;
  showComments: boolean;
  onEdit: () => void;
}

export default function PostActions({
  post,
  onToggleComments,
  showComments,
  onEdit,
}: PostActionsProps) {
  const authId = getAuthIdFromToken();
  const isOwner = !!post.authorId && post.authorId === authId;

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const likeMutation = useToggleLike();
  const deleteMutation = useDeletePost();

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  const handleLike = () => {
    likeMutation.mutate(post.id);
  };

  const handleDelete = () => {
    deleteMutation.mutate(post.id);
    setConfirmDelete(false);
    setMenuOpen(false);
  };

  return (
    <>
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center gap-5">
          <button
            onClick={handleLike}
            className="flex items-center gap-1.5 text-sm transition-colors hover:text-global"
          >
            <Heart
              className={`w-5 h-5 ${
                post.likedByMe
                  ? "fill-global text-global"
                  : "text-gray-400"
              }`}
            />
            <span
              className={
                post.likedByMe ? "text-global font-medium" : "text-gray-500"
              }
            >
              {post.likeCount}
            </span>
          </button>

          <button
            onClick={onToggleComments}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-global transition-colors"
          >
            <MessageCircle
              className={`w-5 h-5 ${showComments ? "text-global" : ""}`}
            />
            <span>{post.commentCount}</span>
          </button>
        </div>

        {isOwner && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1 text-gray-400 hover:text-gray-600 rounded"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[120px]">
                <button
                  onClick={() => {
                    onEdit();
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Pencil className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Delete post?
            </h3>
            <p className="text-sm text-gray-500 mb-5">
              This will permanently remove your post, its comments, and likes.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-700 rounded disabled:opacity-50"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
