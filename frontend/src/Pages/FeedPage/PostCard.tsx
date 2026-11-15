import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  Building2, User, Check, X, Loader2, FileText,
  Download, MoreHorizontal, Pencil, Trash2, Link2,
} from "lucide-react";
import type { FeedPost, FeedAttachment } from "../../Services/FeedTypes";
import { useUpdatePost, useDeletePost } from "./useFeedQueries";
import { useAuthorProfile, getAuthIdFromToken } from "./useAuthorProfile";
import useUserStore from "../AuthPages/userStore";
import PostActions from "./PostActions";
import CommentSection from "./CommentSection";

function shortTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return "now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function AttachmentGallery({ attachments }: { attachments: FeedAttachment[] }) {
  if (!attachments.length) return null;

  const images = attachments.filter((a) => a.mimeType.startsWith("image/"));
  const videos = attachments.filter((a) => a.mimeType.startsWith("video/"));
  const docs = attachments.filter(
    (a) => !a.mimeType.startsWith("image/") && !a.mimeType.startsWith("video/")
  );

  return (
    <div className="mb-3 space-y-2">
      {images.length > 0 && (
        <div
          className={`grid gap-1 rounded-xl overflow-hidden ${
            images.length === 1 ? "grid-cols-1" : images.length === 2 ? "grid-cols-2" : "grid-cols-3"
          }`}
        >
          {images.map((img) => (
            <a key={img.id} href={img.url} target="_blank" rel="noopener noreferrer" className="block">
              <img
                src={img.url}
                alt={img.originalName}
                className="w-full h-auto max-h-80 object-cover hover:opacity-90 transition-opacity"
                loading="lazy"
              />
            </a>
          ))}
        </div>
      )}

      {videos.map((vid) => (
        <video key={vid.id} src={vid.url} controls preload="metadata" className="w-full max-h-96 rounded-xl bg-black" />
      ))}

      {docs.length > 0 && (
        <div className="space-y-1">
          {docs.map((doc) => (
            <a
              key={doc.id}
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 p-2.5 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <FileText className="w-5 h-5 text-red-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 truncate">{doc.originalName}</p>
                <p className="text-xs text-gray-400">{formatSize(doc.size)}</p>
              </div>
              <Download className="w-4 h-4 text-gray-400 shrink-0" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

interface PostCardProps {
  post: FeedPost;
  defaultShowComments?: boolean;
}

export default function PostCard({ post, defaultShowComments = false }: PostCardProps) {
  const authId = getAuthIdFromToken();
  const isOwner = !!post.authorId && post.authorId === authId;
  const role = useUserStore((s) => s.user.role);
  const { pathname } = useLocation();
  const isCompanyContext = role === "COMPANY" || pathname.startsWith("/company/");
  const postDetailPath = isCompanyContext ? `/company/posts/${post.id}` : `/posts/${post.id}`;

  const [showComments, setShowComments] = useState(defaultShowComments);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const author = useAuthorProfile(post.authorId, post.authorRole);
  const updateMutation = useUpdatePost();
  const deleteMutation = useDeletePost();

  if (author?.isDeleted && !isOwner) return null;

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  const goToProfile = () => {
    if (author?.profileUrl) navigate(author.profileUrl);
  };

  const handleSave = async () => {
    const trimmed = editContent.trim();
    if (!trimmed || trimmed === post.content) { setEditing(false); return; }
    setEditError(null);
    try {
      await updateMutation.mutateAsync({ id: post.id, body: { content: trimmed } });
      setEditing(false);
    } catch (err: any) {
      const msg = err?.message || err?.response?.data?.message;
      setEditError(typeof msg === "string" ? msg : "Failed to save. Try again.");
    }
  };

  const wasEdited = new Date(post.updatedAt).getTime() - new Date(post.createdAt).getTime() > 1000;
  const isCompanyAuthor = post.authorRole === "COMPANY";

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <button onClick={goToProfile} className="shrink-0 cursor-pointer">
            {author?.image ? (
              <img src={author.image} alt="" className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isCompanyAuthor ? "bg-blue-100" : "bg-gray-100"}`}>
                {isCompanyAuthor ? <Building2 className="w-5 h-5 text-blue-600" /> : <User className="w-5 h-5 text-gray-500" />}
              </div>
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <button onClick={goToProfile} className="font-semibold text-gray-900 text-sm hover:underline cursor-pointer leading-tight">
                {author?.name ?? (post.authorId?.slice(0, 8) || "Unknown")}
              </button>
              <div className="flex items-center gap-1 shrink-0">
                <Link to={postDetailPath} className="text-xs text-gray-400 hover:underline">
                  {shortTime(post.createdAt)}
                </Link>
                {wasEdited && <span className="text-xs text-gray-400">· edited</span>}
                <div className="relative" ref={menuRef}>
                    <button
                      onClick={() => setMenuOpen(!menuOpen)}
                      className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    {menuOpen && (
                      <div className="absolute right-0 top-7 bg-white border border-gray-100 rounded-xl shadow-lg z-10 min-w-[140px] overflow-hidden">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}${postDetailPath}`);
                            setMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                        >
                          <Link2 className="w-4 h-4" /> Copy link
                        </button>
                        {isOwner && (
                          <>
                            <button
                              onClick={() => { setEditing(true); setEditContent(post.content); setMenuOpen(false); }}
                              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" /> Edit
                            </button>
                            <button
                              onClick={() => { setConfirmDelete(true); setMenuOpen(false); }}
                              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" /> Delete
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {editing ? (
          <div className="mb-3">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              maxLength={3000}
              rows={4}
              className="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none focus:border-global resize-none"
            />
            {editError && <p className="text-xs text-red-500 mt-1">{editError}</p>}
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-400">{editContent.length}/3000</span>
              <div className="flex gap-2">
                <button
                  onClick={() => { setEditing(false); setEditContent(post.content); }}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" /> Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={updateMutation.isPending || !editContent.trim()}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-global hover:bg-global-hover rounded-lg disabled:opacity-50 cursor-pointer"
                >
                  {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  Save
                </button>
              </div>
            </div>
          </div>
        ) : post.content ? (
          <p className="text-sm text-gray-800 whitespace-pre-wrap break-words mb-3 leading-relaxed">
            {post.content}
          </p>
        ) : null}

        {post.attachments?.length > 0 && <AttachmentGallery attachments={post.attachments} />}
      </div>

      <PostActions
        post={post}
        onToggleComments={() => setShowComments(!showComments)}
        showComments={showComments}
      />

      {showComments && <CommentSection post={post} />}

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete post?</h3>
            <p className="text-sm text-gray-500 mb-5">
              This will permanently remove your post, its comments, and likes.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setConfirmDelete(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer">
                Cancel
              </button>
              <button
                onClick={() => { deleteMutation.mutate(post.id); setConfirmDelete(false); }}
                disabled={deleteMutation.isPending}
                className="px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50"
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
