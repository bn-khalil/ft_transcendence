import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, User, Check, X, Loader2, FileText, Download } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { FeedPost, FeedAttachment } from "../../Services/FeedTypes";
import { useUpdatePost } from "./useFeedQueries";
import { useAuthorProfile, getAuthIdFromToken } from "./useAuthorProfile";
import PostActions from "./PostActions";
import CommentSection from "./CommentSection";

const BASE_URL = "https://localhost";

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
          className={`grid gap-1 ${
            images.length === 1
              ? "grid-cols-1"
              : images.length === 2
              ? "grid-cols-2"
              : "grid-cols-3"
          }`}
        >
          {images.map((img) => (
            <a
              key={img.id}
              href={`${BASE_URL}${img.url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block overflow-hidden rounded-lg"
            >
              <img
                src={`${BASE_URL}${img.url}`}
                alt={img.originalName}
                className="w-full h-auto max-h-80 object-cover hover:opacity-90 transition-opacity"
                loading="lazy"
              />
            </a>
          ))}
        </div>
      )}

      {videos.map((vid) => (
        <video
          key={vid.id}
          src={`${BASE_URL}${vid.url}`}
          controls
          preload="metadata"
          className="w-full max-h-96 rounded-lg bg-black"
        />
      ))}

      {docs.length > 0 && (
        <div className="space-y-1">
          {docs.map((doc) => (
            <a
              key={doc.id}
              href={`${BASE_URL}${doc.url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 p-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FileText className="w-5 h-5 text-red-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 truncate">
                  {doc.originalName}
                </p>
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
}

export default function PostCard({ post }: PostCardProps) {
  const authId = getAuthIdFromToken();
  const isOwner = !!post.authorId && post.authorId === authId;

  const [showComments, setShowComments] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);

  const navigate = useNavigate();
  const author = useAuthorProfile(post.authorId, post.authorRole);
  const updateMutation = useUpdatePost();

  const goToProfile = () => {
    if (author?.profileUrl) navigate(author.profileUrl);
  };

  const handleSave = async () => {
    const trimmed = editContent.trim();
    if (!trimmed || trimmed === post.content) {
      setEditing(false);
      return;
    }
    await updateMutation.mutateAsync({ id: post.id, body: { content: trimmed } });
    setEditing(false);
  };

  const timeAgo = formatDistanceToNow(new Date(post.createdAt), {
    addSuffix: true,
  });
  const wasEdited =
    new Date(post.updatedAt).getTime() -
      new Date(post.createdAt).getTime() >
    1000;

  const isCompanyAuthor = post.authorRole === "COMPANY";

  return (
    <div className="bg-white border border-gray-200 p-5">
      <div className="flex items-center gap-3 mb-3">
        <button onClick={goToProfile} className="shrink-0 cursor-pointer">
          {author?.image ? (
            <img
              src={author.image}
              alt=""
              className={`w-10 h-10 rounded-full object-cover ring-2 ${
                isCompanyAuthor ? "ring-blue-500" : "ring-global"
              }`}
            />
          ) : (
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ring-2 ${
                isCompanyAuthor
                  ? "bg-blue-100 ring-blue-500"
                  : "bg-global/10 ring-global"
              }`}
            >
              {isCompanyAuthor ? (
                <Building2 className="w-5 h-5 text-blue-600" />
              ) : (
                <User className="w-5 h-5 text-global" />
              )}
            </div>
          )}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <button
              onClick={goToProfile}
              className="font-semibold text-gray-800 text-sm hover:underline cursor-pointer"
            >
              {author?.name ?? (post.authorId?.slice(0, 8) || "Unknown")}
            </button>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <span>{timeAgo}</span>
            {wasEdited && <span>&middot; edited</span>}
          </div>
        </div>
      </div>

      {editing ? (
        <div className="mb-3">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            maxLength={2000}
            rows={4}
            className="w-full border border-gray-300 rounded p-3 text-sm outline-none focus:border-global resize-none"
          />
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-400">
              {editContent.length}/2000
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setEditing(false);
                  setEditContent(post.content);
                }}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100 rounded"
              >
                <X className="w-4 h-4" /> Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={updateMutation.isPending || !editContent.trim()}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-global hover:bg-global-hover rounded disabled:opacity-50"
              >
                {updateMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Save
              </button>
            </div>
          </div>
        </div>
      ) : post.content ? (
        <p className="text-sm text-gray-700 whitespace-pre-wrap break-words mb-3 leading-relaxed">
          {post.content}
        </p>
      ) : null}

      {post.attachments?.length > 0 && (
        <AttachmentGallery attachments={post.attachments} />
      )}

      <PostActions
        post={post}
        onToggleComments={() => setShowComments(!showComments)}
        showComments={showComments}
        onEdit={() => {
          setEditContent(post.content);
          setEditing(true);
        }}
      />

      {showComments && <CommentSection post={post} />}
    </div>
  );
}
