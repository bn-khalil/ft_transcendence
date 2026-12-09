import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, ClipboardList,
  Inbox, SlidersHorizontal, UserRoundCheck,
} from 'lucide-react';
import { addDays, format, formatDistanceToNow } from 'date-fns';
import useCompanyStore from '../AuthPages/Companystore';
import type { ApplicationsCompany, OfferList } from '../../Services/Types';
import { applicationStages, formatLabel } from '../../utils/applicationPresentation';
import {
  applicationListHref, countLabel, getApplicationCounts, getApplicationTrend, hiringDate,
  openOffers, readHiringApplications, readHiringOffers,
} from './hiringOverviewData';
import './hiring-overview.css';

const roleSorts = [
  { value: 'volume', label: 'Most applications' },
  { value: 'closing', label: 'Closing soon' },
  { value: 'recent', label: 'Newest listings' },
] as const;
type RoleSort = typeof roleSorts[number]['value'];

function SectionTitle({ id, title, description, action }: {
  id: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="hp-hiring-section-head">
      <div>
        <h2 id={id}>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </header>
  );
}

function TrendChart({ series }: { series: ReturnType<typeof getApplicationTrend>['series'] }) {
  const recentIndex = series.findLastIndex(({ count }) => count > 0);
  const [selected, setSelected] = useState(Math.max(0, recentIndex));
  const [hovered, setHovered] = useState<number>();
  const active = hovered ?? selected;
  const interval = Math.max(1, Math.ceil(Math.max(...series.map(({ count }) => count)) / 3));
  const maximum = interval * 3;
  const shown = series[active];

  function moveSelection(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number;
    switch (event.key) {
      case 'ArrowLeft': nextIndex = Math.max(0, index - 1); break;
      case 'ArrowRight': nextIndex = Math.min(series.length - 1, index + 1); break;
      case 'Home': nextIndex = 0; break;
      case 'End': nextIndex = series.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setHovered(undefined);
    setSelected(nextIndex);
    event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-day-index="${nextIndex}"]`)?.focus();
  }

  return (
    <div className="hp-hiring-graph">
      <div className="hp-hiring-chart-day" aria-hidden="true">
        <time dateTime={shown.key}>{format(shown.date, 'EEEE, MMM d')}</time>
        <strong>{countLabel(shown.count, 'application')}</strong>
      </div>
      <div className="hp-hiring-plot">
        <div className="hp-hiring-scale" aria-hidden="true">
          {[maximum, interval * 2, interval, 0].map((tick) => <span key={tick}>{tick}</span>)}
        </div>
        <div className="hp-hiring-chart" role="group" aria-label="Daily applications. Use the left and right arrow keys to explore the dates." onPointerLeave={() => setHovered(undefined)}>
          {series.map((day, index) => (
            <button
              key={day.key}
              type="button"
              className="hp-hiring-chart-column"
              data-day-index={index}
              data-highlighted={active === index}
              tabIndex={index === selected ? 0 : -1}
              onClick={() => setSelected(index)}
              onFocus={() => { setHovered(undefined); setSelected(index); }}
              onPointerEnter={() => setHovered(index)}
              onKeyDown={(event) => moveSelection(event, index)}
              aria-label={`${format(day.date, 'EEEE, MMMM d')}, ${countLabel(day.count, 'application')}`}
            >
              <span className="hp-hiring-chart-bar" aria-hidden="true" style={{ height: day.count ? `max(2px, ${day.count / maximum * 100}%)` : 0 }} />
            </button>
          ))}
        </div>
        <div className="hp-hiring-chart-dates" aria-hidden="true">
          {[0, Math.floor((series.length - 1) / 2), series.length - 1].map((index) => (
            <span key={series[index].key}>{format(series[index].date, 'MMM d')}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ApplicationTrend({ applications, now, scope }: { applications: ApplicationsCompany[]; now: Date; scope: string }) {
  const [range, setRange] = useState(14);
  const { series, total, previous } = getApplicationTrend(applications, range, now);
  const change = total - previous;

  return (
    <section className="hp-hiring-panel hp-hiring-trend" aria-labelledby="hiring-trend-title">
      <SectionTitle id="hiring-trend-title" title="Application activity" action={
        <div className="hp-hiring-periods" role="group" aria-label="Application date range">
          {[14, 30].map((days) => (
            <button key={days} type="button" onClick={() => setRange(days)} aria-pressed={range === days}>
              {days} days
            </button>
          ))}
        </div>
      } />
      <div className="hp-hiring-trend-summary" aria-live="polite">
        <strong>{total.toLocaleString()} <span className="sr-only">{total === 1 ? 'application' : 'applications'}</span></strong>
        <div>
          <p>{total === 1 ? 'Application' : 'Applications'} in the past {range} days</p>
          <p className="hp-hiring-period-change">
            {change > 0 ? <ArrowUpRight size={15} aria-hidden="true" /> : change < 0 ? <ArrowDownRight size={15} aria-hidden="true" /> : null}
            {change === 0
              ? `Previous ${range} days: ${previous.toLocaleString()}`
              : `${Math.abs(change).toLocaleString()} ${change > 0 ? 'more' : 'fewer'} than the previous ${range} days`}
          </p>
        </div>
      </div>
      {total > 0 ? <TrendChart key={`${scope}:${range}`} series={series} /> : (
        <div className="hp-hiring-chart-empty">
          <CalendarDays size={22} aria-hidden="true" />
          <p>No applications received in this period.</p>
        </div>
      )}
    </section>
  );
}

function Pipeline({ applications, role }: { applications: ApplicationsCompany[]; role?: OfferList }) {
  const counts = getApplicationCounts(applications);

  return (
    <section className="hp-hiring-panel hp-hiring-pipeline-panel" aria-labelledby="hiring-pipeline-title">
      <SectionTitle id="hiring-pipeline-title" title="Hiring pipeline" description={countLabel(applications.length, 'application') + ' by current stage'} />
      <ul className="hp-hiring-pipeline">
        {applicationStages.map(({ value, label }) => {
          const total = counts[value];
          const share = applications.length ? total / applications.length * 100 : 0;
          return (
            <li key={value} data-stage={value.toLowerCase()}>
              <Link to={applicationListHref(value, role?.offerId)}>
                <span className="hp-hiring-stage-label">{label}</span>
                <span className="hp-hiring-stage-track" aria-hidden="true">
                  <span className="hp-hiring-stage-fill" style={{ width: `${share}%` }} />
                </span>
                <strong>{total.toLocaleString()} <span className="sr-only">{total === 1 ? 'application' : 'applications'}</span></strong>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function HiringQueue({ applications, offers, role, now, onShowClosing }: {
  applications?: ApplicationsCompany[];
  offers?: OfferList[];
  role?: OfferList;
  now: Date;
  onShowClosing: () => void;
}) {
  if (!applications || !offers) return null;

  const counts = getApplicationCounts(applications);
  const reviewing = counts.INIT_REVIEW;
  const shortlisted = counts.SHORTLISTED;
  const closingCutoff = addDays(now, 7);
  const closing = openOffers(role ? [role] : offers, now).flatMap((offer) => {
    const deadline = hiringDate(offer.dueDate);
    return deadline && deadline <= closingCutoff ? [{ offer, deadline }] : [];
  });
  const nextDeadline = closing.length === 1 && closing[0];

  return (
    <section className="hp-hiring-panel hp-hiring-queue" aria-labelledby="hiring-queue-title">
      <SectionTitle id="hiring-queue-title" title="Needs attention" />
      {reviewing === 0 && shortlisted === 0 && closing.length === 0 ? (
        <div className="hp-hiring-queue-empty">
          <UserRoundCheck size={20} aria-hidden="true" />
          <p>No new applications, shortlisted candidates, or upcoming deadlines.</p>
        </div>
      ) : (
        <ul className="hp-hiring-queue-list">
          {reviewing > 0 && (
            <li>
              <Link to={applicationListHref('INIT_REVIEW', role?.offerId)}>
                <span className="hp-hiring-queue-icon"><Inbox size={17} aria-hidden="true" /></span>
                <span><strong>Review new applicants</strong><small>{countLabel(reviewing, 'application')} awaiting first review</small></span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
          )}
          {shortlisted > 0 && (
            <li>
              <Link to={applicationListHref('SHORTLISTED', role?.offerId)}>
                <span className="hp-hiring-queue-icon"><UserRoundCheck size={17} aria-hidden="true" /></span>
                <span><strong>Follow up on your shortlist</strong><small>{countLabel(shortlisted, 'shortlisted candidate')}</small></span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
          )}
          {nextDeadline && (
            <li>
              <Link to={`/company/offers/${nextDeadline.offer.offerId}`}>
                <span className="hp-hiring-queue-icon"><CalendarDays size={17} aria-hidden="true" /></span>
                <span>
                  <strong>{nextDeadline.offer.offerTitle}</strong>
                  <small>Closing {formatDistanceToNow(nextDeadline.deadline, { addSuffix: true })}</small>
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
          )}
          {closing.length > 1 && (
            <li>
              <button type="button" onClick={onShowClosing}>
                <span className="hp-hiring-queue-icon"><CalendarDays size={17} aria-hidden="true" /></span>
                <span><strong>{countLabel(closing.length, 'listing')} closing soon</strong><small>See deadlines in the next seven days</small></span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}

function RecentApplicants({ applications, role }: { applications: ApplicationsCompany[]; role?: OfferList }) {
  const recent = applications.slice(0, 5);
  return (
    <section className="hp-hiring-panel hp-hiring-recent" aria-labelledby="recent-applications-title">
      <SectionTitle id="recent-applications-title" title="Latest applications" action={
        <Link to={applicationListHref(undefined, role?.offerId)} className="hp-hiring-text-link">View all <ArrowRight size={14} aria-hidden="true" /></Link>
      } />
      {recent.length ? (
        <ol className="hp-hiring-timeline">
          {recent.map((application) => {
            const date = hiringDate(application.appliedDate);
            return (
              <li key={application.applicationId}>
                <Link to={`/company/application/${application.applicationId}/details`}>
                  <span>
                    <strong>{application.fullName || application.username || 'Applicant'}</strong>
                    <small>{application.offerTitle}</small>
                  </span>
                  {date && <time dateTime={date.toISOString()}>{format(date, 'MMM d')}</time>}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ol>
      ) : <p className="hp-hiring-empty-copy">New applications will appear here.</p>}
    </section>
  );
}

function RolePerformance({ offers, applications, now, role, onRoleChange, sort, onSortChange }: {
  offers: OfferList[];
  applications?: ApplicationsCompany[];
  now: Date;
  role?: OfferList;
  onRoleChange: (value: string) => void;
  sort: RoleSort;
  onSortChange: (value: RoleSort) => void;
}) {
  const incoming = new Map<string, number>();
  applications?.forEach(({ offerId, status }) => {
    if (status === 'INIT_REVIEW') incoming.set(offerId, (incoming.get(offerId) ?? 0) + 1);
  });
  const sorted = sort === 'closing' ? openOffers(offers, now).sort(
    (first, second) => Number(hiringDate(first.dueDate)) - Number(hiringDate(second.dueDate)),
  ) : [...offers].sort((first, second) => sort === 'volume'
    ? second.applications - first.applications
    : Number(hiringDate(second.datePosted)) - Number(hiringDate(first.datePosted)));

  return (
    <section className="hp-hiring-panel hp-hiring-role-table" id="hiring-role-table" tabIndex={-1} aria-labelledby="role-performance-title">
      <SectionTitle id="role-performance-title" title="Job performance" description="Application volume and deadlines by listing." action={
        offers.length > 0 && <label className="hp-hiring-select">
          <span className="sr-only">Sort job performance</span>
          <select value={sort} onChange={(event) => {
            const sortOption = roleSorts.find(({ value }) => value === event.target.value);
            if (sortOption) onSortChange(sortOption.value);
          }} className="hp-input">
            {roleSorts.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      } />
      {sorted.length === 0 ? (
        <p className="hp-hiring-empty-copy">{offers.length ? 'No listings are currently accepting applications.' : 'Post a job to track its performance here.'}</p>
      ) : (
        <>
          <div aria-hidden="true" className="hp-hiring-table-header"><span>Job listing</span><span>Applications</span><span>Deadline</span><span>Overview</span></div>
          <ul className="hp-hiring-role-rows">
            {sorted.slice(0, 6).map((offer) => {
              const deadline = hiringDate(offer.dueDate);
              const expired = deadline && deadline < now;
              const unread = incoming.get(offer.offerId);
              const selected = role?.offerId === offer.offerId;

              return (
                <li key={offer.offerId}>
                  <div className="hp-hiring-role-name">
                    <Link to={`/company/offers/${offer.offerId}`}>{offer.offerTitle}</Link>
                    <small>{formatLabel(offer.jobType)}</small>
                  </div>
                  <Link to={applicationListHref(undefined, offer.offerId)} className="hp-hiring-role-volume">
                    <strong>{offer.applications.toLocaleString()}</strong><span className="hp-hiring-mobile-application-label">{offer.applications === 1 ? 'application' : 'applications'}</span>
                    {!!unread && <small>{`${unread} new`}</small>}
                    <span className="sr-only">View applications for {offer.offerTitle}</span>
                  </Link>
                  <div className="hp-hiring-role-deadline">
                    {deadline ? <time dateTime={deadline.toISOString()}>{format(deadline, 'MMM d, yyyy')}</time> : <span>Unavailable</span>}
                    {expired && <small>Closed</small>}
                  </div>
                  <button type="button" aria-pressed={selected} onClick={() => onRoleChange(selected ? '' : offer.offerId)}
                    aria-label={selected ? `Selected: ${offer.offerTitle}. Clear overview filter` : `Focus overview on ${offer.offerTitle}`}>
                    {selected ? 'Selected' : 'Focus'} <ArrowUpRight size={13} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <div className="hp-hiring-table-footer">
        <Link to="/company/offers" className="hp-hiring-text-link">Manage listings <ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

export default function HiringOverview() {
  const id = useCompanyStore((state) => state.company.id);
  const [params, setParams] = useSearchParams();
  const [roleSort, setRoleSort] = useState<RoleSort>('volume');
  const roleId = params.get('offer') ?? '';
  const now = new Date();
  const applicationQuery = useQuery({
    queryKey: ['hiring-overview', id, 'applications'],
    enabled: Boolean(id),
    queryFn: () => readHiringApplications(id),
  });
  const offerQuery = useQuery({
    queryKey: ['hiring-overview', id, 'offers'],
    enabled: Boolean(id),
    queryFn: () => readHiringOffers(id),
  });
  const offers = offerQuery.data;
  const role = offers?.find(({ offerId }) => offerId === roleId);
  const applications = role
    ? applicationQuery.data?.filter(({ offerId }) => offerId === role.offerId)
    : applicationQuery.data;
  const counts = applications && getApplicationCounts(applications);

  function selectRole(offerId: string) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (offerId) next.set('offer', offerId);
      else next.delete('offer');
      return next;
    });
  }

  const metrics = [
    { key: 'listings', label: 'Open listings', total: offers && openOffers(role ? [role] : offers, now).length, to: role ? `/company/offers/${role.offerId}` : '/company/offers', icon: BriefcaseBusiness },
    { key: 'applications', label: 'Applications', total: applications?.length, to: applicationListHref(undefined, role?.offerId), icon: ClipboardList },
    { key: 'review', label: 'Awaiting review', total: counts?.INIT_REVIEW, to: applicationListHref('INIT_REVIEW', role?.offerId), icon: Inbox },
    { key: 'interviews', label: 'In interview stage', total: counts?.INTERVIEW, to: applicationListHref('INTERVIEW', role?.offerId), icon: CalendarDays },
  ];
  const failed = applicationQuery.isError || offerQuery.isError;

  return (
    <div className="hp-hiring-overview">
      <header className="hp-hiring-header">
        <h1>Hiring overview</h1>
        <div className="hp-hiring-scope">
          <label className="hp-hiring-select">
            <span className="hp-hiring-scope-label"><SlidersHorizontal size={14} aria-hidden="true" /> Job listing</span>
            <select value={role?.offerId ?? ''} onChange={(event) => selectRole(event.target.value)}
              disabled={!offers?.length} aria-label="Filter overview by job listing" className="hp-input">
              <option value="">All job listings</option>
              {offers?.map((offer) => <option key={offer.offerId} value={offer.offerId}>{offer.offerTitle}</option>)}
            </select>
          </label>
          <p className="sr-only" aria-live="polite">{role ? `Showing activity for ${role.offerTitle}` : 'Showing activity across all job listings'}</p>
        </div>
      </header>

      <section className="hp-hiring-metrics" aria-label="Hiring totals">
        {metrics.map(({ key, label, total, to, icon: Icon }) => (
          <Link to={to} key={key} data-review={key === 'review' && Boolean(total)}>
            <span className="hp-hiring-metric-label"><Icon size={17} aria-hidden="true" />{label}</span>
            <span className="hp-hiring-metric-data">
              <strong>{total === undefined ? <><span aria-hidden="true">—</span><span className="sr-only">Unavailable</span></> : total.toLocaleString()}</strong>
              <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>

      {failed && (
        <div role="alert" className="hp-hiring-panel hp-hiring-load-state">
          <p>{applicationQuery.isError && offerQuery.isError ? 'Could not load your hiring overview.' : applicationQuery.isError ? 'Could not load application activity.' : 'Could not load job listings.'}</p>
          <button type="button" className="hp-secondary" onClick={() => {
            if (applicationQuery.isError) void applicationQuery.refetch();
            if (offerQuery.isError) void offerQuery.refetch();
          }} disabled={applicationQuery.isFetching || offerQuery.isFetching}>Try again</button>
        </div>
      )}

      {!applications && applicationQuery.isPending && (
        <div role="status" className="hp-hiring-panel hp-hiring-loading">
          <span className="sr-only">Loading application activity</span>
          <div className="hp-skeleton" aria-hidden="true" />
          <div className="hp-skeleton" aria-hidden="true" />
        </div>
      )}
      {applications && (
        <div className="hp-hiring-columns">
          <ApplicationTrend applications={applications} now={now} scope={role?.offerId ?? ''} />
          <HiringQueue applications={applications} offers={offers} role={role} now={now} onShowClosing={() => {
            setRoleSort('closing');
            const performance = document.getElementById('hiring-role-table');
            performance?.focus({ preventScroll: true });
            performance?.scrollIntoView({ block: 'start' });
          }} />
          <Pipeline applications={applications} role={role} />
          <RecentApplicants applications={applications} role={role} />
        </div>
      )}
      {offers && <RolePerformance offers={offers} applications={applicationQuery.data} now={now} role={role} onRoleChange={selectRole} sort={roleSort} onSortChange={setRoleSort} />}
    </div>
  );
}
