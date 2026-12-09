import { format, isValid } from "date-fns";
import { ArrowDownRight } from "lucide-react";
import type { ReactNode } from "react";
import type { Offer } from "../../Services/Types";
import { formatLabel } from "../../utils/formatOfferLabel";

export interface DetailsOfferSectionProps {
  offer?: Pick<Offer, "offerBio" | "jobType" | "offerEndsAt" | "offerCategories"> & Partial<Offer>;
  className?: string;
  action?: ReactNode;
  relatedSections?: { id: string; label: string }[];
}

function formatDate(value?: string | Date) {
  if (!value) return undefined;
  const date = new Date(value);
  return isValid(date) ? format(date, "MMM d, yyyy") : undefined;
}

export default function DetailsOfferSection({ offer, className, action, relatedSections }: DetailsOfferSectionProps) {
  if (!offer) return null;

  const isClosed = Boolean(offer.offerEndsAt && new Date(offer.offerEndsAt) < new Date());
  const sections = [
    { id: "job-responsibilities", label: "Responsibilities", items: offer.offerResponsibilities },
    { id: "job-requirements", label: "Requirements", items: offer.offerRequirements },
    { id: "job-other-skills", label: "Other skills", items: offer.offerAdditions },
  ].map(({ id, label, items }) => ({ id, label, items: items?.map((item) => item.trim()).filter(Boolean) ?? [] }))
    .filter(({ items }) => items.length > 0);
  const contents = relatedSections ? [{ id: "job-overview", label: "Overview" }, ...sections, ...relatedSections] : [];
  const deadline = formatDate(offer.offerEndsAt);
  const facts = [
    { label: "Apply by", value: deadline },
    { label: "Listed", value: formatDate(offer.offerStartAt) },
    { label: "Employment type", value: formatLabel(offer.jobType) },
  ].filter(({ value }) => Boolean(value));

  return (
    <section className={className ?? "mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10"} aria-label="Job details">
      {contents.length > 1 && (
        <nav aria-label="On this job listing" className="mb-4 rounded-lg border border-[var(--hp-line)] bg-[var(--hp-surface)] px-2 py-1.5 sm:mb-8 sm:px-3">
          <ul className="flex flex-wrap gap-1">
            {contents.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-[var(--hp-muted)] hover:bg-[var(--hp-accent-wash)] hover:text-[var(--hp-accent-ink)] sm:px-3">
                  {label} <ArrowDownRight aria-hidden="true" className="hidden size-3.5 text-[var(--hp-accent-ink)] sm:block" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-10">
        <div className="contents lg:sticky lg:top-5 lg:col-start-2 lg:row-start-1 lg:block">
          {action && (
            <div className="hp-panel overflow-hidden bg-[var(--hp-accent-wash)] p-3 sm:p-5 lg:rounded-b-none">
              {action}
              {deadline && !isClosed && <p className="mt-2 px-2 text-center text-xs font-medium text-[var(--hp-muted)] lg:hidden">Apply by {deadline}</p>}
            </div>
          )}
          <aside className={`hp-panel order-last space-y-5 p-5 ${action ? "lg:rounded-t-none lg:border-t-0" : ""}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hp-line)] pb-3">
              <h2 className="hp-heading text-lg">At a glance</h2>
              <span className={`rounded-md px-2 py-1 text-xs font-semibold ${isClosed ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}>{isClosed ? "Closed" : "Open"}</span>
            </div>
            {facts.length > 0 && (
              <dl className="grid gap-4 text-sm">
                {facts.map(({ label, value }) => (
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1" key={label}>
                    <dt className="text-[var(--hp-muted)]">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {!!offer.offerCategories?.length && (
              <section className="border-t border-[var(--hp-line)] pt-4">
                <h3 className="text-sm font-semibold">Categories</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {offer.offerCategories.map((category) => <li key={category} className="rounded-md bg-[var(--hp-accent-wash)] px-2.5 py-1 text-xs font-semibold text-[var(--hp-accent-ink)]">{formatLabel(category)}</li>)}
                </ul>
              </section>
            )}
          </aside>
        </div>
        <article className="hp-panel min-w-0 divide-y divide-[var(--hp-line)] px-5 sm:px-7 lg:col-start-1 lg:row-start-1">
          <section id="job-overview" tabIndex={-1} aria-labelledby="job-overview-heading" className="scroll-mt-24 py-6 sm:py-7">
            <h2 id="job-overview-heading" className="hp-heading text-2xl">About the role</h2>
            <p className="mt-3 max-w-[70ch] break-words whitespace-pre-wrap leading-7 text-[var(--hp-muted)]">{offer.offerBio || "The hiring company hasn’t provided a description."}</p>
          </section>
          {sections.map(({ id, label, items }) => (
            <section id={id} tabIndex={-1} aria-labelledby={`${id}-heading`} className="scroll-mt-24 py-6 sm:py-7" key={id}>
              <h2 id={`${id}-heading`} className="hp-heading text-xl">{label}</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-[var(--hp-muted)] marker:text-[var(--hp-accent-ink)]">
                {items.map((item, index) => <li key={index} className="break-words">{item}</li>)}
              </ul>
            </section>
          ))}
        </article>
      </div>
    </section>
  );
}
