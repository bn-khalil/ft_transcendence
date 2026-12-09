import React, { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Building2, Check, X, Loader2, FileText,
  Download, MoreHorizontal, Pencil, Trash2, Link2, Play,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import type { FeedPost, FeedAttachment } from "../../Services/FeedTypes";
import { useUpdatePost, useDeletePost } from "./useFeedQueries";
import { useAuthorProfile, getAuthIdFromToken } from "./useAuthorProfile";
import PostActions from "./PostActions";
import CommentSection from "./CommentSection";
import ConfirmationDialog from "../../Components/Common/ConfirmationDialog";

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

function MediaLightbox({
  items,
  startIndex,
  onClose,
}: {
  items: FeedAttachment[];
  startIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const dialog = useRef<HTMLDialogElement>(null);
  const item = items[index];
  const isVideo = item.mimeType.startsWith("video/");

  useEffect(() => {
    const preview = dialog.current;
    preview?.showModal();
    return () => preview?.close();
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
      if (e.key === "ArrowRight") setIndex((i) => Math.min(items.length - 1, i + 1));
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [items.length]);

  return (
    <dialog
      ref={dialog}
      aria-label="Attachment preview"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="fixed inset-0 m-0 flex h-dvh w-full max-h-none max-w-none items-center justify-center bg-black/90"
      onClick={onClose}
    >
      <button
        type="button" autoFocus aria-label="Close preview"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-colors z-10"
      >
        <X className="w-5 h-5" />
      </button>

      {items.length > 1 && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/80 text-sm font-medium bg-black/40 px-3 py-1 rounded-full pointer-events-none">
          {index + 1} / {items.length}
        </div>
      )}

      {index > 0 && (
        <button
          type="button" aria-label="Previous attachment"
          onClick={(e) => { e.stopPropagation(); setIndex((i) => i - 1); }}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 hover:bg-white/25 text-white rounded-full flex items-center justify-center transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      <div
        className="max-w-[90vw] max-h-[90vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {isVideo ? (
          <video
            key={item.url}
            src={item.url}
            controls
            autoPlay
            className="max-w-[90vw] max-h-[90vh] rounded-lg"
          />
        ) : (
          <img
            src={item.url}
            alt={item.originalName}
            className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg"
          />
        )}
      </div>

      {index < items.length - 1 && (
        <button
          type="button" aria-label="Next attachment"
          onClick={(e) => { e.stopPropagation(); setIndex((i) => i + 1); }}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/10 hover:bg-white/25 text-white rounded-full flex items-center justify-center transition-colors"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {items.length > 1 && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
          {items.map((_, i) => (
            <button
              type="button" aria-label={`Show attachment ${i + 1}`} aria-pressed={index === i}
              key={i}
              onClick={(e) => { e.stopPropagation(); setIndex(i); }}
              className={`rounded-full transition-all ${i === index ? "w-5 h-2 bg-white" : "w-2 h-2 bg-white/40 hover:bg-white/60"}`}
            />
          ))}
        </div>
      )}
    </dialog>
  );
}

function MediaItem({
  item,
  extraCount,
  onClick,
  className,
  style,
}: {
  item: FeedAttachment;
  extraCount?: number;
  onClick: () => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const isVideo = item.mimeType.startsWith("video/");
  return (
    <button
      type="button" aria-label={`Preview ${item.originalName}`}
      className={`relative overflow-hidden bg-black cursor-pointer ${className ?? ""}`}
      style={style}
      onClick={onClick}
    >
      {isVideo ? (
        <>
          <video
            src={item.url}
            muted
            preload="metadata"
            className="w-full h-full object-cover pointer-events-none"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center hover:bg-black/70 transition-colors">
              <Play className="w-5 h-5 text-white ml-0.5" />
            </div>
          </div>
        </>
      ) : (
        <img
          src={item.url}
          alt={item.originalName}
          loading="lazy"
          className="w-full h-full object-cover hover:opacity-90 transition-opacity"
        />
      )}
      {!!extraCount && extraCount > 0 && (
        <div className="absolute inset-0 bg-black/55 flex items-center justify-center hover:bg-black/65 transition-colors">
          <span className="text-white text-2xl font-semibold">+{extraCount}</span>
        </div>
      )}
    </button>
  );
}

function AttachmentGallery({ attachments }: { attachments: FeedAttachment[] }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (!attachments.length) return null;

  const media = attachments.filter(
    (a) => a.mimeType.startsWith("image/") || a.mimeType.startsWith("video/")
  );
  const docs = attachments.filter(
    (a) => !a.mimeType.startsWith("image/") && !a.mimeType.startsWith("video/")
  );

  const renderGrid = () => {
    if (!media.length) return null;
    const total = media.length;
    const show = media.slice(0, 4);
    const extra = total - 4;

    if (total === 1) {
      return (
        <div className="w-full aspect-video">
          <MediaItem item={show[0]} className="w-full h-full" onClick={() => setLightboxIndex(0)} />
        </div>
      );
    }

    if (total === 2) {
      return (
        <div className="grid grid-cols-2 gap-0.5" style={{ height: 260 }}>
          <MediaItem item={show[0]} className="w-full h-full" onClick={() => setLightboxIndex(0)} />
          <MediaItem item={show[1]} className="w-full h-full" onClick={() => setLightboxIndex(1)} />
        </div>
      );
    }

    if (total === 3) {
      return (
        <div className="grid grid-cols-2 gap-0.5" style={{ height: 288 }}>
          <MediaItem item={show[0]} className="w-full h-full row-span-2" style={{ gridRow: '1 / 3' }} onClick={() => setLightboxIndex(0)} />
          <MediaItem item={show[1]} className="w-full h-full" onClick={() => setLightboxIndex(1)} />
          <MediaItem item={show[2]} className="w-full h-full" onClick={() => setLightboxIndex(2)} />
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-0.5" style={{ height: 288 }}>
        <MediaItem item={show[0]} className="w-full h-full" onClick={() => setLightboxIndex(0)} />
        <MediaItem item={show[1]} className="w-full h-full" onClick={() => setLightboxIndex(1)} />
        <MediaItem item={show[2]} className="w-full h-full" onClick={() => setLightboxIndex(2)} />
        <MediaItem item={show[3]} className="w-full h-full" extraCount={extra > 0 ? extra : undefined} onClick={() => setLightboxIndex(extra > 0 ? 4 : 3)} />
      </div>
    );
  };

  return (
    <>
      {lightboxIndex !== null && (
        <MediaLightbox items={media} startIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />
      )}
      {media.length > 0 && (
        <div className="overflow-hidden">{renderGrid()}</div>
      )}
      {docs.length > 0 && (
        <div className="px-5 py-2 space-y-1">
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
    </>
  );
}

interface PostCardProps {
  post: FeedPost;
  defaultShowComments?: boolean;
}

export default function PostCard({ post, defaultShowComments = false }: PostCardProps) {
  const authId = getAuthIdFromToken();
  const isOwner = !!post.authorId && post.authorId === authId;
  const postDetailPath = `/posts/${post.id}`;

  const [showComments, setShowComments] = useState(defaultShowComments);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [contentExpanded, setContentExpanded] = useState(false);
  const isLongContent = !!post.content && (
    post.content.split("\n").length > 5 || post.content.length > 300
  );

  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const author = useAuthorProfile(post.authorId, post.authorRole);
  const updateMutation = useUpdatePost();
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

  if (author?.isDeleted && !isOwner) return null;

  const goToProfile = () => {
    if (author?.profileUrl) navigate(author.profileUrl);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if (defaultShowComments) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, textarea, video, img, [role='button']")) return;
    navigate(postDetailPath);
  };

  const handleSave = async () => {
    const trimmed = editContent.trim();
    if (!trimmed || trimmed === post.content) { setEditing(false); return; }
    setEditError(null);
    try {
      await updateMutation.mutateAsync({ id: post.id, body: { content: trimmed } });
      setEditing(false);
    } catch (err) {
      const msg = typeof err === "object" && err !== null && "message" in err ? err.message : undefined;
      setEditError(typeof msg === "string" ? msg : "Failed to save. Try again.");
    }
  };

  const wasEdited = new Date(post.updatedAt).getTime() - new Date(post.createdAt).getTime() > 1000;
  const isCompanyAuthor = post.authorRole === "COMPANY";

  return (
    <div
      onClick={handleCardClick}
      className={`hp-panel overflow-hidden transition-colors${!defaultShowComments ? " cursor-pointer hover:border-[color:#c5c3b9]" : ""}`}
    >
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-start gap-3 mb-3">
          <button type="button" onClick={goToProfile} className="shrink-0 cursor-pointer rounded-md" aria-label={`View ${author?.name ?? "author"} profile`} disabled={!author?.profileUrl}>
            {author?.image ? (
              <img src={author.image} alt="" className="size-10 rounded-md object-cover" />
            ) : isCompanyAuthor ? (
              <div className="grid size-10 place-items-center rounded-md bg-[var(--hp-accent-wash)]">
                <Building2 className="size-5 text-[var(--hp-accent-ink)]" />
              </div>
            ) : (
              <img src="/profile.jpeg" alt="" className="size-10 rounded-md object-cover" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <button type="button" onClick={goToProfile} className="text-left font-semibold text-[var(--hp-ink)] hover:underline" disabled={!author?.profileUrl}>
                {author?.name ?? (post.authorId?.slice(0, 8) || "Unknown")}
              </button>
              <div className="flex items-center gap-1 shrink-0">
                <Link to={postDetailPath} className="text-xs text-[var(--hp-muted)] hover:underline">
                  {shortTime(post.createdAt)}
                  <span className="sr-only"> · Open post</span>
                </Link>
                {wasEdited && (
                  <span className="rounded-full bg-[var(--hp-canvas)] px-1.5 py-0.5 text-xs text-[var(--hp-muted)]">edited</span>
                )}
                <div className="relative" ref={menuRef}>
                    <button
                      type="button" aria-label="Post options" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}
                      className="hp-icon-button"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    {menuOpen && (
                      <div className="absolute right-0 top-7 bg-white border border-[var(--hp-line)] rounded-md shadow-lg z-10 min-w-[140px] overflow-hidden">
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

        {editing ? (
          <div className="mb-3">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              maxLength={3000}
              rows={4}
              aria-label="Edit post content" className="hp-input w-full resize-y text-sm"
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
                  className="hp-primary"
                >
                  {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  Save
                </button>
              </div>
            </div>
          </div>
        ) : post.content ? (
          <div className="mb-3">
            <p className={`text-sm text-gray-800 whitespace-pre-wrap break-words leading-relaxed${isLongContent && !contentExpanded ? " line-clamp-5" : ""}`}>
              {post.content}
            </p>
            {isLongContent && (
              <button
                onClick={() => setContentExpanded(!contentExpanded)}
                className="mt-1 text-sm font-semibold text-[var(--hp-accent-ink)] hover:underline"
              >
                {contentExpanded ? "See less" : "See more"}
              </button>
            )}
          </div>
        ) : null}

      </div>

      {post.attachments?.length > 0 && <AttachmentGallery attachments={post.attachments} />}

      <PostActions
        post={post}
        onToggleComments={() => setShowComments(!showComments)}
        showComments={showComments}
      />

      {showComments && <CommentSection post={post} />}

      {confirmDelete && (
        <ConfirmationDialog title="Delete post?" message="Your post, its comments, and likes will be removed."
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => { deleteMutation.mutate(post.id); setConfirmDelete(false); }} />
      )}
    </div>
  );
}
