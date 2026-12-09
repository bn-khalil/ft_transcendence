import { ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router';
import type { ApplicationsCompany } from '../../Services/Types';
import { formatLabel, getStatusStyle } from '../../utils/applicationPresentation';

const columnLayout = 'md:grid-cols-[minmax(0,1.7fr)_minmax(7rem,1fr)_minmax(6.5rem,.8fr)_auto]';

function ApplicationCard({ applications, backTo }: { applications: ApplicationsCompany[]; backTo?: string }) {
  return (
    <>
      <div aria-hidden="true" className={`hidden items-center gap-4 bg-[var(--hp-canvas)] px-5 py-2.5 text-xs font-semibold text-[var(--hp-muted)] md:grid ${columnLayout}`}>
        <span>Candidate and role</span>
        <span>Applied</span>
        <span>Stage</span>
        <span className="w-6" />
      </div>
      <ul className="divide-y divide-[var(--hp-line)]">
        {applications.map((applicant) => {
          const name = applicant.fullName || applicant.username || 'Applicant';
          const initials = name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase();
          const appliedDate = new Date(applicant.appliedDate);
          return (
            <li key={String(applicant.applicationId)}>
              <Link
                to={`/company/application/${applicant.applicationId}/details`}
                state={backTo ? { backTo } : undefined}
                className={`group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-4 transition-colors hover:bg-[var(--hp-canvas)] sm:px-5 md:gap-4 ${columnLayout}`}
              >
                <div className="col-span-2 flex min-w-0 items-center gap-3 md:col-span-1">
                  <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[var(--hp-line)] bg-[var(--hp-accent-wash)] text-xs font-bold text-[var(--hp-accent-ink)]">
                    {applicant.userPhoto ? <img src={applicant.userPhoto} alt="" loading="lazy" className="size-full object-cover" /> : <span aria-hidden="true">{initials}</span>}
                  </div>
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold group-hover:underline">{name}</p>
                    <p className="mt-0.5 break-words text-sm text-[var(--hp-muted)]">{applicant.offerTitle}</p>
                  </div>
                </div>
                <span className="pl-13 text-xs text-[var(--hp-muted)] md:pl-0 md:text-sm">
                  <span className="md:sr-only">Applied </span>
                  {applicant.appliedDate && !Number.isNaN(appliedDate.getTime()) ? (
                    <time dateTime={appliedDate.toISOString()}>{format(appliedDate, 'MMM d, yyyy')}</time>
                  ) : 'Date unavailable'}
                </span>
                <span className={`w-fit rounded px-2 py-1 text-xs font-semibold ${getStatusStyle(applicant.status)}`}>
                  {applicant.status === 'INIT_REVIEW' ? 'New application' : formatLabel(applicant.status)}
                </span>
                <ArrowRight aria-hidden="true" size={16} className="mx-1 hidden text-[var(--hp-accent-ink)] md:block" />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default ApplicationCard;
