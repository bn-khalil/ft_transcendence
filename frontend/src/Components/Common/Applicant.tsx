import { Building2, ArrowUpRight } from 'lucide-react';
import { format, isValid } from 'date-fns';
import type { Application } from '../../Services/Types';

export default function Applicant({ application }: { application: Application }) {
  const date = application.createdAt ? new Date(application.createdAt) : undefined;
  const applied = date && isValid(date) ? date : undefined;
  const urls = application.applicationUrls?.filter((url) => /^https?:\/\//i.test(url)) ?? [];

  return (
    <section className="hp-panel divide-y divide-[var(--hp-line)]" aria-labelledby="submitted-application-title">
      <div className="flex items-center gap-3 p-4 sm:p-5">
        <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md border border-[var(--hp-line)] bg-[var(--hp-canvas)] text-[var(--hp-accent-ink)]">
          {application.CompanyPhoto ? <img src={application.CompanyPhoto} alt="" width="40" height="40" loading="lazy" className="size-full object-cover" /> : <Building2 size={18} aria-hidden="true" />}
        </span>
        <div>
          <h2 id="submitted-application-title" className="hp-heading text-xl">Submitted application</h2>
          {applied && <time dateTime={applied.toISOString()} className="mt-1 block text-sm text-[var(--hp-muted)]">{format(applied, 'MMM d, yyyy')}</time>}
        </div>
      </div>
      <dl className="grid min-w-0 gap-4 px-4 py-4 text-sm sm:grid-cols-2 sm:px-5 lg:grid-cols-3">
        <div className="min-w-0">
          <dt className="mb-1 text-xs font-semibold text-[var(--hp-muted)]">Name</dt>
          <dd className="break-words font-semibold">{application.fullName}</dd>
        </div>
        <div className="min-w-0">
          <dt className="mb-1 text-xs font-semibold text-[var(--hp-muted)]">Email</dt>
          <dd className="break-all">{application.applicationEmail}</dd>
        </div>
        <div className="min-w-0">
          <dt className="mb-1 text-xs font-semibold text-[var(--hp-muted)]">Phone</dt>
          <dd className="break-words">{application.applicationPhone}</dd>
        </div>
      </dl>
      {(application.description || urls.length > 0) && (
        <div className="space-y-3 px-4 py-4 text-sm sm:px-5">
          {application.description && (
            <div>
              <h3 className="mb-1 font-semibold">Your message</h3>
              <p className="whitespace-pre-wrap break-words leading-relaxed text-[var(--hp-muted)]">{application.description}</p>
            </div>
          )}
          {urls.length > 0 && (
            <ul className="space-y-1.5">
              {urls.map((url, index) => (
                <li key={index}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 break-all font-semibold text-[var(--hp-accent-ink)] hover:underline">
                    {url} <ArrowUpRight size={14} aria-hidden="true" className="shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
