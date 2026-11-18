import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Check,
  X,
  User,
  Building2,
  CornerDownRight,
  Send,
  Loader2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { FeedComment } from "../../Services/FeedTypes";
import { useUpdateComment, useDeleteComment, useCreateComment, useCommentReplies } from "./useFeedQueries";
import { useAuthorProfile, getAuthIdFromToken } from "./useAuthorProfile";
import { useFeedNotify } from "./useFeedNotify";

interface CommentItemProps {
  comment: FeedComment;
  postId: string;
  postAuthorId: string;
  isReply?: boolean;
}

export default function CommentItem({
  comment,
  postId,
  postAuthorId,
  isReply = false,
}: CommentItemProps) {
  const authId = getAuthIdFromToken();
  const { notify, actorName } = useFeedNotify();
  const isCommentOwner = !!comment.accountId && comment.accountId === authId;
  const isPostOwner = !!postAuthorId && postAuthorId === authId;
  const canEdit = isCommentOwner;
  const canDelete = isCommentOwner || isPostOwner;

  const navigate = useNavigate();
  const author = useAuthorProfile(comment.accountId, comment.authorRole ?? null);
  const goToProfile = () => { if (author?.profileUrl) navigate(author.profileUrl); };

  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [replying, setReplying] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [showReplies, setShowReplies] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; right: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const replyInputRef = useRef<HTMLInputElement>(null);

  const updateMutation = useUpdateComment(postId);
  const deleteMutation = useDeleteComment(postId, comment.parentId ?? undefined);
  const replyMutation = useCreateComment(postId, comment.id);
  const repliesQuery = useCommentReplies(postId, comment.id, showReplies);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current && !menuRef.current.contains(target) &&
        (!dropdownRef.current || !dropdownRef.current.contains(target))
      ) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const reposition = () => {
      const rect = menuBtnRef.current?.getBoundingClientRect();
      if (rect) setMenuPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
    };
    reposition();
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [menuOpen]);

  const toggleMenu = () => {
    if (!menuOpen) {
      const rect = menuBtnRef.current?.getBoundingClientRect();
      if (rect) setMenuPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
    }
    setMenuOpen((o) => !o);
  };

  useEffect(() => {
    if (replying) replyInputRef.current?.focus();
  }, [replying]);

  if (author?.isDeleted) return null;

  const handleSave = async () => {
    const trimmed = editContent.trim();
    if (!trimmed || trimmed === comment.content) {
      setEditing(false);
      return;
    }
    setEditError(null);
    try {
      await updateMutation.mutateAsync({ commentId: comment.id, body: { content: trimmed } });
      setEditing(false);
    } catch (err: any) {
      const msg = err?.message || err?.response?.data?.message;
      setEditError(typeof msg === "string" ? msg : "Failed to save. Try again.");
    }
  };

  const handleDelete = () => {
    deleteMutation.mutate(comment.id);
    setConfirmDelete(false);
    setMenuOpen(false);
  };

  const handleReplySubmit = async () => {
    const trimmed = replyContent.trim();
    if (!trimmed) return;
    setReplyError(null);
    try {
      await replyMutation.mutateAsync({ content: trimmed });
      setReplyContent("");
      setReplying(false);
      setShowReplies(true);
      if (comment.accountId && comment.accountId !== authId && comment.accountId !== postAuthorId) {
        notify(comment.accountId, comment.authorRole ?? null, "REPLY_COMMENT", `${actorName} replied to your comment`, postId);
      }
    } catch (err: any) {
      const msg = err?.message || err?.response?.data?.message;
      setReplyError(typeof msg === "string" ? msg : "Failed to post reply. Try again.");
    }
  };

  const handleReplyKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleReplySubmit();
    }
    if (e.key === "Escape") {
      setReplying(false);
      setReplyContent("");
    }
  };

  const replyCount = comment.replyCount ?? 0;
  const replies = repliesQuery.data?.pages.flatMap((p) => p.items) ?? [];

  const timeAgo = formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true });
  const wasEdited =
    new Date(comment.updatedAt).getTime() - new Date(comment.createdAt).getTime() > 1000;

  return (
    <div className={isReply ? "ml-10" : ""}>
      <div className="flex gap-3 py-2 group">
        <button onClick={goToProfile} className="shrink-0 cursor-pointer">
          {author?.image ? (
            <img
              src={author.image}
              alt=""
              className={`w-7 h-7 rounded-full object-cover ring-2 ${
                author.role === "COMPANY" ? "ring-blue-500" : "ring-global"
              }`}
            />
          ) : (
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center ring-2 ${
                author?.role === "COMPANY"
                  ? "bg-blue-100 ring-blue-500"
                  : "bg-gray-200 ring-global"
              }`}
            >
              {author?.role === "COMPANY" ? (
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
              ) : (
                <User className="w-3.5 h-3.5 text-gray-500" />
              )}
            </div>
          )}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <button onClick={goToProfile} className="font-medium text-gray-700 hover:underline cursor-pointer">
              {author?.name ?? comment.accountId.slice(0, 8)}
            </button>
            <span>&middot;</span>
            <span>{timeAgo}</span>
            {wasEdited && <span className="italic">(edited)</span>}

            {(canEdit || canDelete) && !editing && (
              <div className="relative ml-auto" ref={menuRef}>
                <button
                  ref={menuBtnRef}
                  onClick={toggleMenu}
                  className="p-0.5 text-gray-300 hover:text-gray-500 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {menuOpen && menuPos && createPortal(
                  <div
                    ref={dropdownRef}
                    style={{ position: "fixed", top: menuPos.top, right: menuPos.right }}
                    className="bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[110px]"
                  >
                    {canEdit && (
                      <button
                        onClick={() => { setEditing(true); setMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => { setConfirmDelete(true); setMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    )}
                  </div>,
                  document.body
                )}
              </div>
            )}
          </div>

          {editing ? (
            <div className="mt-1">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                maxLength={1000}
                rows={2}
                className="w-full border border-gray-300 rounded p-2 text-sm outline-none focus:border-global resize-none"
              />
              {editError && <p className="text-xs text-red-500 mt-1">{editError}</p>}
              <div className="flex gap-2 mt-1">
                <button
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                  className="flex items-center gap-1 text-xs text-global hover:text-global-hover disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" /> Save
                </button>
                <button
                  onClick={() => { setEditing(false); setEditContent(comment.content); }}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-700 mt-0.5 whitespace-pre-wrap break-words">
              {comment.content}
            </p>
          )}

          {!isReply && !editing && (
            <div className="flex items-center gap-3 mt-1">
              <button
                onClick={() => setReplying(!replying)}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-global transition-colors"
              >
                <CornerDownRight className="w-3 h-3" /> Reply
              </button>
              {replyCount > 0 && (
                <button
                  onClick={() => setShowReplies(!showReplies)}
                  className="text-xs text-global hover:text-global-hover"
                >
                  {showReplies
                    ? "Hide replies"
                    : `View ${replyCount} ${replyCount === 1 ? "reply" : "replies"}`}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {replying && (
        <div className="ml-10 pb-2">
          {replyError && <p className="text-xs text-red-500 mb-1">{replyError}</p>}
          <div className="flex gap-2">
          <input
            ref={replyInputRef}
            type="text"
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            onKeyDown={handleReplyKeyDown}
            placeholder={`Reply to ${author?.name ?? "comment"}...`}
            maxLength={1000}
            className="flex-1 border border-gray-200 rounded-full px-3 py-1.5 text-sm outline-none focus:border-global"
          />
          <button
            onClick={handleReplySubmit}
            disabled={replyMutation.isPending || !replyContent.trim()}
            className="p-1.5 text-global hover:text-global-hover disabled:opacity-40"
            aria-label="Send reply"
          >
            {replyMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => { setReplying(false); setReplyContent(""); }}
            className="p-1.5 text-gray-400 hover:text-gray-600"
            aria-label="Cancel reply"
          >
            <X className="w-4 h-4" />
          </button>
          </div>
        </div>
      )}

      {showReplies && (
        <div className="space-y-0">
          {repliesQuery.isLoading && (
            <div className="ml-10 py-2 flex items-center gap-2 text-xs text-gray-400">
              <Loader2 className="w-3 h-3 animate-spin" /> Loading replies...
            </div>
          )}
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postId={postId}
              postAuthorId={postAuthorId}
              isReply
            />
          ))}
          {repliesQuery.hasNextPage && (
            <button
              onClick={() => repliesQuery.fetchNextPage()}
              disabled={repliesQuery.isFetchingNextPage}
              className="ml-10 text-xs text-global hover:text-global-hover mt-1 disabled:opacity-50"
            >
              {repliesQuery.isFetchingNextPage ? "Loading..." : "Load more replies"}
            </button>
          )}
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-5 max-w-xs mx-4 shadow-xl">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Delete comment?</h3>
            <p className="text-xs text-gray-500 mb-4">This action cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="px-3 py-1.5 text-xs text-white bg-red-600 hover:bg-red-700 rounded disabled:opacity-50"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
