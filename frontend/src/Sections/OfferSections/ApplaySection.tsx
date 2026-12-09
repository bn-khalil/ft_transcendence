import UploadProgressRing from "../../Components/Common/UploadProgressRing";
import { showUploadComplete } from "../../Components/Common/uploadProgress";
import { X } from "lucide-react";
import type { AppaySectionProps, Application } from "../../Services/Types";
import { createApplication } from "../../Services/ApplicationServices";
import { useMessage } from "../../context/MessageContext";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applicationSchema } from "../../Services/Schemas";
import useUserStore from "../../Pages/AuthPages/userStore";
import { formatLabel } from "../../utils/formatOfferLabel";
import { getErrorMessage } from "../../utils/errorMessage";


export interface ApplicationFormInputs {
  fullName: string;
  email: string;
  phone: string;
  linkedInUrl: string;
  portfolioUrl: string;
  githubUrl: string;
  additionalInfo: string;
  resumeFile: FileList;
}

function ApplaySection({ onClose, close, offer, company, onApplied }: AppaySectionProps & { onApplied: () => void }) {

  const [uploadProgress, setUploadProgress] = useState<number>();
  const [submitError, setSubmitError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const showDialog = close && Boolean(offer);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!showDialog || !dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, [showDialog]);
  const user = useUserStore((state) => state.user)
	const {showMessage} = useMessage();

  const {register, handleSubmit, control, reset, formState: { errors, isSubmitting }} = useForm<ApplicationFormInputs>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      fullName: [user.firstname, user.lastname].filter(Boolean).join(" ").trim(),
      email: user.email,
      phone: user.number,
      linkedInUrl: "",
      portfolioUrl: "",
      githubUrl: "",
      additionalInfo: "",
    },
  })

  const additionalInfo = useWatch({ control, name: "additionalInfo" }) || "";
  const resumeFileList = useWatch({ control, name: "resumeFile" });
  const selectedResume = resumeFileList && resumeFileList.length > 0 ? resumeFileList[0] : null;


  if (!close || !offer) 
      return null;

  const handleSubmits = async (data: ApplicationFormInputs) => {
    const file = data.resumeFile[0];
    setSubmitError("");

    try {
      const urls: string[] = [];
      if (data.linkedInUrl.trim()) 
        urls.push(data.linkedInUrl.trim());
      if (data.portfolioUrl.trim()) 
        urls.push(data.portfolioUrl.trim());
      if (data.githubUrl.trim()) 
        urls.push(data.githubUrl.trim());
      
      const applicationPayload: Application = {
        offerId: offer.id,
        userId: user.id,
        companyId: offer.companyId,
        fullName: data.fullName,
        applicationEmail: data.email,
        applicationPhone: data.phone.replace(/[\s()-]/g, ""),
        description: data.additionalInfo || "",
        applicationUrls: urls,
        reviewProcess: "INIT_REVIEW",
        isInReview: false,
        isInShortList: false,
        isInInterview: false,
        isRejected: false,
        isHired: false,
      };

      setUploadProgress(undefined);
      const response = await createApplication(applicationPayload, file, ({ progress }) => setUploadProgress(progress));

      if (response.status >= 200 && response.status < 300) {
        await showUploadComplete(setUploadProgress);
        reset();
        showMessage(
          "success",
          `Your application for ${offer.offerTitle} has been sent`,
          "Send Application"
        );
        onApplied();
      }
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Failed to apply. Please try again."));
    }
  };

  const contactFields = [
    { name: "fullName", label: "Full name", type: "text", placeholder: "Your full name", autoComplete: "name" },
    { name: "email", label: "Email address", type: "email", placeholder: "you@example.com", autoComplete: "email" },
    { name: "phone", label: "Phone number", type: "tel", placeholder: "+212 600 000 000", autoComplete: "tel" },
  ] as const;
  const links = [
    { name: "linkedInUrl", label: "LinkedIn URL" },
    { name: "portfolioUrl", label: "Portfolio URL" },
    { name: "githubUrl", label: "GitHub URL" },
  ] as const;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="application-form-heading"
      onCancel={(event) => { event.preventDefault(); if (!isSubmitting) onClose?.(); }}
      onClick={(event) => { if (!isSubmitting && event.target === event.currentTarget) onClose?.(); }}
      className="hp-panel fixed inset-0 m-auto max-h-[calc(100dvh_-_1.5rem)] w-[calc(100%_-_1.5rem)] max-w-2xl overflow-y-auto p-0 text-[var(--hp-ink)] backdrop:bg-[#19262c]/55"
    >
      <div className="min-w-0">
        <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[var(--hp-line)] bg-[var(--hp-surface)] px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id="application-form-heading" className="hp-heading text-2xl">Apply for this role</h2>
            <p className="mt-1 break-words text-sm text-[var(--hp-muted)]">
              {offer.offerTitle}{company?.name && ` · ${company.name}`}{offer.jobType && ` · ${formatLabel(offer.jobType)}`}
            </p>
          </div>
          <button type="button" aria-label="Close application" disabled={isSubmitting} onClick={onClose} className="hp-secondary !px-2.5">
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>
        <form onSubmit={handleSubmit(handleSubmits)} noValidate className="grid gap-6 px-4 py-5 sm:px-6">
          <fieldset className="grid min-w-0 gap-3 sm:grid-cols-2">
            <legend className="mb-3 font-semibold">Contact information</legend>
            {contactFields.map(({ name, label, type, placeholder, autoComplete }) => (
              <div key={name} className={name === "fullName" ? "sm:col-span-2" : undefined}>
                <label htmlFor={`application-${name}`} className="mb-1.5 block text-sm font-semibold">{label} *</label>
                <input
                  {...register(name)}
                  id={`application-${name}`}
                  type={type}
                  autoComplete={autoComplete}
                  placeholder={placeholder}
                  aria-invalid={Boolean(errors[name])}
                  aria-required="true"
                  aria-describedby={errors[name] ? `application-${name}-error` : undefined}
                  className="hp-input w-full"
                />
                {errors[name] && <p id={`application-${name}-error`} className="mt-1 text-sm text-rose-800">{errors[name]?.message}</p>}
              </div>
            ))}
          </fieldset>
          <fieldset className="grid min-w-0 gap-3 sm:grid-cols-2">
            <legend className="mb-3 font-semibold">Optional links</legend>
            {links.map(({ name, label }) => (
              <div key={name}>
                <label htmlFor={`application-${name}`} className="mb-1.5 block text-sm font-semibold">{label}</label>
                <input
                  {...register(name)}
                  id={`application-${name}`}
                  type="url"
                  placeholder="https://"
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={errors[name] ? `application-${name}-error` : undefined}
                  className="hp-input w-full"
                />
                {errors[name] && <p id={`application-${name}-error`} className="mt-1 text-sm text-rose-800">{errors[name]?.message}</p>}
              </div>
            ))}
          </fieldset>
          <div>
            <label htmlFor="application-notes" className="mb-1.5 block text-sm font-semibold">Additional information</label>
            <textarea
              {...register("additionalInfo")}
              id="application-notes"
              rows={4}
              placeholder="Add anything else you’d like the hiring team to know."
              aria-invalid={Boolean(errors.additionalInfo)}
              aria-describedby="application-notes-hint"
              className="hp-input min-h-24 w-full resize-y"
              maxLength={500}
            />
            <p id="application-notes-hint" className={`mt-1 text-sm ${errors.additionalInfo ? "text-rose-800" : "text-[var(--hp-muted)]"}`}>
              {errors.additionalInfo?.message ?? `${additionalInfo.length}/500 characters`}
            </p>
          </div>
          <div className="min-w-0">
            <label htmlFor="application-resume" className="mb-1.5 block text-sm font-semibold">Résumé *</label>
            <input
              {...register("resumeFile")}
              id="application-resume"
              className="hp-input w-full file:mr-3 file:rounded file:border-0 file:bg-[var(--hp-accent-wash)] file:px-2 file:py-1 file:font-semibold file:text-[var(--hp-accent-ink)]"
              type="file"
              accept="application/pdf"
              aria-invalid={Boolean(errors.resumeFile)}
              aria-required="true"
              aria-describedby="application-resume-hint"
            />
            <p id="application-resume-hint" className={`mt-1 text-sm ${errors.resumeFile ? "text-rose-800" : "text-[var(--hp-muted)]"}`}>
              {errors.resumeFile?.message as string || "PDF format, up to 5 MB."}
            </p>
            {selectedResume && isSubmitting && <div className="relative mt-2 min-h-10 rounded-md bg-[var(--hp-accent-wash)]"><UploadProgressRing label="Uploading CV" progress={uploadProgress} /></div>}
          </div>
          {submitError && <p role="alert" className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-900">{submitError}</p>}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hp-line)] pt-4">
            <p className="max-w-xs text-xs leading-relaxed text-[var(--hp-muted)]">
              By submitting, you accept the{" "}
              <a href="/terms-of-service" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--hp-accent-ink)] underline">Terms of Service</a> and{" "}
              <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--hp-accent-ink)] underline">Privacy Policy</a>.
            </p>
            <button type="submit" disabled={isSubmitting} className="hp-primary justify-center">
              {isSubmitting ? "Submitting…" : "Submit application"}
            </button>
          </footer>
        </form>
      </div>
    </dialog>
  );
}

export default ApplaySection;
