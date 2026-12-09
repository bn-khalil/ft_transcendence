import { ArrowLeft, ArrowUpRight, Building2, Check, Circle, Clock3 } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getFullApplicationDetails } from "../../Services/ApplicationServices";
import { getOffer } from "../../Services/OfferServices";
import type { Application } from "../../Services/Types";
import Interview from "../../Components/Common/Interview";
import Applicant from "../../Components/Common/Applicant";
import Cancel from "../../Components/Common/Cancel";
import useUserStore from "../AuthPages/userStore";

const statusCopy: Record<NonNullable<Application["reviewProcess"]>, { label: string; description: string }> = {
  INIT_REVIEW: { label: "Submitted", description: "The company has received your application." },
  IN_REVIEW: { label: "In review", description: "The hiring team is reviewing your application." },
  SHORTLISTED: { label: "Shortlisted", description: "The hiring team has moved your application to their shortlist." },
  INTERVIEW: { label: "Interview", description: "Check this page for the interview time and location." },
  HIRED: { label: "Hired", description: "The company marked your application as hired." },
  REJECTED: { label: "Not selected", description: "The company closed your application." },
};

function HiringProgress({ application }: { application: Application }) {
  const status = application.reviewProcess;
  const current = status ? statusCopy[status] : undefined;
  const steps = [
    { label: "Submitted", complete: true, current: status === "INIT_REVIEW" },
    { label: "In review", complete: application.isInReview, current: status === "IN_REVIEW" },
    { label: "Shortlisted", complete: application.isInShortList, current: status === "SHORTLISTED" },
    { label: "Interview", complete: application.isInInterview, current: status === "INTERVIEW" },
    { label: "Decision", complete: application.isHired || application.isRejected, current: status === "HIRED" || status === "REJECTED" },
  ];

  return (
    <section className="hp-panel overflow-hidden" aria-labelledby="application-progress">
      <header className="border-b border-[var(--hp-line)] px-4 py-5 sm:px-6">
        <h2 id="application-progress" className="hp-heading text-xl">Hiring progress</h2>
        {current && (
          <div className="mt-3 flex gap-3 border-l-[3px] border-global bg-[var(--hp-canvas)] px-3 py-2.5">
            <Clock3 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--hp-accent-ink)]" />
            <div>
              <strong className="text-sm">{current.label}</strong>
              <p className="mt-0.5 text-sm leading-relaxed text-[var(--hp-muted)]">{current.description}</p>
            </div>
          </div>
        )}
      </header>
      <ol className="divide-y divide-[var(--hp-line)] px-4 sm:px-6">
        {steps.map((step) => (
          <li key={step.label} aria-current={step.current ? "step" : undefined} className="flex items-center gap-3 py-3">
            <span className={`grid size-7 shrink-0 place-items-center rounded-full border ${step.current ? "border-global bg-[var(--hp-accent-wash)] text-[var(--hp-accent-ink)]" : "border-[var(--hp-line)] text-[var(--hp-muted)]"}`}>
              {step.complete && !step.current ? <Check aria-hidden="true" className="size-3.5" /> : <Circle aria-hidden="true" className={`size-2 ${step.current ? "fill-current" : ""}`} />}
            </span>
            <span className={`text-sm ${step.current ? "font-semibold text-[var(--hp-ink)]" : "text-[var(--hp-muted)]"}`}>
              {step.label}
              {step.complete && !step.current && <span className="sr-only">, complete</span>}
            </span>
            {step.current && <span className="ml-auto text-xs font-semibold text-[var(--hp-accent-ink)]">Current</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function ApplicationUserDetails() {
  const { id } = useParams();
  const location = useLocation();
  const userId = useUserStore((state) => state.user.id);
  const details = useQuery<Application>({
    queryKey: ["candidate-application", userId, id],
    enabled: Boolean(userId && id),
    queryFn: async () => {
      if (!id) throw new Error("Missing application ID");
      return (await getFullApplicationDetails(id)).data;
    },
    retry: false,
  });
  const application = details.data;
  const offerId = application?.offerId;
  const job = useQuery({
    queryKey: ["public-job", offerId],
    enabled: Boolean(offerId),
    queryFn: async () => (await getOffer(offerId ?? "")).data,
    retry: false,
  });
  const previousLocation = location.state?.backTo;
  const backTo = typeof previousLocation === "string" && /^\/@me\/applications(?:[?]|$)/.test(previousLocation) ? previousLocation : "/@me/applications";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-7 sm:px-8 sm:py-10">
      <header className="border-b border-[var(--hp-line)] pb-5">
        <Link to={backTo} className="mb-4 inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-[var(--hp-muted)] hover:text-[var(--hp-accent-ink)]">
          <ArrowLeft aria-hidden="true" className="size-4" /> My applications
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            {job.data?.offerTitle && <p className="hp-kicker mb-2">Application details</p>}
            <h1 className="hp-heading text-3xl sm:text-4xl">{job.data?.offerTitle || "Application details"}</h1>
            {application?.CompanyName && (
              <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--hp-muted)]"><Building2 className="size-4 shrink-0" aria-hidden="true" />{application.CompanyName}</p>
            )}
          </div>
          {job.data && offerId && (
            <Link to={`/job/${offerId}`} className="hp-secondary">
              View job <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </div>
      </header>
      {application ? (
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(14rem,19rem)] md:items-start">
          {application.interviewDto && <div className="min-w-0 md:col-start-1"><Interview interview={application.interviewDto} /></div>}
          <aside className="md:col-start-2 md:row-span-2 md:row-start-1" aria-label="Application status"><HiringProgress application={application} /></aside>
          <div className="min-w-0 space-y-4 md:col-start-1">
            <Applicant application={application} />
            {application.id && <Cancel applicationId={application.id} />}
          </div>
        </div>
      ) : details.isPending && id && userId ? (
        <div role="status" className="hp-panel p-5">
          <span className="sr-only">Loading application details</span>
          <div aria-hidden="true" className="space-y-3 motion-safe:animate-pulse">
            <div className="h-5 w-1/2 rounded bg-[var(--hp-line)]" />
            <div className="h-4 w-3/5 rounded bg-[var(--hp-line)]" />
          </div>
        </div>
      ) : (
        <div role="alert" className="hp-panel p-6 text-center">
          <h2 className="hp-heading text-xl">Application unavailable</h2>
          <p className="mt-2 text-sm text-[var(--hp-muted)]">The application could not be opened. You can return to your list or try again.</p>
          {id && userId && <button type="button" onClick={() => void details.refetch()} disabled={details.isFetching} className="hp-secondary mt-4">Try again</button>}
        </div>
      )}
    </div>
  );
}
