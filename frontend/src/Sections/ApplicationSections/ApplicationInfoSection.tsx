import { ArrowUpRight } from 'lucide-react';
import { differenceInYears, format } from 'date-fns';
import type { Application, UserObject } from '../../Services/Types';

function ApplicationInfoSection({ user, application }: { user?: UserObject; application: Application }) {
  const birthDate = user?.date ? new Date(user.date) : null;
  const age = birthDate && !Number.isNaN(birthDate.getTime()) ? differenceInYears(new Date(), birthDate) : null;
  const facts = [
    ['Full name', application.fullName || (user ? [user.firstname, user.lastname].filter(Boolean).join(' ') : '')],
    ['Location', user?.location],
    ['Gender', user?.gender],
    ['Date of birth', birthDate && age !== null ? `${format(birthDate, 'MMMM d, yyyy')} (${age} years old)` : ''],
  ].filter(([, value]) => Boolean(value));
  const urls = application.applicationUrls?.filter((url) => /^https?:\/\//i.test(url)) ?? [];

  return (
    <div className="space-y-6 p-4 sm:p-5">
      {facts.length > 0 && <section aria-labelledby="applicant-information-title">
        <h2 id="applicant-information-title" className="hp-heading text-lg">Personal information</h2>
        <dl className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0 border-t border-[var(--hp-line)] pt-3">
              <dt className="text-xs text-[var(--hp-muted)]">{label}</dt>
              <dd className="mt-1 break-words text-sm font-semibold">{value || 'Unavailable'}</dd>
            </div>
          ))}
        </dl>
      </section>}
      <section aria-labelledby="applicant-message-title" className="border-t border-[var(--hp-line)] pt-5">
        <h2 id="applicant-message-title" className="hp-heading text-lg">Application message</h2>
        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--hp-muted)]">
          {application.description || 'The applicant hasn’t added a message.'}
        </p>
        {urls.length > 0 && (
          <ul className="mt-4 divide-y divide-[var(--hp-line)]">
            {urls.map((url, index) => (
              <li key={index}>
                <a href={url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-between gap-3 break-all py-2 text-sm font-semibold text-[var(--hp-accent-ink)] hover:underline">
                  {url} <ArrowUpRight size={15} aria-hidden="true" className="shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default ApplicationInfoSection;
