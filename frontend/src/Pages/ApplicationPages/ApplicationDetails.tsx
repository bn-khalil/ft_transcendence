import { useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BadgeCheck, CalendarDays, CircleUser, ClipboardList, FileText, Mail, Smartphone } from 'lucide-react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { isUuid, type Application, type InterviewDto } from '../../Services/Types';
import { getApplication, editApplicationStatus } from '../../Services/ApplicationServices';
import { createInterView, EditInterview, getInterviewWithApplicationId } from '../../Services/InterviewService';
import { getUserProfileWithID } from '../../network/lib/user';
import { resolveImageUrl } from '../../utils/chatUtils';
import { getErrorMessage } from '../../utils/errorMessage';
import { formatLabel, getStatusStyle } from '../../utils/applicationPresentation';
import { hiringDate } from '../CompanyPages/hiringOverviewData';
import ApplicationInfoSection from '../../Sections/ApplicationSections/ApplicationInfoSection';
import ApplicationResumeSection from '../../Sections/ApplicationSections/ApplicationResumeSection';
import ApplicationProcess from '../../Sections/ApplicationSections/ApplicationProcess';
import { InterviewStage } from '../../Sections/ApplicationSections/InterviewStage';
import useCompanyStore from '../AuthPages/Companystore';

const tabs = [
  { id: 'profile', label: 'Application', icon: CircleUser },
  { id: 'resume', label: 'Résumé', icon: FileText },
  { id: 'progress', label: 'Hiring progress', icon: ClipboardList },
  { id: 'interview', label: 'Interview', icon: CalendarDays },
] as const;

type TabId = typeof tabs[number]['id'];
type Stage = NonNullable<Application['reviewProcess']>;
type Decision = 'HIRED' | 'REJECTED';
type InterviewFields = Pick<InterviewDto, 'interviewDate' | 'location' | 'notes'>;
type ResultNotice = { message: string; type: 'success' | 'warning' | 'error' };

export default function ApplicationDetails() {
  const { id } = useParams();
  return <ApplicantReview key={id} id={id} />;
}

