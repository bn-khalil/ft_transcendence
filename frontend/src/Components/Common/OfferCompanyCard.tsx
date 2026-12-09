import { CalendarDays, Ellipsis, ExternalLink, Trash2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import type { MouseEvent } from "react";
import type { OfferList } from "../../Services/Types";
import { formatLabel, formatOfferDate } from "../../utils/formatOfferLabel";

export interface OfferCompanyCardProps {
  offer: OfferList;
  idx: number;
  openMenuIndex: number | null;
  setOpenMenuIndex: (index: number | null) => void;
  handleDelete: (event: MouseEvent, id: string) => void;
}

export default function OfferCompanyCard({ offer, setOpenMenuIndex, openMenuIndex, handleDelete, idx }: OfferCompanyCardProps) {
  const open = openMenuIndex === idx;
  const detailPath = `/company/offers/${offer.offerId}`;
  const dueDate = formatOfferDate(offer.dueDate);
  const closed = dueDate && new Date(String(offer.dueDate).replace(" ", "T")) < new Date();
  const applicantCount = offer.applications ?? 0;

  return (
    <article className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-x-5 sm:px-5">
      <Link to={detailPath} className="group min-w-0 rounded-sm">
        <h3 className="break-words text-lg font-bold group-hover:text-[var(--hp-accent-ink)]">{offer.offerTitle}</h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--hp-muted)]">
          {formatOfferDate(offer.datePosted) && <span className="inline-flex items-center gap-1"><CalendarDays aria-hidden="true" className="size-3.5" /> Posted {formatOfferDate(offer.datePosted)}</span>}
          {dueDate && <span>{closed ? "Closed" : "Closes"} {dueDate}</span>}
        </p>
      </Link>
      <div className="col-span-2 row-start-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--hp-muted)] sm:col-auto sm:row-auto">
        {dueDate && <span className={`rounded px-2 py-1 text-xs font-semibold ${closed ? 'bg-[var(--hp-canvas)]' : 'bg-emerald-50 text-[var(--hp-positive)]'}`}>{closed ? "Closed" : "Open"}</span>}
        {offer.jobType && <span>{formatLabel(offer.jobType)}</span>}
        <Link to={`/applications?offer=${offer.offerId}`} aria-label={`${applicantCount} ${applicantCount === 1 ? 'applicant' : 'applicants'} for ${offer.offerTitle}`}
          className="inline-flex min-h-8 items-center gap-1.5 rounded px-1.5 font-semibold text-[var(--hp-accent-ink)] hover:bg-[var(--hp-accent-wash)]">
          <Users aria-hidden="true" className="size-4" /> {applicantCount} {applicantCount === 1 ? 'applicant' : 'applicants'}
        </Link>
      </div>
      <div className="relative col-start-2 row-start-1 sm:col-auto sm:row-auto" onKeyDown={(event) => { if (event.key === "Escape") setOpenMenuIndex(null); }}>
        <button
          type="button"
          aria-label={`Actions for ${offer.offerTitle}`}
          aria-expanded={open}
          onClick={() => setOpenMenuIndex(open ? null : idx)}
          className="hp-secondary !min-h-9 !px-2.5"
        >
          <Ellipsis aria-hidden="true" className="size-4" />
        </button>
        {open && (
          <div className="hp-panel absolute right-0 top-full z-20 mt-1 grid min-w-35 gap-0.5 p-1 shadow-md">
            <Link to={detailPath} onClick={() => setOpenMenuIndex(null)} className="flex items-center gap-2 rounded px-3 py-2 text-sm font-semibold hover:bg-[var(--hp-accent-wash)]">
              <ExternalLink aria-hidden="true" className="size-4" /> View or edit
            </Link>
            <button type="button" onClick={(event) => handleDelete(event, offer.offerId)} className="flex items-center gap-2 rounded px-3 py-2 text-left text-sm font-semibold text-rose-800 hover:bg-rose-50">
              <Trash2 aria-hidden="true" className="size-4" /> Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
