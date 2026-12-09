import { CalendarDays, ExternalLink, MapPin } from 'lucide-react';
import { format, isValid } from 'date-fns';
import type { InterviewDto } from '../../Services/Types';
import { formatLabel } from '../../utils/applicationPresentation';

function meetingLink(location?: string) {
  if (!location) return undefined;
  try {
    const url = new URL(location);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export default function Interview({ interview }: { interview: InterviewDto }) {
  const date = interview.interviewDate ? new Date(interview.interviewDate.replace(' ', 'T')) : undefined;
  const validDate = date && isValid(date) ? date : undefined;
  const url = meetingLink(interview.location);
  const scheduled = interview.status === 'SCHEDULED';
  const statusStyle = interview.status === 'CANCELLED' ? 'bg-rose-50 text-rose-800' :
    interview.status === 'COMPLETED' ? 'bg-green-50 text-green-800' : 'bg-[var(--hp-accent-wash)] text-[var(--hp-accent-ink)]';

  return (
    <section aria-label="Interview booking" className="hp-panel overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--hp-line)] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-md bg-[var(--hp-accent-wash)] text-[var(--hp-accent-ink)]">
            <CalendarDays aria-hidden="true" size={20} />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold tracking-tight">Interview</h3>
            {validDate ? <time dateTime={format(validDate, "yyyy-MM-dd'T'HH:mm:ss")} className="text-sm text-[var(--hp-muted)]">
              {format(validDate, 'EEEE, MMM d, yyyy · h:mm a')}
            </time> : <p className="text-sm text-[var(--hp-muted)]">Time unavailable</p>}
          </div>
        </div>
        <span className={`rounded-md px-2 py-1 text-xs font-semibold ${statusStyle}`}>{formatLabel(interview.status)}</span>
      </div>
      {(interview.location || interview.notes) && (
        <div className="space-y-4 p-4 text-sm sm:p-5">
          {interview.location && (
            <div className="flex min-w-0 items-start gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--hp-accent-ink)]" />
              {scheduled && url ? (
                <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 items-start gap-1.5 font-semibold text-[var(--hp-accent-ink)] hover:underline">
                  Open meeting link <ExternalLink aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                </a>
              ) : <span className="min-w-0 break-words">{interview.location}</span>}
            </div>
          )}
          {interview.notes && (
            <div>
              <h4 className="mb-1 font-semibold">Interview notes</h4>
              <p className="whitespace-pre-wrap break-words leading-relaxed text-[var(--hp-muted)]">{interview.notes}</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
