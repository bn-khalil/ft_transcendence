import UploadProgressRing from "../../Components/Common/UploadProgressRing";
import { showUploadComplete } from "../../Components/Common/uploadProgress";
import { useState, useRef } from "react";
import { Loader2, Building2, Paperclip, X, Image, Film, FileText, Plus } from "lucide-react";
import useUserStore from "../AuthPages/userStore";
import useCompanyStore from "../AuthPages/Companystore";
import { useCreatePost } from "./useFeedQueries";
import { resolveImageUrl } from "./useAuthorProfile";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,video/mp4,application/pdf";
const ALLOWED_MIME_TYPES = new Set(ACCEPTED_TYPES.split(","));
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

function validateFiles(existing: FilePreview[], incoming: File[]): FilePreview[] {
  const results: FilePreview[] = [];
  const validSoFar = existing.filter((f) => !f.error);
  let imageCount = validSoFar.filter((f) => f.file.type.startsWith("image/")).length;
  let videoCount = validSoFar.filter((f) => f.file.type.startsWith("video/")).length;

  for (const file of incoming) {
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      results.push({ file, previewUrl: null, error: "Unsupported format" });
      continue;
    }
    const limit = fileSizeLimit(file.type);
    if (file.size > limit) {
      const mb = (limit / 1024 / 1024).toFixed(0);
      results.push({ file, previewUrl: null, error: `Exceeds ${mb}MB limit` });
      continue;
    }
    if (file.type.startsWith("image/") && imageCount >= MAX_IMAGES) {
      results.push({ file, previewUrl: null, error: `Max ${MAX_IMAGES} images` });
      continue;
    }
    if (file.type.startsWith("video/") && videoCount >= MAX_VIDEOS) {
      results.push({ file, previewUrl: null, error: `Max ${MAX_VIDEOS} videos` });
      continue;
    }
    if (file.type.startsWith("image/")) imageCount++;
    if (file.type.startsWith("video/")) videoCount++;
    results.push({ file, previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null });
  }
  return results;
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
  error?: string;
}

export default function PostComposer() {
  const user = useUserStore((s) => s.user);
  const { company } = useCompanyStore();
  const [content, setContent] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number>();
  const [files, setFiles] = useState<FilePreview[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createMutation = useCreatePost();

  const isCompany = user.role === "COMPANY";

  const hasInvalidFiles = files.some((f) => f.error);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    setSubmitError(null);
    const candidates = Array.from(incoming).slice(0, MAX_FILES - files.length);
    const results = validateFiles(files, candidates);
    if (results.length) {
      setFiles((prev) => [...prev, ...results]);
    }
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
    const validFiles = files.filter((f) => !f.error);
    if (createMutation.isPending || (!trimmed && validFiles.length === 0)) return;
    setSubmitError(null);
    try {
      setUploadProgress(undefined);
      const result = await createMutation.mutateAsync({
        onUploadProgress: ({ progress }) => setUploadProgress(progress),
        onAttachmentsUploaded: () => showUploadComplete(setUploadProgress),
        body: { content: trimmed },
        files: validFiles.length ? validFiles.map((f) => f.file) : undefined,
      });
      setContent("");
      files.forEach((f) => { if (f.previewUrl) URL.revokeObjectURL(f.previewUrl); });
      setFiles([]);
      if (result?.attachmentError) {
        setUploadProgress(undefined);
        setSubmitError("Post published, but attachments failed to upload.");
      }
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

  const avatarSrc = isCompany ? resolveImageUrl(company.logoUrl) : resolveImageUrl(user.image);

  const uploadingAttachments = createMutation.isPending && !!createMutation.variables?.files?.length;
  const isActive = focused || !!content || files.length > 0;

  return (
    <div className={`bg-white rounded-2xl border shadow-sm p-4 transition-all duration-200 ${
      isActive ? "border-global/30 shadow-global/5" : "border-gray-100"
    }`}>
      <div className="flex gap-3">
        <div className="shrink-0">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt=""
              className={`w-10 h-10 rounded-full object-cover ${isCompany ? "ring-2 ring-blue-400/60" : ""}`}
            />
          ) : isCompany ? (
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-100">
              <Building2 className="w-5 h-5 text-blue-500" />
            </div>
          ) : (
            <img src="/profile.jpeg" alt="" className="w-10 h-10 rounded-full object-cover" />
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

          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2 mb-3">
              {files.map((fp, i) => (
                <div
                  key={i}
                  className={`relative group w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 ${
                    fp.error ? "border-red-400" : "border-gray-100"
                  }`}
                >
                  {fp.error ? (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-2 bg-red-50">
                      {fileIcon(fp.file.type)}
                      <span className="text-[8px] text-red-500 font-medium text-center leading-tight">
                        {fp.error}
                      </span>
                    </div>
                  ) : fp.previewUrl ? (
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
                  {uploadingAttachments && i === 0 && (
                    <UploadProgressRing label="Uploading post attachments" progress={uploadProgress} />
                  )}
                  <button
                    disabled={uploadingAttachments}
                    onClick={() => removeFile(i)}
                    className={`absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center transition-opacity cursor-pointer ${
                      fp.error
                        ? "bg-red-500 hover:bg-red-600 text-white opacity-100"
                        : "bg-black/60 hover:bg-black/80 text-white opacity-0 group-hover:opacity-100"
                    }`}
                    aria-label={`Remove ${fp.file.name}`}
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
              {files.length < MAX_FILES && !uploadingAttachments && (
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
                disabled={uploadingAttachments || files.length >= MAX_FILES}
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
              disabled={createMutation.isPending || (!content.trim() && files.length === 0) || hasInvalidFiles}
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
