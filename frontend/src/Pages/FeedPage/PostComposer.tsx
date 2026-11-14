import { useState, useRef } from "react";
import { Loader2, User, Building2, Paperclip, X, Image, Film, FileText } from "lucide-react";
import useUserStore from "../AuthPages/userStore";
import useCompanyStore from "../AuthPages/Companystore";
import { useCreatePost } from "./useFeedQueries";
import { BACK_URL } from "../AuthPages/global";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,video/mp4,application/pdf";
const MAX_FILES = 10;

function resolveImage(image: string | undefined | null): string | null {
  if (!image) return null;
  if (image.startsWith("http")) return image;
  return `${BACK_URL}/public/${image}`;
}

function fileIcon(type: string) {
  if (type.startsWith("image/")) return <Image className="w-3.5 h-3.5 text-green-600" />;
  if (type.startsWith("video/")) return <Film className="w-3.5 h-3.5 text-purple-600" />;
  return <FileText className="w-3.5 h-3.5 text-red-600" />;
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
      newFiles.push({ file, previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null });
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
        body: { content: trimmed },
        files: files.length ? files.map((f) => f.file) : undefined,
      });
      setContent("");
      files.forEach((f) => { if (f.previewUrl) URL.revokeObjectURL(f.previewUrl); });
      setFiles([]);
    } catch {
      // preserve content on failure
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const avatarSrc = isCompany ? resolveImage(company.logoUrl) : resolveImage(user.image);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <div className="flex gap-3">
        <div className="shrink-0">
          {avatarSrc ? (
            <img src={avatarSrc} alt="" className={`w-10 h-10 rounded-full object-cover ${isCompany ? "ring-2 ring-blue-500" : ""}`} />
          ) : (
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isCompany ? "bg-blue-100" : "bg-gray-100"}`}>
              {isCompany ? <Building2 className="w-5 h-5 text-blue-600" /> : <User className="w-5 h-5 text-gray-500" />}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Start a thread..."
            maxLength={3000}
            rows={content ? 3 : 1}
            className="w-full text-sm text-gray-800 placeholder-gray-400 outline-none resize-none bg-transparent py-2 leading-relaxed"
            aria-label="Post content"
          />

          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-1 mb-2">
              {files.map((fp, i) => (
                <div
                  key={i}
                  className="flex items-center gap-1.5 bg-gray-100 rounded-full px-3 py-1.5 text-xs text-gray-700"
                >
                  {fp.previewUrl ? (
                    <img src={fp.previewUrl} alt="" className="w-4 h-4 rounded-full object-cover" />
                  ) : (
                    fileIcon(fp.file.type)
                  )}
                  <span className="max-w-[120px] truncate">
                    {fp.file.name.length > 16 ? fp.file.name.slice(0, 14) + "…" : fp.file.name}
                  </span>
                  <button
                    onClick={() => removeFile(i)}
                    className="text-gray-400 hover:text-gray-600 cursor-pointer"
                    aria-label={`Remove ${fp.file.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-2.5 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={files.length >= MAX_FILES}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-global transition-colors disabled:opacity-40 cursor-pointer"
                title="Attach file"
              >
                <Paperclip className="w-4 h-4" />
                <span>Attach file</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_TYPES}
                multiple
                className="hidden"
                onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
              />
              {content.length > 2500 && (
                <span className="text-xs text-gray-300">{content.length}/3000</span>
              )}
            </div>

            <button
              onClick={handleSubmit}
              disabled={createMutation.isPending || (!content.trim() && files.length === 0)}
              className="px-5 py-1.5 bg-global hover:bg-global-hover text-white text-sm font-semibold rounded-full transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-2"
            >
              {createMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
