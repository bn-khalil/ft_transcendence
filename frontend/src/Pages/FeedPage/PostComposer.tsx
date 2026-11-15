import { useState, useRef } from "react";
import { Loader2, User, Building2, Paperclip, X, Image, Film, FileText, Plus } from "lucide-react";
import useUserStore from "../AuthPages/userStore";
import useCompanyStore from "../AuthPages/Companystore";
import { useCreatePost } from "./useFeedQueries";
import { BACK_URL } from "../AuthPages/global";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,video/mp4,application/pdf";
const MAX_FILES = 10;
const MAX_IMAGES = 10;
const MAX_VIDEOS = 2;
const SIZE_LIMITS: Record<string, number> = {
  "image/": 5 * 1024 * 1024,
  "video/": 50 * 1024 * 1024,
  "application/pdf": 10 * 1024 * 1024,
};

function fileSizeLimit(type: string): number {
  if (type.startsWith("image/")) return SIZE_LIMITS["image/"];
  if (type.startsWith("video/")) return SIZE_LIMITS["video/"];
  return SIZE_LIMITS["application/pdf"];
}

function validateFiles(existing: FilePreview[], incoming: File[]): { valid: File[]; error: string | null } {
  const valid: File[] = [];
  for (const file of incoming) {
    const limit = fileSizeLimit(file.type);
    if (file.size > limit) {
      const mb = (limit / 1024 / 1024).toFixed(0);
      return { valid, error: `"${file.name}" exceeds the ${mb}MB size limit.` };
    }
    valid.push(file);
  }
  const totalAfter = [...existing.map((f) => f.file), ...valid];
  const images = totalAfter.filter((f) => f.type.startsWith("image/")).length;
  const videos = totalAfter.filter((f) => f.type.startsWith("video/")).length;
  if (images > MAX_IMAGES) return { valid, error: `A post can contain up to ${MAX_IMAGES} images.` };
  if (videos > MAX_VIDEOS) return { valid, error: `A post can contain up to ${MAX_VIDEOS} videos.` };
  return { valid, error: null };
}

function resolveImage(image: string | undefined | null): string | null {
  if (!image) return null;
  if (image.startsWith("http")) return image;
  return `${BACK_URL}/public/${image}`;
}

function fileIcon(type: string) {
  if (type.startsWith("image/")) return <Image className="w-5 h-5 text-green-500" />;
  if (type.startsWith("video/")) return <Film className="w-5 h-5 text-purple-500" />;
  return <FileText className="w-5 h-5 text-red-500" />;
}

function fileBg(type: string) {
  if (type.startsWith("video/")) return "bg-purple-50";
  if (type.startsWith("application/")) return "bg-red-50";
  return "bg-gray-50";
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
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createMutation = useCreatePost();

  const isCompany = user.role === "COMPANY";

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    setSubmitError(null);
    const candidates = Array.from(incoming).slice(0, MAX_FILES - files.length);
    const { valid, error } = validateFiles(files, candidates);
    if (error) {
      setSubmitError(error);
      if (!valid.length) return;
    }
    setFiles((prev) => [
      ...prev,
      ...valid.map((file) => ({ file, previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null })),
    ]);
  };

  const removeFile = (index: number) => {
    setSubmitError(null);
    setFiles((prev) => {
      const removed = prev[index];
      if (removed.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async () => {
    const trimmed = content.trim();
    if (!trimmed && files.length === 0) return;
    setSubmitError(null);
    try {
      await createMutation.mutateAsync({
        body: { content: trimmed },
        files: files.length ? files.map((f) => f.file) : undefined,
      });
      setContent("");
      files.forEach((f) => { if (f.previewUrl) URL.revokeObjectURL(f.previewUrl); });
      setFiles([]);
    } catch (err: any) {
      const msg = err?.message || err?.response?.data?.message;
      setSubmitError(typeof msg === "string" ? msg : "Failed to post. Please try again.");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const avatarSrc = isCompany ? resolveImage(company.logoUrl) : resolveImage(user.image);

  const isActive = focused || !!content || files.length > 0;

  return (
    <div className={`bg-white rounded-2xl border shadow-sm p-4 transition-all duration-200 ${
      isActive ? "border-global/30 shadow-global/5" : "border-gray-100"
    }`}>
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="shrink-0">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt=""
              className={`w-10 h-10 rounded-full object-cover ${isCompany ? "ring-2 ring-blue-400/60" : ""}`}
            />
          ) : (
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              isCompany ? "bg-blue-100" : "bg-gray-100"
            }`}>
              {isCompany
                ? <Building2 className="w-5 h-5 text-blue-500" />
                : <User className="w-5 h-5 text-gray-400" />}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Share something with your network..."
            maxLength={3000}
            rows={isActive ? 3 : 1}
            className="w-full text-sm text-gray-800 placeholder-gray-400 outline-none resize-none bg-transparent py-2 leading-relaxed transition-all duration-200"
            aria-label="Post content"
          />

          {/* File thumbnail previews */}
          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2 mb-3">
              {files.map((fp, i) => (
                <div
                  key={i}
                  className="relative group w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-gray-100"
                >
                  {fp.previewUrl ? (
                    <img
                      src={fp.previewUrl}
                      alt={fp.file.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className={`w-full h-full flex flex-col items-center justify-center gap-1.5 p-2 ${fileBg(fp.file.type)}`}>
                      {fileIcon(fp.file.type)}
                      <span className="text-[9px] text-gray-400 truncate w-full text-center leading-tight">
                        {fp.file.name.length > 10 ? fp.file.name.slice(0, 9) + "…" : fp.file.name}
                      </span>
                    </div>
                  )}
                  <button
                    onClick={() => removeFile(i)}
                    className="absolute top-1 right-1 w-5 h-5 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    aria-label={`Remove ${fp.file.name}`}
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
              {files.length < MAX_FILES && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-200 hover:border-global/50 hover:bg-global/5 flex items-center justify-center transition-all duration-150 cursor-pointer group shrink-0"
                  title="Add more"
                >
                  <Plus className="w-5 h-5 text-gray-300 group-hover:text-global transition-colors" />
                </button>
              )}
            </div>
          )}

          {submitError && (
            <p className="text-xs text-red-500 mb-2">{submitError}</p>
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
              disabled={createMutation.isPending || (!content.trim() && files.length === 0) || !!submitError}
              className="px-5 py-1.5 bg-global hover:bg-global-hover text-white text-sm font-semibold rounded-full transition-all duration-150 disabled:opacity-50 cursor-pointer flex items-center gap-2 shadow-sm hover:shadow-md"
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
