import { useState, useRef } from "react";
import {
  Send,
  Loader2,
  User,
  Building2,
  Paperclip,
  X,
  Image,
  Film,
  FileText,
} from "lucide-react";
import useUserStore from "../AuthPages/userStore";
import useCompanyStore from "../AuthPages/Companystore";
import { useCreatePost } from "./useFeedQueries";
import { BACK_URL } from "../AuthPages/global";

const ACCEPTED_TYPES =
  "image/jpeg,image/png,image/webp,video/mp4,application/pdf";
const MAX_FILES = 10;

function resolveImage(image: string | undefined | null): string | null {
  if (!image) return null;
  if (image.startsWith("http")) return image;
  return `${BACK_URL}/public/${image}`;
}

function fileIcon(type: string) {
  if (type.startsWith("image/"))
    return <Image className="w-4 h-4 text-green-600" />;
  if (type.startsWith("video/"))
    return <Film className="w-4 h-4 text-purple-600" />;
  return <FileText className="w-4 h-4 text-red-600" />;
}

interface FilePreview {
  file: File;
  previewUrl: string | null;
}

export default function PostComposer() {
  const user = useUserStore((s) => s.user);
  const { company } = useCompanyStore();
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<FilePreview[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createMutation = useCreatePost();

  const isCompany = user.role === "COMPANY";

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const newFiles: FilePreview[] = [];
    for (let i = 0; i < incoming.length && files.length + newFiles.length < MAX_FILES; i++) {
      const file = incoming[i];
      const previewUrl = file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : null;
      newFiles.push({ file, previewUrl });
    }
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const removed = prev[index];
      if (removed.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async () => {
    const trimmed = content.trim();
    if (!trimmed && files.length === 0) return;
    try {
      await createMutation.mutateAsync({
        body: { content: trimmed || " " },
        files: files.length ? files.map((f) => f.file) : undefined,
      });
      setContent("");
      files.forEach((f) => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
      setFiles([]);
    } catch {
      // preserve content on failure so user can retry
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const avatarSrc = isCompany
    ? resolveImage(company.logoUrl)
    : resolveImage(user.image);

  return (
    <div className="bg-white border border-gray-200 p-5">
      <div className="flex gap-3">
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt=""
            className={`w-10 h-10 rounded-full object-cover shrink-0 ring-2 ${
              isCompany ? "ring-blue-500" : "ring-global"
            }`}
          />
        ) : (
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ring-2 ${
              isCompany ? "bg-blue-100 ring-blue-500" : "bg-global/10 ring-global"
            }`}
          >
            {isCompany ? (
              <Building2 className="w-5 h-5 text-blue-600" />
            ) : (
              <User className="w-5 h-5 text-global" />
            )}
          </div>
        )}

        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What's on your mind?"
            maxLength={2000}
            rows={3}
            className="w-full border border-gray-200 rounded-lg p-3 text-sm outline-none focus:border-global resize-none"
            aria-label="Post content"
          />

          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {files.map((fp, i) => (
                <div
                  key={i}
                  className="relative group border border-gray-200 rounded-lg overflow-hidden"
                >
                  {fp.previewUrl ? (
                    <img
                      src={fp.previewUrl}
                      alt={fp.file.name}
                      className="w-20 h-20 object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 flex flex-col items-center justify-center bg-gray-50 p-1">
                      {fileIcon(fp.file.type)}
                      <span className="text-[10px] text-gray-500 mt-1 truncate max-w-full px-1">
                        {fp.file.name.length > 12
                          ? fp.file.name.slice(0, 10) + "…"
                          : fp.file.name}
                      </span>
                    </div>
                  )}
                  <button
                    onClick={() => removeFile(i)}
                    className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    aria-label={`Remove ${fp.file.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400">
                {content.length}/2000
              </span>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={files.length >= MAX_FILES}
                className="flex items-center gap-1 text-xs text-gray-500 hover:text-global transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Add photos, videos, or PDFs"
              >
                <Paperclip className="w-4 h-4" />
                <span className="hidden sm:inline">Attach</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_TYPES}
                multiple
                className="hidden"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              {files.length > 0 && (
                <span className="text-xs text-gray-400">
                  {files.length}/{MAX_FILES} files
                </span>
              )}
            </div>
            <button
              onClick={handleSubmit}
              disabled={
                createMutation.isPending ||
                (!content.trim() && files.length === 0)
              }
              className="flex items-center gap-2 px-4 py-2 bg-global hover:bg-global-hover text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {createMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
