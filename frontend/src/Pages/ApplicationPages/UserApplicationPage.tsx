import { ArrowUpRight, Building2 } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import PaginationComponent from "../../Components/Common/PaginationComponent";
import { getApplicationsByUser } from "../../Services/ApplicationServices";

import { format, isValid } from "date-fns";
import { formatLabel, getStatusStyle } from "../../utils/applicationPresentation";
import useUserStore from "../AuthPages/userStore";

const stages = [
  { label: "All", status: "" },
  { label: "Submitted", status: "INIT_REVIEW" },
  { label: "In review", status: "IN_REVIEW" },
  { label: "Shortlisted", status: "SHORTLISTED" },
  { label: "Interviewing", status: "INTERVIEW" },
  { label: "Hired", status: "HIRED" },
  { label: "Rejected", status: "REJECTED" },
];

export default function UserApplicationPage() {
  const userId = useUserStore((state) => state.user.id);
  const [params, setParams] = useSearchParams();
  const pageNumber = Number(params.get("page"));
  const filter = {
    status: stages.find(({ status }) => status === params.get("stage"))?.status ?? "",
    page: Number.isSafeInteger(pageNumber) && pageNumber > 0 ? pageNumber : 0,
  };
  function setFilter(status: string, page: number) {
    const next = new URLSearchParams();
    if (status) next.set("stage", status);
    if (page) next.set("page", String(page));
    setParams(next);
  }
  const backTo = "/@me/applications" + (params.size ? `?${params}` : "");
  const history = useQuery({
    queryKey: ["application-history", userId, filter],
    enabled: Boolean(userId),
    queryFn: async () => {
      const response = await getApplicationsByUser(userId, { page: filter.page, size: 7 }, filter.status || undefined);
      return response.data;
    },
  });
  const page = history.data;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--hp-line)] pb-5">
        <div className="border-l-[3px] border-global pl-4 sm:pl-6">
          <h1 className="hp-heading text-3xl sm:text-5xl">My applications</h1>
          <p className="mt-2 text-sm text-[var(--hp-muted)]">Track each role from application to decision.</p>
        </div>
        <Link to="/jobs" className="hp-secondary">Find jobs <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
      </header>
      <div className="hp-panel min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-y-1 border-b border-[var(--hp-line)] px-3 sm:px-4">
          <nav aria-label="Filter applications" className="flex min-w-0 flex-wrap gap-x-2 sm:gap-x-3">
            {stages.map(({ label, status }) => (
              <button
                type="button"
                key={status}
                aria-pressed={filter.status === status}
                onClick={() => setFilter(status, 0)}
                className={`min-h-11 border-b-2 px-1.5 py-2.5 text-sm font-semibold transition-colors sm:px-2 ${filter.status === status ? "border-global text-[var(--hp-accent-ink)]" : "border-transparent text-[var(--hp-muted)] hover:text-[var(--hp-ink)]"}`}
              >{label}</button>
            ))}
          </nav>
          {page && <p role="status" className="py-1.5 text-xs tabular-nums text-[var(--hp-muted)]">{page.totalItems.toLocaleString()} {page.totalItems === 1 ? "application" : "applications"}</p>}
        </div>
        <div aria-busy={history.isPending && Boolean(userId)}>
          {!userId ? (
            <p className="p-6 text-center text-sm text-[var(--hp-muted)]">Sign in again to view your applications.</p>
          ) : history.isPending ? (
            <div role="status" className="divide-y divide-[var(--hp-line)]">
              <span className="sr-only">Loading applications</span>
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} aria-hidden="true" className="flex gap-3 p-4 motion-safe:animate-pulse sm:px-5">
                  <span className="size-10 rounded-md bg-[var(--hp-line)]" />
                  <span className="h-4 w-1/2 rounded bg-[var(--hp-line)]" />
                </div>
              ))}
            </div>
          ) : history.isError ? (
            <div role="alert" className="px-4 py-9 text-center">
              <p className="font-semibold">We couldn’t load your applications.</p>
              <button type="button" onClick={() => void history.refetch()} disabled={history.isFetching} className="hp-secondary mt-3">Try again</button>
            </div>
          ) : !page?.content.length ? (
            <div className="px-4 py-10 text-center">
              <h2 className="hp-heading text-xl">{filter.status ? "No applications at this stage" : "No applications yet"}</h2>
              <p className="mt-2 text-sm text-[var(--hp-muted)]">{filter.status ? "Choose another stage to see more applications." : "Applications appear here after you submit them."}</p>
              {filter.status ? (
                <button type="button" onClick={() => setFilter("", 0)} className="hp-secondary mt-4">Show all applications</button>
              ) : <Link to="/jobs" className="hp-primary mt-4">Browse jobs</Link>}
            </div>
          ) : (
            <>
            <div className="hidden grid-cols-[minmax(0,1fr)_7rem_7rem_1rem] gap-4 border-b border-[var(--hp-line)] bg-[var(--hp-canvas)] px-5 py-3 text-xs font-semibold text-[var(--hp-muted)] sm:grid" aria-hidden="true">
              <span>Role and company</span><span>Date applied</span><span>Status</span>
            </div>
            <ul className="divide-y divide-[var(--hp-line)]">
              {page.content.map((application) => {
                const date = application.appliedDate ? new Date(application.appliedDate) : null;
                const status = stages.find(({ status: stage }) => stage === application.status)?.label ?? formatLabel(application.status);

                return (
                  <li key={String(application.applicationId)}>
                    <Link to={`/@me/applications/${application.applicationId}/details`} state={{ backTo }} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 p-4 transition-colors hover:bg-[var(--hp-accent-wash)] sm:grid-cols-[minmax(0,1fr)_7rem_7rem_auto] sm:gap-4 sm:px-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-md border border-[var(--hp-line)] bg-[var(--hp-canvas)] text-[var(--hp-accent-ink)]">
                          {application.companyPhoto ? <img src={application.companyPhoto} alt="" loading="lazy" className="size-full object-cover" /> : <Building2 aria-hidden="true" className="size-4" />}
                        </span>
                        <div className="min-w-0">
                          <h2 className="break-words font-semibold group-hover:text-[var(--hp-accent-ink)]">{application.offerTitle}</h2>
                          <p className="mt-0.5 break-words text-sm text-[var(--hp-muted)]">{application.companyName}</p>
                        </div>
                      </div>
                      <span className="row-start-2 pl-13 text-xs text-[var(--hp-muted)] sm:row-auto sm:pl-0 sm:text-sm">
                        {date && isValid(date) ? <time dateTime={date.toISOString()}>{format(date, "MMM d, yyyy")}</time> : "Date unavailable"}
                      </span>
                      <span className={`row-start-2 justify-self-start rounded-md px-2 py-1 text-xs font-semibold sm:row-auto ${getStatusStyle(application.status)}`}>{status}</span>
                      <ArrowUpRight aria-hidden="true" className="col-start-2 row-start-1 size-4 justify-self-end text-[var(--hp-muted)] sm:col-auto sm:row-auto" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            </>
          )}
        </div>
      </div>
      {!!page?.content.length && (
        <div className="mt-5 flex justify-center">
          <PaginationComponent page={page} onSearch={({ page: nextPage }: { page: number }) => setFilter(filter.status, nextPage)} />
        </div>
      )}
    </div>
  );
}
