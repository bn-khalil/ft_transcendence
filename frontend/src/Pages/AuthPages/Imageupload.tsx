import { useState, type ChangeEvent } from "react";
import { Upload } from "lucide-react";
import UploadProgressRing from "../../Components/Common/UploadProgressRing";
import { showUploadComplete } from "../../Components/Common/uploadProgress";
import { uploadUserPhoto } from "../../network/lib/user";
import useUserStore from "./userStore";
import { accountError } from "./accountError";

export default function Imageupload({ disabled, onUploadingChange }: {
  disabled: boolean;
  onUploadingChange: (uploading: boolean) => void;
}) {
  const image = useUserStore((state) => state.user.image);
  const setUserValue = useUserStore((state) => state.setUserValue);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<number>();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function onUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setSaved(false);
    setError("");

    if (!["image/jpeg", "image/png"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a JPG or PNG file up to 5 MB.");
      return;
    }

    setUploading(true);
    onUploadingChange(true);
    setProgress(undefined);
    const form = new FormData();
    form.append("file", file);
    try {
      const { data } = await uploadUserPhoto(form, ({ progress }) => setProgress(progress));
      if (!data?.image) throw new Error("Photo filename is unavailable.");
      await showUploadComplete(setProgress);
      setUserValue("image", data.image);
      setSaved(true);
    } catch (error) {
      setError(accountError(error, "Couldn’t upload your photo. Please try again."));
    } finally {
      setUploading(false);
      onUploadingChange(false);
    }
  }

  return (
    <section className="p-4 sm:p-5">
      <h2 className="text-base font-bold">Profile photo</h2>
      <p id="profile-photo-format" className="mt-1 text-sm text-[var(--hp-muted)]">Optional. JPG or PNG, up to 5 MB.</p>
      <div className="relative mt-3 inline-block">
        <input
          id="file-upload"
          type="file"
          accept="image/jpeg,image/png"
          disabled={disabled || uploading}
          aria-describedby="profile-photo-format"
          className="peer sr-only"
          onChange={(event) => void onUpload(event)}
        />
        <label htmlFor="file-upload" className="hp-secondary cursor-pointer gap-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--hp-accent-ink)] peer-disabled:cursor-wait peer-disabled:opacity-50">
          <Upload size={16} aria-hidden="true" />
          {uploading ? "Uploading…" : image ? "Replace photo" : "Upload photo"}
        </label>
        {uploading && <div className="relative mt-2 size-8"><UploadProgressRing label="Uploading profile photo" progress={progress} /></div>}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-[var(--hp-danger)]">{error}</p>}
      {saved && <p role="status" className="mt-2 text-sm text-[var(--hp-positive)]">Photo updated.</p>}
    </section>
  );
}
