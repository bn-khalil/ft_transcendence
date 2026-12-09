import { ArrowUpRight, Briefcase, CalendarDays, MapPin } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import type { OfferCardProps } from "../../Services/Types";
import { formatLabel } from "../../utils/formatOfferLabel";
import useUserStore from "../../Pages/AuthPages/userStore";
import "./offer-card.css";

const deadlineFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" });

export default function OfferCard({ offer, from, structured = false }: OfferCardProps & { from?: string; structured?: boolean }) {
  const user = useUserStore((state) => state.user);
  const current = useLocation();
  const [now] = useState(() => Date.now());
  const isCandidate = Boolean(localStorage.getItem("token") && user?.id && user?.role === "USER");
  const searchPath = isCandidate ? "/jobs" : "/find-jobs";
  const source = from ?? (current.pathname === searchPath ? current.pathname + current.search : undefined);
  const onward = source ? `?${new URLSearchParams({ from: source })}` : "";
  const location = offer.offerCityName;
  const type = formatLabel(offer.offerJobType);
  const category = formatLabel(offer.offerCategories?.[0]);
  const deadline = offer.offerEndsAt ? new Date(offer.offerEndsAt) : undefined;
  const validDeadline = deadline && !Number.isNaN(deadline.getTime());
  const closed = validDeadline && deadline.getTime() < now;
  const initials = offer.companyName?.trim().split(/\s+/).slice(0, 2).map((word) => word.charAt(0)).join("").toUpperCase();
  const identity = (
    <>
      <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--hp-line)] bg-[var(--hp-accent-wash)] font-display text-sm font-bold text-[var(--hp-accent-ink)]" aria-hidden="true">
        {offer.companyLogo ? <img src={offer.companyLogo} alt="" width={44} height={44} loading="lazy" className="size-full object-cover" /> : initials || <Briefcase className="size-5" />}
      </span>
      <span className="min-w-0">
        <span className="block break-words font-display text-lg font-bold leading-tight group-hover:text-[var(--hp-accent-ink)] group-focus-visible:text-[var(--hp-accent-ink)]">{offer.offerTitle}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[var(--hp-muted)]">
          {offer.companyName && <span className="break-words">{offer.companyName}</span>}
          {location && <span className="inline-flex min-w-0 items-center gap-1 break-words"><MapPin aria-hidden="true" className="size-3.5 shrink-0" />{location}</span>}
        </span>
      </span>
    </>
  );
  const classification = (
    <>
      {type && <span className="w-fit rounded-full bg-[var(--hp-accent-wash)] px-2 py-1 font-semibold leading-none text-[var(--hp-accent-ink)]">{type}</span>}
      {category && <span>{category}</span>}
    </>
  );
  const applicationDeadline = closed ? (
    <span className="font-semibold text-[var(--hp-danger)]">Closed</span>
  ) : validDeadline ? (
    <span className="inline-flex items-center gap-1.5"><CalendarDays aria-hidden="true" className="size-3.5 shrink-0" /> <span><span className={structured ? "job-result-deadline-prefix" : undefined}>Apply by </span>{deadlineFormat.format(deadline)}</span></span>
  ) : null;
  const affordance = (
    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-[var(--hp-line)] bg-[var(--hp-surface)] text-[var(--hp-muted)] transition-colors group-hover:border-[var(--hp-accent)] group-hover:bg-[var(--hp-accent-wash)] group-hover:text-[var(--hp-accent-ink)]">
      <ArrowUpRight aria-hidden="true" className="size-4" />
    </span>
  );

  return (
    <Link
      to={`/${isCandidate ? "job" : "offer"}/${offer.id}${onward}`}
      state={{ listing: offer }}
      className={`group h-full min-w-0 rounded-[inherit] px-4 py-4 transition-colors hover:bg-[var(--hp-canvas)] focus-visible:-outline-offset-2 sm:px-5 ${structured ? "job-result-row" : "flex items-start gap-3 sm:gap-4"}`}
    >
      {structured ? (
        <>
          <span className="job-result-identity min-w-0">{identity}</span>
          <span className="job-result-type flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--hp-muted)]">{classification}</span>
          <span className="job-result-deadline min-w-0 text-xs font-medium text-[var(--hp-muted)]">{applicationDeadline}</span>
          <span className="job-result-arrow justify-self-end">{affordance}</span>
        </>
      ) : (
        <>
          <span className="min-w-0 flex-1">
            <span className="job-result-identity">{identity}</span>
            <span className="ml-14 mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--hp-muted)]">{classification}{applicationDeadline}</span>
          </span>
          {affordance}
        </>
      )}
    </Link>
  );
}
