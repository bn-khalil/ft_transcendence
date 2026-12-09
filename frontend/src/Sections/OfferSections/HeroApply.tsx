import { ArrowLeft, Building2, Check, Link2, MapPin } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { formatLabel } from "../../utils/formatOfferLabel";

interface OfferHeaderProps {
  title: string;
  city?: string;
  jobType?: string;
  companyName?: string;
  companyLogo?: string;
  companyHref?: string;
  backToJobs: string;
  publicPath?: string;
  action?: ReactNode;
}

export default function HeroApply({
  title, city, jobType, companyName, companyLogo, companyHref, backToJobs, publicPath, action,
}: OfferHeaderProps) {
  const [copyStatus, setCopyStatus] = useState<"ready" | "copied" | "failed">("ready");

  async function copyListingLink() {
    if (!publicPath) return;
    try {
      await navigator.clipboard.writeText(new URL(publicPath, window.location.origin).href);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  const companyIdentity = (
    <>
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-md border border-[var(--hp-rail-line)] bg-white/5">
        {companyLogo ? <img src={companyLogo} alt="" width={36} height={36} className="size-full object-cover" /> : <Building2 aria-hidden="true" className="size-4 text-[var(--hp-rail-accent)]" />}
      </span>
      <span className="min-w-0 break-words">{companyName}</span>
    </>
  );

  return (
    <header className="overflow-hidden border-b border-[var(--hp-rail-line)] bg-[var(--hp-workspace-rail)] text-[var(--hp-rail-ink)]">
      <div className="relative isolate mx-auto max-w-6xl px-4 pb-7 pt-3 sm:px-8 sm:pb-10 sm:pt-4">
        <span aria-hidden="true" className="pointer-events-none absolute -right-17 -top-95 -z-10 hidden size-[51rem] rounded-full border border-[var(--hp-rail-line)] md:block" />
        <span aria-hidden="true" className="pointer-events-none absolute -right-9 -top-84 -z-10 hidden size-[44rem] rounded-full border border-[var(--hp-rail-line)] md:block" />
        <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 border-b border-[var(--hp-rail-line)] pb-2">
          <Link to={backToJobs} className="inline-flex min-h-10 items-center gap-2 rounded text-sm font-semibold text-[var(--hp-rail-muted)] hover:text-[var(--hp-rail-ink)] focus-visible:outline-[var(--hp-rail-accent)]">
            <ArrowLeft aria-hidden="true" className="size-4" /> Back to jobs
          </Link>
          {publicPath && (
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <button type="button" onClick={() => void copyListingLink()} className="inline-flex min-h-10 items-center gap-2 rounded px-2 text-sm font-semibold text-[var(--hp-rail-ink)] transition-colors hover:bg-white/10 focus-visible:outline-[var(--hp-rail-accent)]">
                {copyStatus === "copied" ? <Check aria-hidden="true" className="size-4 text-[var(--hp-rail-accent)]" /> : <Link2 aria-hidden="true" className="size-4 text-[var(--hp-rail-accent)]" />}
                {copyStatus === "copied" ? "Link copied" : "Copy link"}
              </button>
              <span role="status" className={copyStatus === "failed" ? "text-xs text-[var(--hp-rail-ink)]" : "sr-only"}>
                {copyStatus === "failed" ? "Couldn’t access your clipboard." : copyStatus === "copied" ? "Public listing link copied." : ""}
              </span>
            </div>
          )}
        </div>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-5 sm:mt-8">
          <div className="min-w-0 max-w-3xl">
            {companyName && (
              companyHref ? (
                <Link to={companyHref} className="mb-3 inline-flex items-center gap-2 rounded text-sm font-semibold text-[var(--hp-rail-accent)] hover:text-[var(--hp-rail-ink)] focus-visible:outline-[var(--hp-rail-accent)]">
                  {companyIdentity}
                </Link>
              ) : (
                <p className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[var(--hp-rail-muted)]">{companyIdentity}</p>
              )
            )}
            <h1 className="hp-heading max-w-[25ch] text-[clamp(2.2rem,5vw,3.85rem)] leading-none !text-[var(--hp-rail-ink)]">{title}</h1>
            {(city || jobType) && (
              <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-[var(--hp-rail-muted)]">
                {city && <span className="inline-flex min-w-0 items-center gap-1.5 break-words rounded-full border border-[var(--hp-rail-line)] px-3 py-1"><MapPin aria-hidden="true" className="size-3.5 shrink-0" /> {city}</span>}
                {jobType && <span className="rounded-full border border-[var(--hp-rail-line)] px-3 py-1">{formatLabel(jobType)}</span>}
              </p>
            )}
          </div>
          {action && <div className="min-w-0 grow sm:grow-0">{action}</div>}
        </div>
      </div>
    </header>
  );
}
