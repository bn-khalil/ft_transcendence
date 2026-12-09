import { ArrowLeft, ArrowRight, BriefcaseBusiness, CalendarDays, MapPin } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import type { CreateOffer } from "../../Services/Types";
import { formatOfferDate, formatLabel } from "../../utils/formatOfferLabel";
import CreateOfferStepSection from "./CreateOfferStepSection";

interface OfferEditorLayoutProps {
  title: string;
  submitLabel: string;
  currentStep: number;
  offer: CreateOffer;
  companyName: string;
  children: ReactNode;
  onExit: () => void;
  onBack: () => void;
  onNext: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  busy?: boolean;
}

export default function OfferEditorLayout({
  title, submitLabel, currentStep, offer, companyName, children, onExit, onBack, onNext, onSubmit, busy = false,
}: OfferEditorLayoutProps) {
  function submitCurrentStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (currentStep === 1) onNext();
    else onSubmit(event);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-9">
      <header className="mb-6">
        <button type="button" onClick={onExit} className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[var(--hp-muted)] hover:text-[var(--hp-accent-ink)]">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back
        </button>
        <h1 className="hp-heading text-3xl sm:text-4xl">{title}</h1>
      </header>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-start xl:gap-7">
      <form className="hp-panel min-w-0" aria-busy={busy} onSubmit={submitCurrentStep}>
        <CreateOfferStepSection currentStep={currentStep} />
        <fieldset disabled={busy} className="w-full min-w-0 px-4 sm:px-6">{children}</fieldset>
        <div className="flex items-center gap-2 border-t border-[var(--hp-line)] px-4 py-4 sm:px-6">
          {currentStep > 1 && <button type="button" onClick={onBack} disabled={busy} className="hp-secondary"><ArrowLeft aria-hidden="true" className="size-4" /> Previous step</button>}
          <button type="submit" disabled={busy} className="hp-primary ml-auto">
            {busy ? (currentStep === 1 ? "Checking…" : "Saving…") : currentStep === 1 ? "Continue" : submitLabel}
            {currentStep === 1 && <ArrowRight aria-hidden="true" className="size-4" />}
          </button>
        </div>
      </form>
      <aside aria-label="Listing preview" className="overflow-hidden rounded-[var(--hp-radius)] border border-[var(--hp-rail-line)] bg-[var(--hp-workspace-rail)] text-[var(--hp-rail-ink)] xl:sticky xl:top-8">
        <div className="flex items-center gap-2.5 border-b border-[var(--hp-rail-line)] px-4 py-3 text-sm font-bold">
          <BriefcaseBusiness size={16} aria-hidden="true" className="text-[var(--hp-rail-accent)]" /> Listing preview
        </div>
        <div className="grid gap-3 p-4">
          {companyName && <span className="break-words text-xs font-semibold text-[var(--hp-rail-muted)]">{companyName}</span>}
          <h2 className="break-words text-xl leading-tight font-bold">{offer.offerTitle || 'Job title'}</h2>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            {offer.jobType && <span className="rounded border border-[var(--hp-rail-line)] px-2 py-1">{formatLabel(offer.jobType)}</span>}
            {offer.offerCityName && <span className="inline-flex items-center gap-1 break-all rounded border border-[var(--hp-rail-line)] px-2 py-1"><MapPin aria-hidden="true" size={13} /> {offer.offerCityName}</span>}
          </div>
          {offer.offerEndsAt && <p className="flex items-center gap-2 text-xs text-[var(--hp-rail-muted)]"><CalendarDays size={14} aria-hidden="true" /> Closes {formatOfferDate(offer.offerEndsAt)}</p>}
          {offer.offerBio && <p className="line-clamp-4 break-words text-sm text-[var(--hp-rail-muted)]">{offer.offerBio}</p>}
        </div>
      </aside>
      </div>
    </div>
  );
}
