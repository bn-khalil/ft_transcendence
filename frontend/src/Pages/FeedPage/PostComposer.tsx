import UploadProgressRing from "../../Components/Common/UploadProgressRing";
import { showUploadComplete } from "../../Components/Common/uploadProgress";
import { useEffect, useState, useRef } from "react";
import { Loader2, Building2, Paperclip, X, Image, Film, FileText, Plus } from "lucide-react";
import useUserStore from "../AuthPages/userStore";
import useCompanyStore from "../AuthPages/Companystore";
import { useCreatePost } from "./useFeedQueries";
import { resolveImageUrl } from "../../utils/chatUtils";
import { useMessage } from "../../context/MessageContext";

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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrls = useRef(new Set<string>());
  const createMutation = useCreatePost();
  const { showMessage } = useMessage();

  const isCompany = user.role === "COMPANY";

  const hasInvalidFiles = files.some((f) => f.error);

  useEffect(() => {
    const urls = previewUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const clearPreview = (file: FilePreview | undefined) => {
    if (!file?.previewUrl) return;
    URL.revokeObjectURL(file.previewUrl);
    previewUrls.current.delete(file.previewUrl);
  };

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    setSubmitError(null);
    const candidates = Array.from(incoming).slice(0, MAX_FILES - files.length);
    const results = validateFiles(files, candidates);
    if (results.length) {
      results.forEach(({ previewUrl }) => {
        if (previewUrl) previewUrls.current.add(previewUrl);
      });
      setFiles((prev) => [...prev, ...results]);
    }
  };

  const removeFile = (index: number) => {
    setSubmitError(null);
    clearPreview(files[index]);
    setFiles((prev) => prev.filter((_, i) => i !== index));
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
      files.forEach(clearPreview);
      setFiles([]);
      if (result?.attachmentError) {
        setUploadProgress(undefined);
        setSubmitError("Post published, but attachments failed to upload.");
      } else {
        showMessage("success", "Your update is now in the network feed.", "Post published");
      }
    } catch (err) {
      const msg = typeof err === "object" && err !== null && "message" in err ? err.message : undefined;
      setSubmitError(typeof msg === "string" ? msg : "Failed to post. Please try again.");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const avatarSrc = isCompany ? resolveImageUrl(company.logoUrl) : resolveImageUrl(user.image);

  const uploadingAttachments = createMutation.isPending && !!createMutation.variables?.files?.length;
  const authorName = isCompany ? company.name || user.username : [user.firstname, user.lastname].filter(Boolean).join(" ") || user.username;

  return (
    <section aria-label="Create post" className="hp-panel overflow-hidden border-t-2 border-t-global px-4 py-4 transition-colors focus-within:border-t-[var(--hp-action)] sm:px-5">
      <div className="flex gap-3">
        <div className="shrink-0">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt=""
              className="size-10 rounded-md object-cover"
            />
          ) : isCompany ? (
            <div className="grid size-10 place-items-center rounded-md bg-[var(--hp-accent-wash)]">
              <Building2 className="size-5 text-[var(--hp-accent-ink)]" />
            </div>
          ) : (
            <img src="/profile.jpeg" alt="" className="size-10 rounded-md object-cover" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{authorName}</p>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Share an update with your network"
            maxLength={3000}
            rows={2}
            className="w-full resize-y rounded-md bg-transparent py-2 text-sm leading-relaxed placeholder:text-[var(--hp-muted)]"
            aria-label="Post content"
          />

          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2 mb-3">
              {files.map((fp, i) => (
                <div
                  key={i}
                  className={`relative group w-20 h-20 rounded-md overflow-hidden shrink-0 border-2 ${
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
                  {uploadingAttachments && (
                    <UploadProgressRing label="Uploading post attachments" progress={uploadProgress} />
                  )}
                  <button
                    disabled={uploadingAttachments}
                    onClick={() => removeFile(i)}
                    className={`absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center transition-opacity cursor-pointer ${
                      fp.error
                        ? "bg-red-500 hover:bg-red-600 text-white opacity-100"
                        : "bg-black/60 hover:bg-black/80 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 max-md:opacity-100"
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
                  className="w-20 h-20 rounded-md border-2 border-dashed border-gray-200 hover:border-global/50 hover:bg-global/5 flex items-center justify-center transition-all duration-150 cursor-pointer group shrink-0"
                  title="Add more"
                >
                  <Plus className="w-5 h-5 text-gray-300 group-hover:text-global transition-colors" />
                </button>
              )}
            </div>
          )}

          {submitError && (
            <p role="alert" className="mb-2 text-sm text-red-700">{submitError}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hp-line)] pt-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAttachments || files.length >= MAX_FILES}
                className="inline-flex min-h-10 items-center gap-2 rounded-md px-2 text-sm font-medium text-[var(--hp-muted)] transition-colors hover:bg-[var(--hp-canvas)] disabled:opacity-40"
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
                <span className="text-xs text-[var(--hp-muted)]">{content.length}/3000</span>
              )}
            </div>

            <button
              onClick={handleSubmit}
              disabled={createMutation.isPending || (!content.trim() && files.length === 0) || hasInvalidFiles}
              className="hp-primary"
            >
              {createMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Post
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
