import { useState } from 'react';
import { ArrowRight, CalendarDays, Check, ChevronLeft, ClipboardCheck, FileText } from 'lucide-react';
import ConfirmationDialog from '../../Components/Common/ConfirmationDialog';
import type { Application } from '../../Services/Types';
import { applicationStages, getStatusStyle } from '../../utils/applicationPresentation';

type Stage = NonNullable<Application['reviewProcess']>;
type Decision = 'HIRED' | 'REJECTED';
type Transition = 'IN_REVIEW' | 'SHORTLISTED';

const actions: Partial<Record<Stage, { title: string; description: string; label: string; next: Transition }>> = {
  INIT_REVIEW: { title: 'Begin reviewing', description: 'Open the résumé and application message, then move this candidate to In review.', label: 'Start review', next: 'IN_REVIEW' },
  IN_REVIEW: { title: 'Decide who moves forward', description: 'Shortlist the candidate to begin arranging their interview.', label: 'Move to shortlist', next: 'SHORTLISTED' },
};

export default function ApplicationProcess({ application, onStageChange, onDecision, openInterview, openResume, saving }: {
  application: Application;
  onStageChange: (value: Transition) => void;
  onDecision: (value: Decision) => void;
  openInterview: () => void;
  openResume: () => void;
  saving: boolean;
}) {
  const [confirmation, setConfirmation] = useState<Decision>();
  const [showDecision, setShowDecision] = useState(false);
  const status = application.reviewProcess ?? 'INIT_REVIEW';
  const action = actions[status];
  const stageIndex = status === 'REJECTED' ? 4 : applicationStages.findIndex(({ value }) => status === value);
  const decision = status === 'HIRED' || status === 'REJECTED' ? status : undefined;
  const interviewMismatch = application.interviewDto?.status === 'SCHEDULED' && Boolean(decision);

  return (
    <div className="space-y-6" aria-busy={saving}>
      <ol className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-5" aria-label="Hiring stages">
        {applicationStages.slice(0, 5).map(({ value, label }, index) => {
          const stageLabel = value === 'HIRED' ? 'Decision' : value === 'INIT_REVIEW' ? 'Submitted' : label;
          const completed = value === 'INIT_REVIEW' ||
            (value === 'IN_REVIEW' && application.isInReview) ||
            (value === 'SHORTLISTED' && application.isInShortList) ||
            (value === 'INTERVIEW' && application.isInInterview);
          const current = stageIndex === index;
          return (
            <li key={value} aria-current={current ? 'step' : undefined}
              className={`flex min-h-11 items-center gap-1.5 border-t-2 py-2 text-sm font-semibold ${current ? 'border-global text-[var(--hp-accent-ink)]' : 'border-[var(--hp-line)] text-[var(--hp-muted)]'}`}>
              <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full border border-current text-xs">
                {completed && !current ? <Check size={12} /> : index + 1}
              </span>
              {stageLabel}
              {completed && !current && <span className="sr-only">, complete</span>}
            </li>
          );
        })}
      </ol>

      {action ? (
        <section className="rounded-lg border border-[var(--hp-line)] bg-[var(--hp-canvas)] p-4 sm:p-5" aria-labelledby="move-candidate">
          <h2 id="move-candidate" className="hp-heading text-xl">{action.title}</h2>
          <p className="mb-4 mt-2 max-w-prose text-sm leading-relaxed text-[var(--hp-muted)]">{action.description}</p>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={() => onStageChange(action.next)} disabled={saving} className="hp-primary">
              {saving ? 'Saving…' : action.label} <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button type="button" onClick={openResume} disabled={saving} className="hp-secondary">
              <FileText size={16} aria-hidden="true" /> View résumé
            </button>
          </div>
        </section>
      ) : status === 'SHORTLISTED' ? (
        <section className="rounded-lg border border-[var(--hp-line)] bg-[var(--hp-canvas)] p-4 sm:p-5" aria-labelledby="schedule-candidate">
          <h2 id="schedule-candidate" className="hp-heading text-xl">Arrange an interview</h2>
          <p className="mb-4 mt-2 max-w-prose text-sm leading-relaxed text-[var(--hp-muted)]">
            Add the meeting details the candidate will see in their application.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={openInterview} disabled={saving} className="hp-primary">
              <CalendarDays size={16} aria-hidden="true" /> {application.interviewDto?.id ? 'Open interview' : 'Schedule interview'}
            </button>
            <button type="button" onClick={() => onStageChange('IN_REVIEW')} disabled={saving} className="hp-secondary">
              <ChevronLeft size={16} aria-hidden="true" /> Return to review
            </button>
          </div>
        </section>
      ) : null}

      {(status === 'INTERVIEW' || decision || showDecision) ? (
        <section className="rounded-lg border border-[var(--hp-line)] bg-[var(--hp-canvas)] p-4 sm:p-5" aria-labelledby="candidate-decision">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="candidate-decision" className="hp-heading text-xl">Hiring decision</h2>
            {decision && <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${getStatusStyle(decision)}`}>{decision === 'HIRED' ? 'Hired' : 'Rejected'}</span>}
          </div>
          {interviewMismatch && <p className="mt-3 max-w-prose text-sm text-[var(--hp-muted)]">This interview still shows as scheduled. {application.interviewDto?.interviewDate && new Date(application.interviewDto.interviewDate.replace(' ', 'T')) > new Date() && (
            <button type="button" className="cursor-pointer font-semibold text-[var(--hp-accent-ink)] underline" disabled={saving} onClick={() => decision && onDecision(decision)}>Retry interview update</button>
          )}</p>}
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button type="button" onClick={() => setConfirmation('HIRED')} disabled={saving || decision === 'HIRED'} className="hp-primary">
              <ClipboardCheck size={16} aria-hidden="true" /> Mark as hired
            </button>
            <button type="button" onClick={() => setConfirmation('REJECTED')} disabled={saving || decision === 'REJECTED'} className="hp-secondary !text-[var(--hp-danger)] hover:!bg-rose-50">
              Mark as rejected
            </button>
            {status === 'INTERVIEW' || decision ? (
              <>
                <button type="button" onClick={openInterview} disabled={saving} className="hp-secondary">
                  <CalendarDays size={16} aria-hidden="true" /> Interview details
                </button>
                <button type="button" onClick={() => onStageChange('SHORTLISTED')} disabled={saving} className="hp-secondary">
                  <ChevronLeft size={16} aria-hidden="true" /> Return to shortlist
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setShowDecision(false)} disabled={saving} className="hp-secondary">Back to hiring progress</button>
            )}
          </div>
        </section>
      ) : (
        <button type="button" onClick={() => setShowDecision(true)} disabled={saving} className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-sm font-semibold text-[var(--hp-accent-ink)] hover:underline">
          <ClipboardCheck size={16} aria-hidden="true" /> Record a hiring decision
        </button>
      )}
      {confirmation && (
        <ConfirmationDialog title={confirmation === 'HIRED' ? 'Mark this candidate as hired?' : 'Mark this application as rejected?'}
          message={`${application.fullName || 'The candidate'} will see this decision in their application.`}
          onCancel={() => setConfirmation(undefined)}
          onConfirm={() => { setConfirmation(undefined); onDecision(confirmation); }} />
      )}
    </div>
  );
}