function ApplicantReview({ id }: { id?: string }) {
  const companyId = useCompanyStore((state) => state.company.id);
  const location = useLocation();
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const [notice, setNotice] = useState<ResultNotice>();
  const [saving, setSaving] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const validId = Boolean(id && isUuid(id));
  const applicationKey = ['recruitment-application', companyId, id];
  const applicationQuery = useQuery({
    queryKey: applicationKey,
    enabled: Boolean(companyId && validId),
    queryFn: async () => (await getApplication(id!)).data,
    retry: false,
  });
  const application = applicationQuery.data;
  const profileQuery = useQuery({
    queryKey: ['recruitment-candidate', companyId, application?.userId],
    enabled: Boolean(application?.userId),
    queryFn: async () => (await getUserProfileWithID({ id: application!.userId }))?.data,
    retry: false,
  });
  const user = profileQuery.data;
  const tab = tabs.find(({ id: tabId }) => tabId === params.get('view')) ?? tabs[0];
  const previousLocation = location.state?.backTo;
  const backTo = typeof previousLocation === 'string' && /^\/applications(?:[?]|$)/.test(previousLocation) ? previousLocation : '/applications';

  function changeTab(tabId: TabId, moveFocus = false) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (tabId === 'profile') next.delete('view');
      else next.set('view', tabId);
      return next;
    }, { state: location.state });
    if (moveFocus) requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }));
  }

  function syncInterview(interview: InterviewDto) {
    queryClient.setQueryData<Application>(applicationKey, (current) => current && { ...current, interviewDto: interview });
  }

  async function persistStage(reviewProcess: Stage) {
    const { data } = await editApplicationStatus(id!, { reviewProcess });
    queryClient.setQueryData<Application>(applicationKey, (current) => current && { ...current, ...data });
    void queryClient.invalidateQueries({ queryKey: ['company-applications', companyId] });
    void queryClient.invalidateQueries({ queryKey: ['hiring-overview', companyId, 'applications'] });
  }

  async function changeStage(reviewProcess: Stage) {
    if (!application || saving) return;
    setSaving(true);
    setNotice(undefined);
    try {
      await persistStage(reviewProcess);
      setNotice({ type: 'success', message: `Candidate moved to ${formatLabel(reviewProcess).toLowerCase()}.` });
    } catch (error) {
      setNotice({ type: 'error', message: getErrorMessage(error, 'Could not update the hiring stage. Try again.') });
    } finally {
      setSaving(false);
    }
  }

  async function saveInterview(fields: InterviewFields) {
    if (!application || !id || saving) return;

    const currentInterview = application.interviewDto;
    const booking: InterviewDto = { ...currentInterview, ...fields, applicationId: id, status: 'SCHEDULED' };
    setSaving(true);
    setNotice(undefined);
    try {
      const { data } = currentInterview?.id ? await EditInterview(currentInterview.id, booking) : await createInterView(booking);
      syncInterview(data);
      if (application.reviewProcess === 'INIT_REVIEW' || application.reviewProcess === 'IN_REVIEW' || application.reviewProcess === 'SHORTLISTED') {
        try {
          await persistStage('INTERVIEW');
        } catch {
          setNotice({ type: 'warning', message: 'Interview saved. Use “Move to interview stage” to finish updating hiring progress.' });
          return;
        }
      }
      setNotice({ type: 'success', message: currentInterview?.id ? 'Interview updated.' : 'Interview booked.' });
    } catch (error) {
      if (!currentInterview?.id) {
        const stored = await getInterviewWithApplicationId(id).then(({ data }) => data).catch(() => undefined);
        if (stored?.id) {
          syncInterview(stored);
          setNotice({ type: 'warning', message: 'An existing interview was found. Check its details before making changes.' });
          return;
        }
      }
      setNotice({ type: 'error', message: getErrorMessage(error, 'Could not save the interview. Try again.') });
    } finally {
      setSaving(false);
    }
  }

  async function recordDecision(decision: Decision) {
    if (!application || !id || saving) return;

    setSaving(true);
    setNotice(undefined);
    try {
      if (application.reviewProcess !== decision) await persistStage(decision);
      const interview = application.interviewDto;
      const bookingStatus = decision === 'HIRED' ? 'COMPLETED' : 'CANCELLED';
      if (interview?.id && interview.status !== bookingStatus) {
        try {
          const { data } = await EditInterview(interview.id, { ...interview, applicationId: id, status: bookingStatus });
          syncInterview(data);
        } catch {
          setNotice({ type: 'warning', message: 'Hiring decision saved. The interview booking could not be updated.' });
          return;
        }
      }
      setNotice({ type: 'success', message: `Candidate marked as ${decision.toLowerCase()}.` });
    } catch (error) {
      setNotice({ type: 'error', message: getErrorMessage(error, 'Could not save the hiring decision. Try again.') });
    } finally {
      setSaving(false);
    }
  }

  const name = application?.fullName || (user ? [user.firstname, user.lastname].filter(Boolean).join(' ') : '');
  const photo = resolveImageUrl(user?.image);
  const phone = application?.applicationPhone || user?.number;
  const email = application?.applicationEmail;
  const applied = hiringDate(application?.createdAt);
  const booking = application?.interviewDto;
  const bookingExists = booking?.status === 'SCHEDULED' && booking.id;
  const needsInterviewStage = bookingExists && application?.reviewProcess && ['INIT_REVIEW', 'IN_REVIEW', 'SHORTLISTED'].includes(application.reviewProcess);
  const currentStatus = !application?.reviewProcess || application.reviewProcess === 'INIT_REVIEW' ? 'New application' : formatLabel(application.reviewProcess);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-7 sm:px-8 sm:py-10">
      <Link to={backTo} className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-[var(--hp-accent-ink)] hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> Applications
      </Link>
      {!application ? (
        <div className="hp-panel p-5 sm:p-6">
          <h1 className="hp-heading text-3xl">Applicant details</h1>
          {validId && applicationQuery.isPending ? (
            <div role="status" className="mt-5 space-y-3">
              <span className="sr-only">Loading application details</span>
              <div aria-hidden="true" className="hp-skeleton h-12 w-2/3" />
              <div aria-hidden="true" className="hp-skeleton h-32 w-full" />
            </div>
          ) : (
            <div role="alert" className="mt-4">
              <p>Could not open this application.</p>
              {validId && <button type="button" className="hp-secondary mt-3" disabled={applicationQuery.isFetching} onClick={() => void applicationQuery.refetch()}>Try again</button>}
            </div>
          )}
        </div>
      ) : (
        <>
          <header className="flex flex-wrap items-center gap-4 border-b border-[var(--hp-line)] pb-5 sm:gap-5">
            {photo ? <img src={photo} alt="" width="60" height="60" className="size-15 shrink-0 rounded-lg border border-[var(--hp-line)] object-cover" /> : (
              <span className="grid size-15 shrink-0 place-items-center rounded-lg bg-[var(--hp-accent-wash)] text-[var(--hp-accent-ink)]">
                <CircleUser size={25} aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <h1 className="hp-heading break-words text-3xl sm:text-5xl">{name || 'Applicant details'}</h1>
              {user?.headline && <p className="mt-1.5 break-words text-sm text-[var(--hp-muted)]">{user.headline}{user.location && ` · ${user.location}`}</p>}
            </div>
            <span className={`w-fit rounded-md px-2.5 py-1.5 text-xs font-semibold sm:ml-auto ${getStatusStyle(application.reviewProcess)}`}>{currentStatus}</span>
          </header>

          {notice && (
            <div role={notice.type === 'error' ? 'alert' : 'status'} className={`flex min-h-11 items-start gap-2 rounded-md border px-3 py-2.5 text-sm font-semibold ${notice.type === 'success' ? 'border-green-200 bg-green-50 text-green-900' : notice.type === 'warning' ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
              {notice.type === 'success' && <BadgeCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0" />}
              {notice.message}
            </div>
          )}

          <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,17.5rem)]">
            <section className="hp-panel min-w-0" aria-label="Application details">
              <nav aria-label="Application sections" className="grid grid-cols-2 gap-x-4 border-b border-[var(--hp-line)] px-4 sm:grid-cols-4 sm:gap-x-2 sm:px-5">
                {tabs.map(({ id: tabId, label, icon: Icon }) => (
                  <button key={tabId} type="button" onClick={() => changeTab(tabId)} aria-pressed={tab.id === tabId} disabled={saving}
                    className={`flex min-h-12 cursor-pointer items-center gap-1.5 border-b-2 py-2 text-start text-sm font-semibold ${tab.id === tabId ? 'border-global text-[var(--hp-accent-ink)]' : 'border-transparent text-[var(--hp-muted)] hover:text-[var(--hp-ink)]'}`}>
                    <Icon size={15} aria-hidden="true" className="shrink-0" /> {label}
                  </button>
                ))}
              </nav>
              <section ref={panel} tabIndex={-1} aria-label={tab.label}>
                {tab.id === 'profile' && (
                  <>
                    {profileQuery.isError && (
                      <div role="alert" className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--hp-line)] px-3 py-2 text-sm sm:mx-5">
                        <p>Could not load the applicant’s profile.</p>
                        <button type="button" className="hp-secondary" onClick={() => void profileQuery.refetch()}>Try again</button>
                      </div>
                    )}
                    <ApplicationInfoSection user={user} application={application} />
                  </>
                )}
                {tab.id === 'resume' && <ApplicationResumeSection application={application} />}
                {tab.id === 'progress' && (
                  <div className="p-4 sm:p-5">
                    <ApplicationProcess application={application} onStageChange={(stage) => void changeStage(stage)}
                      onDecision={(decision) => void recordDecision(decision)} openInterview={() => changeTab('interview', true)}
                      openResume={() => changeTab('resume', true)} saving={saving} />
                  </div>
                )}
                {tab.id === 'interview' && (
                  <div className="space-y-4 p-4 sm:p-5">
                    {needsInterviewStage && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-[var(--hp-accent-wash)] p-3 text-sm">
                        <p>Interview scheduled. Update the candidate’s hiring stage.</p>
                        <button type="button" className="hp-secondary" disabled={saving} onClick={() => void changeStage('INTERVIEW')}>Move to interview stage</button>
                      </div>
                    )}
                    <InterviewStage key={booking ? `${booking.id}:${booking.interviewDate}:${booking.location}:${booking.notes}` : 'new'}
                      interview={booking} onSave={saveInterview} saving={saving} />
                  </div>
                )}
              </section>
            </section>

            <aside aria-label="Application contact" className="hp-panel divide-y divide-[var(--hp-line)]">
              <div className="p-4 sm:p-5">
                <h2 className="hp-heading text-lg">Contact</h2>
                <dl className="mt-4 space-y-4 text-sm">
                  <div>
                    <dt className="flex items-center gap-2 text-xs text-[var(--hp-muted)]"><Mail size={14} aria-hidden="true" /> Email</dt>
                    <dd className="mt-1 break-all font-semibold">
                      {email ? <a href={`mailto:${email}`} className="text-[var(--hp-accent-ink)] hover:underline">{email}</a> : 'Unavailable'}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-2 text-xs text-[var(--hp-muted)]"><Smartphone size={14} aria-hidden="true" /> Phone</dt>
                    <dd className="mt-1 break-words font-semibold">
                      {phone ? <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="text-[var(--hp-accent-ink)] hover:underline">{phone}</a> : 'Unavailable'}
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="space-y-2 p-4 text-sm sm:p-5">
                {applied && <p className="text-[var(--hp-muted)]">Applied <time dateTime={applied.toISOString()}>{formatDistanceToNow(applied, { addSuffix: true })}</time></p>}
                {user?.id && <Link className="inline-flex min-h-8 items-center gap-1.5 font-semibold text-[var(--hp-accent-ink)] hover:underline" to={`/users/${user.id}`}>
                  Candidate profile <ArrowUpRight size={14} aria-hidden="true" />
                </Link>}
                {application.offerId && <Link className="flex min-h-8 items-center gap-1.5 font-semibold text-[var(--hp-accent-ink)] hover:underline" to={`/company/offers/${application.offerId}`}>
                  Job listing <ArrowUpRight size={14} aria-hidden="true" />
                </Link>}
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
